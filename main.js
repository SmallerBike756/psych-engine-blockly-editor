import { registerFnfBlocks } from './blocks/index.js';
import { registerLuaGenerators } from './generators/index.js';
import { getToolboxXml } from './toolbox-config.js';
import { presets } from './presets.js';
import { getString, setLanguage, getLanguage, translateDom, LANGUAGES } from './i18n.js';
import { PsychVisualizer } from './visualizer.js';
import { PsychVisualizerFabric } from './visualizer-fabric.js';
import { CodeEditorManager } from './code-editor-manager.js';


// Global state tracking if the workspace has unsaved changes (used for confirmations)
let workspaceDirty = false;
let workspace = null;
let visualizerInstance = null;
let currentVisualizerType = 'canvas';
let dockingEnabled = true;
let codeEditorManager = null;

// Toast simples em vez de alert()
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');
  clearTimeout(showToast._timeout);
  showToast._timeout = setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0');
  }, 1500);
}

// Function to handle confirmation dialogs
function showConfirmation(messageKey, action) {
  const modal = document.getElementById('confirmModal');
  const modalContent = modal.querySelector('div');
  const messageElement = document.getElementById('confirmModalMessage');
  const confirmOk = document.getElementById('confirmOk');
  const confirmCancel = document.getElementById('confirmCancel');
  
  messageElement.textContent = getString(messageKey);
  
  // Clean up previous event listeners
  confirmOk.onclick = null;
  confirmCancel.onclick = null;
  
  
  const vizSelector = document.getElementById('setting-visualizer');
  if (vizSelector) {
    vizSelector.addEventListener('change', (e) => {
      updateVisualizerInfo(e.target.value);
    });
  }

  // Show modal with smooth transition
  modal.classList.remove('hidden');
  // Use timeout to ensure CSS registers classes change for transition
  setTimeout(() => {
      modal.classList.add('opacity-100');
      modalContent.classList.remove('scale-95');
  }, 10);

  return new Promise(resolve => {
    const cleanup = (result) => {
      modal.classList.remove('opacity-100');
      modalContent.classList.add('scale-95');
      setTimeout(() => modal.classList.add('hidden'), 300);
      resolve(result);
    };

    confirmOk.onclick = () => {
      action();
      cleanup(true);
    };
    confirmCancel.onclick = () => cleanup(false);
  });
}

// ============================================
// NOVO: Configuração do Plugin de Busca
// ============================================
function initToolboxSearch() {
  if (!workspace || typeof ToolboxSearch === 'undefined') {
    console.warn('⚠️ Plugin Toolbox Search não encontrado');
    return;
  }

  try {
    // ✅ CORREÇÃO: Inicializar corretamente conforme documentação
    // O plugin já funciona automaticamente quando há uma categoria 'search' na toolbox
    // Não precisamos instanciar manualmente
    
    console.log('✅ Plugin Toolbox Search inicializado automaticamente');
    
    // Opcional: Configurar comportamento adicional se necessário
    workspace.registerToolboxCategoryCallback('SEARCH', function() {
      // Esta função é chamada quando a categoria de busca é clicada
      return [];
    });
    
  } catch (error) {
    console.error('❌ Erro ao inicializar Toolbox Search:', error);
  }
}

// ===== SISTEMA DE VALIDAÇÃO COMPLETO =====
export function validateWorkspace(workspace) {
  const warnings = [];
  const errors = [];
  const blocks = workspace.getAllBlocks();

  // ========== VALIDAÇÃO 1: Eventos Principais ==========
  const criticalEvents = ['fnf_onCreate', 'fnf_onBeatHit', 'fnf_onUpdate', 'fnf_onStepHit'];
  const hasEvent = blocks.some(b => criticalEvents.includes(b.type));

  if (!hasEvent) {
    warnings.push({
      type: 'warning',
      msg: 'Seu script não tem eventos principais (onCreate, onBeatHit, etc.). O código pode não executar.',
      icon: '⚠️'
    });
  }

  // ========== VALIDAÇÃO 2: Sprites Órfãos ==========
  const madeSprites = new Set();
  const addedSprites = new Set();

  blocks.forEach(b => {
    if (b.type === 'fnf_makeLuaSprite' || b.type === 'fnf_makeAnimatedLuaSprite') {
      const tagBlock = b.getInputTargetBlock('TAG');
      if (tagBlock && tagBlock.type === 'text') {
        madeSprites.add(tagBlock.getFieldValue('TEXT'));
      }
    }
    if (b.type === 'fnf_addLuaSprite') {
      const tagBlock = b.getInputTargetBlock('TAG');
      if (tagBlock && tagBlock.type === 'text') {
        addedSprites.add(tagBlock.getFieldValue('TEXT'));
      }
    }
  });

  madeSprites.forEach(tag => {
    if (!addedSprites.has(tag)) {
      warnings.push({
        type: 'warning',
        msg: `Sprite '${tag}' foi criado mas nunca adicionado à cena (falta addLuaSprite).`,
        icon: '🖼️'
      });
    }
  });

  // ========== VALIDAÇÃO 3: Sprites Animados sem Animações ==========
  const animatedSprites = new Set();
  const spritesWithAnims = new Set();

  blocks.forEach(b => {
    if (b.type === 'fnf_makeAnimatedLuaSprite') {
      const tagBlock = b.getInputTargetBlock('TAG');
      if (tagBlock && tagBlock.type === 'text') {
        animatedSprites.add(tagBlock.getFieldValue('TEXT'));
      }
    }
    if (b.type === 'fnf_addAnimationByPrefix') {
      const tagBlock = b.getInputTargetBlock('TAG');
      if (tagBlock && tagBlock.type === 'text') {
        spritesWithAnims.add(tagBlock.getFieldValue('TEXT'));
      }
    }
  });

  animatedSprites.forEach(tag => {
    if (!spritesWithAnims.has(tag)) {
      warnings.push({
        type: 'warning',
        msg: `Sprite animado '${tag}' não tem animações definidas (falta addAnimationByPrefix).`,
        icon: '🎬'
      });
    }
  });

  // ========== VALIDAÇÃO 4: Health Inválido ==========
  blocks
    .filter(b => b.type === 'fnf_setHealth')
    .forEach(b => {
      const valBlock = b.getInputTargetBlock('VAL');
      if (valBlock && valBlock.type === 'math_number') {
        const val = parseFloat(valBlock.getFieldValue('NUM'));
        if (val < 0 || val > 2) {
          errors.push({
            type: 'error',
            msg: `❌ setHealth deve estar entre 0 e 2 (atual: ${val}). 0=morte, 1=50%, 2=100%.`,
            icon: '💔'
          });
        }
      }
    });

  // ========== VALIDAÇÃO 5: Tweens com Duração Inválida (ATUALIZADA) ==========
  const tweenBlocks = blocks.filter(b => 
    b.type === 'fnf_doTweenX_fn' ||
    b.type === 'fnf_doTweenY_fn' ||
    b.type === 'fnf_doTweenAngle_fn' ||
    b.type === 'fnf_doTweenAlpha_fn' ||
    b.type === 'fnf_doTweenColor_fn' ||
    b.type === 'fnf_doTweenZoom' ||
    b.type === 'fnf_noteTweenX' ||
    b.type === 'fnf_noteTweenY' ||
    b.type === 'fnf_noteTweenAngle' ||
    b.type === 'fnf_noteTweenAlpha' ||
    b.type === 'fnf_noteTweenDirection'
  );
  
  tweenBlocks.forEach(b => {
    const durBlock = b.getInputTargetBlock('DUR');
    if (durBlock && durBlock.type === 'math_number') {
      const val = parseFloat(durBlock.getFieldValue('NUM'));
      if (val <= 0) {
        errors.push({
          type: 'error',
          msg: `❌ Tween com duração inválida (${val}s). Deve ser > 0.`,
          icon: '⏱️'
        });
      }
      if (val > 60) {
        warnings.push({
          type: 'warning',
          msg: `Tween muito longo (${val}s = ${Math.floor(val / 60)}min). Isso é intencional?`,
          icon: '🐌'
        });
      }
    }
  });

  // ========== VALIDAÇÃO 6: Tags de Tween/Timer Duplicadas ==========
  const tweenTags = [];
  const timerTags = [];

  tweenBlocks.forEach(b => {
    const tagBlock = b.getInputTargetBlock('TAG');
    if (tagBlock && tagBlock.type === 'text') {
      const tag = tagBlock.getFieldValue('TEXT');
      if (tweenTags.includes(tag)) {
        warnings.push({
          type: 'warning',
          msg: `Tag de tween '${tag}' duplicada! O segundo tween sobrescreverá o primeiro.`,
          icon: '🔁'
        });
      }
      tweenTags.push(tag);
    }
  });

  blocks
    .filter(b => b.type === 'fnf_runTimer')
    .forEach(b => {
      const tagBlock = b.getInputTargetBlock('TAG');
      if (tagBlock && tagBlock.type === 'text') {
        const tag = tagBlock.getFieldValue('TEXT');
        if (timerTags.includes(tag)) {
          warnings.push({
            type: 'warning',
            msg: `Tag de timer '${tag}' duplicada! O segundo timer sobrescreverá o primeiro.`,
            icon: '⏰'
          });
        }
        timerTags.push(tag);
      }
    });

  // ========== VALIDAÇÃO 7: Uso de Argumentos Fora de Contexto ==========
  const argBlocks = {
    fnf_arg_elapsed: 'fnf_onUpdate',
    fnf_arg_timerTag: 'fnf_onTimerCompleted',
    fnf_arg_loops: 'fnf_onTimerCompleted',
    fnf_arg_loopsLeft: 'fnf_onTimerCompleted',
    fnf_arg_eventName: 'fnf_onEvent',
    fnf_arg_value1: 'fnf_onEvent',
    fnf_arg_value2: 'fnf_onEvent'
  };

  blocks.forEach(b => {
    if (argBlocks[b.type]) {
      let parent = b.getParent();
      let foundCorrectEvent = false;

      while (parent) {
        if (parent.type === argBlocks[b.type]) {
          foundCorrectEvent = true;
          break;
        }
        parent = parent.getParent();
      }

      if (!foundCorrectEvent) {
        warnings.push({
          type: 'warning',
          msg: `Argumento '${b.type.replace('fnf_arg_', '')}' usado fora de '${argBlocks[b.type].replace('fnf_', '')}'. Pode não funcionar.`,
          icon: '🔧'
        });
      }
    }
  });

  // ========== VALIDAÇÃO 8: playAnim sem addAnimationByPrefix ==========
  const playAnimBlocks = blocks.filter(b => b.type === 'fnf_playAnim');
  playAnimBlocks.forEach(playBlock => {
    const playTagBlock = playBlock.getInputTargetBlock('TAG');
    if (playTagBlock && playTagBlock.type === 'text') {
      const tag = playTagBlock.getFieldValue('TEXT');

      const hasAnimation = blocks.some(b => {
        if (b.type !== 'fnf_addAnimationByPrefix') return false;
        const addTagBlock = b.getInputTargetBlock('TAG');
        return (
          addTagBlock &&
          addTagBlock.type === 'text' &&
          addTagBlock.getFieldValue('TEXT') === tag
        );
      });

      if (!hasAnimation && !animatedSprites.has(tag)) {
        warnings.push({
          type: 'warning',
          msg: `playAnim usado no sprite '${tag}', mas nenhuma animação foi definida para ele.`,
          icon: '🎭'
        });
      }
    }
  });

  // ========== VALIDAÇÃO 9: Loops Infinitos Perigosos ==========
  blocks
    .filter(b => b.type === 'fnf_onUpdate')
    .forEach(updateBlock => {
      let statement = updateBlock.getInputTargetBlock('DO');
      let hasTween = false;

      while (statement) {
        if (statement.type && statement.type.includes('Tween')) {
          hasTween = true;
          break;
        }
        statement = statement.getNextBlock();
      }

      if (hasTween) {
        warnings.push({
          type: 'warning',
          msg: '⚠️ Tween dentro de onUpdate pode causar lag! Considere usar onBeatHit ou timer.',
          icon: '🐢'
        });
      }
    });

  // ========== VALIDAÇÃO 10: Valores Hexadecimais Inválidos ==========
  blocks.forEach(b => {
    if (b.type === 'fnf_cameraFlash' || b.type === 'fnf_cameraFade' || b.type === 'fnf_setTextBorder' || b.type === 'fnf_setTextColor') {
      // Check for inputs that expect color strings
      ['COLOR', 'VAL'].forEach(inputName => {
        const colorBlock = b.getInputTargetBlock(inputName);
        if (colorBlock && colorBlock.type === 'text') {
          const color = colorBlock.getFieldValue('TEXT');
          if (color && color.length > 0 && !/^#?[0-9A-Fa-f]{6}$/.test(color)) {
            errors.push({
              type: 'error',
              msg: `❌ Cor hexadecimal inválida: '${color}'. Use formato #RRGGBB.`,
              icon: '🎨'
            });
          }
        }
      });
    }
  });

  // ========== VALIDAÇÃO 11: Variáveis Customizadas ==========
  const declaredVars = new Set();
  const usedVars = new Set();

  blocks.forEach(b => {
    if (b.type === 'fnf_custom_var_declare') {
      const varId = b.getFieldValue('VAR');
      const variable = b.workspace && b.workspace.getVariableById
        ? b.workspace.getVariableById(varId)
        : null;
      if (variable) declaredVars.add(variable.name);
    }

    if (b.type === 'fnf_custom_var_get' || b.type === 'fnf_custom_var_set') {
      const varId = b.getFieldValue('VAR');
      const variable = b.workspace && b.workspace.getVariableById
        ? b.workspace.getVariableById(varId)
        : null;
      if (variable) usedVars.add(variable.name);
    }
  });

  usedVars.forEach(varName => {
    if (!declaredVars.has(varName)) {
      warnings.push({
        type: 'warning',
        msg: `Variável '${varName}' usada sem declaração prévia.`,
        icon: '⚠️'
      });
    }
  });

  return { warnings, errors };
}

// ============================================
// 1. CORREÇÃO DOS PRESETS (Gera botões dinâmicos)
// ============================================
function generatePresetsUI() {
  const container = document.getElementById('presetContainer');
  if (!container) return;
  
  container.innerHTML = ''; // Limpa botões antigos

  const presetNames = {
    '1': 'Sprite Simples',
    '2': 'Beat Hit',
    '3': 'Timer',
    '4': 'Sprite Animado',
    '5': 'Drenar Vida',
    '6': 'Função Custom'
  };

  Object.keys(presets).forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'preset-btn px-2 py-1 rounded flex items-center gap-1 transition-colors shrink-0';
    btn.style.backgroundColor = 'var(--color-primary)';
    btn.style.color = 'white';
    btn.innerHTML = `<i class="fas fa-bolt"></i><span>${presetNames[key] || 'Preset ' + key}</span>`;
    
    btn.onclick = async () => {
      if (workspaceDirty) {
        // Lógica de confirmação simplificada para o exemplo
        if(!confirm("Substituir workspace atual?")) return;
      }
      workspace.clear();
      const dom = Blockly.utils.xml.textToDom(presets[key]);
      Blockly.Xml.domToWorkspace(dom, workspace);
      updateCode(workspace);
      showToast('Preset carregado!');
    };
    container.appendChild(btn);
  });
}

// ============================================
// 2. CORREÇÃO DAS ABAS MOBILE
// ============================================
function setupMobileTabs() {
  const tabBlocks = document.getElementById('tab-blocks');
  const tabCode = document.getElementById('tab-code');
  const blocklyDiv = document.getElementById('blocklyDiv');
  const rightPanel = document.getElementById('rightPanelContainer');

  if (!tabBlocks || !tabCode) return;

  function switchToBlocks() {
    // Mobile UI Logic
    blocklyDiv.classList.remove('hidden');
    rightPanel.classList.add('hidden'); // Força esconder o painel direito no mobile
    rightPanel.classList.remove('flex');
    
    // Estilos das Abas
    tabBlocks.style.backgroundColor = 'var(--color-primary-dark)';
    tabCode.style.backgroundColor = 'transparent';
    if (workspace) Blockly.svgResize(workspace);
  }

  function switchToCode() {
    // Mobile UI Logic
    blocklyDiv.classList.add('hidden');
    rightPanel.classList.remove('hidden'); // Mostra o painel
    rightPanel.classList.add('flex'); // Garante display flex
    
    // Estilos das Abas
    tabCode.style.backgroundColor = 'var(--color-primary-dark)';
    tabBlocks.style.backgroundColor = 'transparent';
    
    // Atualiza código
    if (workspace) updateCode(workspace);
  }

  tabBlocks.addEventListener('click', switchToBlocks);
  tabCode.addEventListener('click', switchToCode);
}

// ============================================
// 3. CONFIGURAÇÃO DO VISUALIZADOR (Botões Novos)
// ============================================
// ============================================
// NOVA FUNÇÃO: Atualizar Blockly quando Preview muda
// ============================================
function updateBlocklyFromPreview(tag, newX, newY) {
  if (!workspace) return;
  
  const allBlocks = workspace.getAllBlocks();
  let updated = false;
  let foundBlockType = null;
  
  // Procurar blocos makeLuaSprite e makeAnimatedLuaSprite
  allBlocks.forEach(block => {
    if (block.type === 'fnf_makeLuaSprite' || block.type === 'fnf_makeAnimatedLuaSprite') {
      const tagInput = block.getInputTargetBlock('TAG');
      if (tagInput && tagInput.type === 'text' && tagInput.getFieldValue('TEXT') === tag) {
        foundBlockType = block.type;
        const xInput = block.getInputTargetBlock('X');
        const yInput = block.getInputTargetBlock('Y');
        
        if (xInput && xInput.type === 'math_number') {
          xInput.setFieldValue(newX, 'NUM');
          updated = true;
        } else if (xInput && xInput.type === 'text') {
          // Se for texto, converter para número
          xInput.setFieldValue(newX.toString(), 'TEXT');
          updated = true;
        }
        
        if (yInput && yInput.type === 'math_number') {
          yInput.setFieldValue(newY, 'NUM');
          updated = true;
        } else if (yInput && yInput.type === 'text') {
          yInput.setFieldValue(newY.toString(), 'TEXT');
          updated = true;
        }
      }
    }
    
    // Procurar blocos makeLuaText
    if (block.type === 'fnf_makeLuaText') {
      const tagInput = block.getInputTargetBlock('TAG');
      if (tagInput && tagInput.type === 'text' && tagInput.getFieldValue('TEXT') === tag) {
        foundBlockType = 'text';
        const xInput = block.getInputTargetBlock('X');
        const yInput = block.getInputTargetBlock('Y');
        
        if (xInput && xInput.type === 'math_number') {
          xInput.setFieldValue(newX, 'NUM');
          updated = true;
        }
        if (yInput && yInput.type === 'math_number') {
          yInput.setFieldValue(newY, 'NUM');
          updated = true;
        }
      }
    }
    
    // Procurar blocos makeGraphic
    if (block.type === 'fnf_makeGraphic') {
      const tagInput = block.getInputTargetBlock('TAG');
      if (tagInput && tagInput.type === 'text' && tagInput.getFieldValue('TEXT') === tag) {
        foundBlockType = 'graphic';
        // Para makeGraphic, precisamos verificar se há um makeLuaSprite correspondente
        const hasMakeSprite = allBlocks.some(b => 
          (b.type === 'fnf_makeLuaSprite' || b.type === 'fnf_makeAnimatedLuaSprite') && 
          b.getInputTargetBlock('TAG')?.getFieldValue('TEXT') === tag
        );
        
        if (!hasMakeSprite) {
          showToast(`⚠️ Objeto '${tag}' foi criado com makeGraphic. Use makeLuaSprite primeiro para definir posição.`);
          return;
        }
      }
    }
  });
  
  // Atualizar código sem reprocessar preview
  const code = safeGenerateCode();
  luaCodeOutput.textContent = code;
  if (window.Prism) window.Prism.highlightElement(luaCodeOutput);
  
  if (updated) {
    showToast(`✅ '${tag}' → X=${newX}, Y=${newY} (${foundBlockType || 'desconhecido'})`);
  } else {
    showToast(`⚠️ Nenhum bloco de posição encontrado para '${tag}'`);
  }
}

// ============================================
// NOVAS FUNÇÕES: Atualizar informações dos editores e visualizadores
// ============================================

function updateEditorInfo(editorType) {
  const prismInfo = document.getElementById('editor-info-prism');
  const monacoInfo = document.getElementById('editor-info-monaco');
  
  if (prismInfo && monacoInfo) {
    if (editorType === 'prism') {
      prismInfo.classList.remove('hidden');
      monacoInfo.classList.add('hidden');
    } else if (editorType === 'monaco') {
      prismInfo.classList.add('hidden');
      monacoInfo.classList.remove('hidden');
    }
  }
}

function updateVisualizerInfo(vizType) {
  const canvasInfo = document.getElementById('viz-info-canvas');
  const fabricInfo = document.getElementById('viz-info-fabric');
  
  if (canvasInfo && fabricInfo) {
    if (vizType === 'canvas') {
      canvasInfo.classList.remove('hidden');
      fabricInfo.classList.add('hidden');
    } else if (vizType === 'fabric') {
      canvasInfo.classList.add('hidden');
      fabricInfo.classList.remove('hidden');
    }
  }
}

// ============================================
// Adicione também esta função para configurar o visualizador
// ============================================

function initVisualizer() {
  const vizType = localStorage.getItem('psych_blockly_visualizer') || 'canvas';
  currentVisualizerType = vizType;
  
  // Destruir visualizador existente se houver
  if (visualizerInstance) {
    // Limpar referências
    if (visualizerInstance.fabricCanvas) {
      visualizerInstance.fabricCanvas.dispose();
    }
    visualizerInstance = null;
  }
  
  // Criar novo visualizador baseado no tipo
  const vizContainer = document.getElementById('viz-container');
  if (vizContainer) {
    // Limpar canvas existente
    const oldCanvas = document.getElementById('viz-canvas');
    if (oldCanvas) {
      oldCanvas.remove();
    }
    
    // Criar novo canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'viz-canvas';
    canvas.className = 'w-full h-full cursor-grab';
    vizContainer.prepend(canvas);
    
    // Inicializar visualizador apropriado
    if (vizType === 'fabric' && typeof fabric !== 'undefined') {
      try {
        visualizerInstance = new PsychVisualizerFabric('viz-canvas', 'viz-container', dockingEnabled);
        console.log('✅ Visualizador Fabric.js inicializado');
      } catch (error) {
        console.error('Erro ao inicializar Fabric.js:', error);
        // Fallback para canvas
        visualizerInstance = new PsychVisualizer('viz-canvas', 'viz-container', dockingEnabled);
        console.log('✅ Visualizador Canvas (fallback) inicializado');
      }
    } else {
      visualizerInstance = new PsychVisualizer('viz-canvas', 'viz-container', dockingEnabled);
      console.log('✅ Visualizador Canvas nativo inicializado');
    }
    
    // Configurar callback para atualizar Blockly
    visualizerInstance.onObjectMovedCallback = (tag, x, y) => {
      updateBlocklyFromPreview(tag, x, y);
    };
    
    // Aplicar configurações salvas
    const savedGrid = localStorage.getItem('psych_blockly_viz_grid');
    const savedLabels = localStorage.getItem('psych_blockly_viz_labels');
    
    if (savedGrid !== null) {
      visualizerInstance.showGrid = savedGrid === 'true';
      if (visualizerInstance.drawGrid) {
        visualizerInstance.drawGrid();
      }
    }
    
    if (savedLabels !== null && visualizerInstance.showLabels !== undefined) {
      visualizerInstance.showLabels = savedLabels === 'true';
    }
    
    // Atualizar visualizador com código atual
    if (workspace) {
      const currentCode = safeGenerateCode();
      visualizerInstance.updateFromCode(currentCode);
      visualizerInstance.resize();
      updateObjectsCount();
    }
  }
}

function toggleVisualizer(show) {
  const codePanelDiv = document.getElementById('codePanel');
  const visualizerPanelDiv = document.getElementById('visualizerPanel');
  
  if (show) {
    codePanelDiv.classList.add('hidden');
    visualizerPanelDiv.classList.remove('hidden');
    visualizerPanelDiv.classList.add('flex');
    
    // ✅ MODIFICADO: Usar função de inicialização
    if (!visualizerInstance) {
      initVisualizer();
    }
    
    window.visualizerInstance = visualizerInstance;
    
    // Atualizar visualizador com código atual
    if (visualizerInstance && workspace) {
      const currentCode = safeGenerateCode();
      visualizerInstance.updateFromCode(currentCode);
      visualizerInstance.resize();
      updateObjectsCount();
    }
    
    const btnVisualizer = document.getElementById('btn-visualizer');
    if (btnVisualizer) {
      btnVisualizer.classList.add('ring-2', 'ring-white');
    }
  } else {
    visualizerPanelDiv.classList.add('hidden');
    visualizerPanelDiv.classList.remove('flex');
    codePanelDiv.classList.remove('hidden');
    
    const btnVisualizer = document.getElementById('btn-visualizer');
    if (btnVisualizer) {
      btnVisualizer.classList.remove('ring-2', 'ring-white');
    }
  }
}

function updateObjectsCount() {
  const count = visualizerInstance?.objects.size || 0;
  const countEl = document.getElementById('viz-objects-count');
  if (countEl) {
    countEl.textContent = count;
  }
}

function loadSettings() {
  // Docking
  const savedDocking = localStorage.getItem('psych_blockly_docking');
  if (savedDocking !== null) {
    dockingEnabled = savedDocking === 'true';
  } else {
    dockingEnabled = true;
  }
  
  const dockingCheckbox = document.getElementById('setting-docking');
  if (dockingCheckbox) {
    dockingCheckbox.checked = dockingEnabled;
  }
  
  // ✅ NOVO: Editor de código
  const savedEditor = localStorage.getItem('psych_blockly_editor') || 'prism';
  const editorSelector = document.getElementById('setting-code-editor');
  if (editorSelector) {
    editorSelector.value = savedEditor;
    updateEditorInfo(savedEditor); // ✅ CHAMADA CORRIGIDA
  }
  
  // ✅ NOVO: Visualizador
  const savedVisualizer = localStorage.getItem('psych_blockly_visualizer') || 'canvas';
  currentVisualizerType = savedVisualizer;
  const vizSelector = document.getElementById('setting-visualizer');
  if (vizSelector) {
    vizSelector.value = savedVisualizer;
    updateVisualizerInfo(savedVisualizer); // ✅ CHAMADA CORRIGIDA
  }
  
  // ✅ NOVO: Configurações do visualizador
  const savedGrid = localStorage.getItem('psych_blockly_viz_grid');
  const gridCheckbox = document.getElementById('setting-viz-grid');
  if (gridCheckbox) {
    gridCheckbox.checked = savedGrid !== 'false';
  }
  
  const savedLabels = localStorage.getItem('psych_blockly_viz_labels');
  const labelsCheckbox = document.getElementById('setting-viz-labels');
  if (labelsCheckbox) {
    labelsCheckbox.checked = savedLabels !== 'false';
  }
}

function saveSettings() {
  // Docking
  const dockingCheckbox = document.getElementById('setting-docking');
  if (dockingCheckbox) {
    const newDockingEnabled = dockingCheckbox.checked;
    localStorage.setItem('psych_blockly_docking', newDockingEnabled);
    dockingEnabled = newDockingEnabled;
    
    if (visualizerInstance) {
      visualizerInstance.setDockingEnabled(newDockingEnabled);
    }
  }
  
  // ✅ NOVO: Editor de código
  const editorSelector = document.getElementById('setting-code-editor');
  if (editorSelector && codeEditorManager) {
    const newEditor = editorSelector.value;
    const currentEditor = codeEditorManager.getCurrentEditorType();
    
    if (newEditor !== currentEditor) {
      // Trocar editor imediatamente
      codeEditorManager.switchEditor(newEditor).then(() => {
        showToast(`✅ Editor alterado para ${newEditor === 'monaco' ? 'Monaco' : 'Prism'}`);
      });
    }
  }
  
  // ✅ NOVO: Visualizador
  const vizSelector = document.getElementById('setting-visualizer');
  if (vizSelector) {
    const newVisualizer = vizSelector.value;
    
    if (newVisualizer !== currentVisualizerType) {
      localStorage.setItem('psych_blockly_visualizer', newVisualizer);
      currentVisualizerType = newVisualizer;
      
      // Destruir visualizador atual
      if (visualizerInstance) {
        visualizerInstance = null;
      }
      
      showToast('✅ Visualizador atualizado! Reabra o preview.');
    }
  }
  
  // ✅ NOVO: Configurações do visualizador
  const gridCheckbox = document.getElementById('setting-viz-grid');
  if (gridCheckbox) {
    localStorage.setItem('psych_blockly_viz_grid', gridCheckbox.checked);
    if (visualizerInstance) {
      visualizerInstance.showGrid = gridCheckbox.checked;
      visualizerInstance.drawGrid();
      if (visualizerInstance.fabricCanvas) {
        visualizerInstance.fabricCanvas.renderAll();
      } else {
        visualizerInstance.render();
      }
    }
  }
  
  const labelsCheckbox = document.getElementById('setting-viz-labels');
  if (labelsCheckbox) {
    localStorage.setItem('psych_blockly_viz_labels', labelsCheckbox.checked);
    if (visualizerInstance) {
      visualizerInstance.showLabels = labelsCheckbox.checked;
      // Reprocessar código para aplicar mudança
      const currentCode = safeGenerateCode();
      visualizerInstance.updateFromCode(currentCode);
    }
  }
  
  showToast('⚙️ Configurações salvas!');
}

// --- WORKSPACE CREATION AND LIFECYCLE MANAGEMENT ---

let toolboxXml = null;

// Global function to re-render the workspace (used for language changes)
function refreshWorkspace(workspaceInstance, currentTheme) {
  const toolbox = getToolboxXml();
  workspaceInstance.updateToolbox(toolbox);
  workspaceInstance.setTheme(currentTheme === 'light' ? psychThemeLight : psychThemeDark);
  workspaceInstance.clearUndo();
  workspaceInstance.clearRedo();
  workspaceDirty = false;
  return workspaceInstance;
}

// Theme definitions must be outside DOMContentLoaded if they depend on global Blockly
const psychThemeDark = Blockly.Theme.defineTheme('psychThemeDark', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#020617', // Black Slate background
    toolboxBackgroundColour: '#0f172a', // Darker toolbox
    toolboxForegroundColour: '#f9fafb',
    flyoutBackgroundColour: '#1e293b', // Slate 800
    flyoutForegroundColour: '#e5e7eb',
    scrollbarColour: '#8029B6', // Primary purple
    insertionMarkerColour: '#EC4899', // Pink accent
    scrollbarOpacity: 0.6
  },
  fontStyle: {
    family: "'Franklin Gothic Book', sans-serif"
  }
});

const psychThemeLight = Blockly.Theme.defineTheme('psychThemeLight', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#ffffff', // white
    toolboxBackgroundColour: '#ffffff', // White
    toolboxForegroundColour: '#1f2937',
    flyoutBackgroundColour: '#f9fafb',
    flyoutForegroundColour: '#111827',
    scrollbarColour: '#a855f7',
    insertionMarkerColour: '#EC4899', // Pink accent
    scrollbarOpacity: 0.8
  },
  fontStyle: {
    family: "'Franklin Gothic Book', sans-serif"
  }
});

// Function to handle listener setup (including undo/redo)
function setupWorkspaceListeners(workspaceInstance) {
  // Undo/Redo Buttons
  const btnUndo = document.getElementById('btn-undo');
  const btnRedo = document.getElementById('btn-redo');

  const updateControls = () => {
    btnUndo.disabled = !workspaceInstance.undoStack_.length;
    btnRedo.disabled = !workspaceInstance.redoStack_.length;
    
    // Set opacity for feedback
    btnUndo.style.opacity = workspaceInstance.undoStack_.length ? 1 : 0.5;
    btnRedo.style.opacity = workspaceInstance.redoStack_.length ? 1 : 0.5;
  };

  btnUndo.addEventListener('click', () => {
    workspaceInstance.undo(false);
    updateCode(workspaceInstance);
    updateControls();
  });
  
  btnRedo.addEventListener('click', () => {
    workspaceInstance.undo(true);
    updateCode(workspaceInstance);
    updateControls();
  });
  
  // Initial control state
  updateControls();
  
  // Add listener for changes
  workspaceInstance.addChangeListener(event => {
    // Skip purely UI events or variable creation/deletion
    if (event.type === Blockly.Events.UI || 
        event.type === Blockly.Events.VAR_DELETE || 
        event.type === Blockly.Events.VAR_CREATE) {
        return;
    }
    
    // Update undo/redo visibility after a significant change
    updateControls();
    
    // Check if the change is user-driven and marks the workspace as dirty
    if (event.isUndo !== true && 
        event.isRedo !== true && 
        event.type !== Blockly.Events.VIEWPORT) { 
        workspaceDirty = true;
    }

    // ========================================
    // 🔧 CORREÇÃO: Eventos que devem atualizar o código
    // ========================================
    const shouldUpdateCode = 
      event.type === Blockly.Events.BLOCK_CREATE ||
      event.type === Blockly.Events.BLOCK_DELETE ||
      event.type === Blockly.Events.BLOCK_MOVE ||
      event.type === Blockly.Events.BLOCK_CHANGE ||               // ✅ Mudanças em campos
      event.type === Blockly.Events.BLOCK_FIELD_INTERMEDIATE_CHANGE; // ✅ Digitação em tempo real

    if (shouldUpdateCode) {
      if (validationTimer) clearTimeout(validationTimer);
      validationTimer = setTimeout(() => {
        updateCode(workspaceInstance);
      }, 300); // 300ms para evitar lag em workspaces grandes
    }
  });
}



// Debounce for validation and autosave
let validationTimer;
let autosaveTimer;

// Geração de código
const luaCodeOutput = document.getElementById('luaCodeOutput');

function generateCode() {
  try {
    const code = workspace ? Blockly.Lua.workspaceToCode(workspace) : '';
    const header =
      '-- Generated by Psych Blockly Editor\n' +
      '-- DO NOT EDIT MANUALLY IF RE-IMPORTING\n\n';
    return header + code;
  } catch (e) {
    console.error('Erro ao gerar código Lua:', e);
    return '-- Erro ao gerar código Lua. Ver console.\n';
  }
}

function safeGenerateCode() {
  try {
    return generateCode();
  } catch (error) {
    console.error('Erro crítico:', error);
    showToast('❌ Erro ao gerar código. Workspace pode estar corrompido.');

    try {
      const xml = workspace ? workspace.domToXml() : '';
      localStorage.setItem('crash_backup', xml);
    } catch (backupError) {
      console.error('Falha ao salvar backup de crash:', backupError);
    }

    return '-- Erro ao gerar código\n-- Backup salvo no localStorage';
  }
}

function updateCode(workspaceInstance) {
  const code = safeGenerateCode();
  
  // ✅ Usar o codeEditorManager como principal
  if (codeEditorManager) {
    codeEditorManager.updateCode(workspaceInstance);
  } else {
    // Fallback para Monaco se disponível, senão fallback direto
    if (monacoLoaded && monacoEditor) {
      try {
        monacoEditor.setValue(code);
      } catch (error) {
        console.warn('Erro no Monaco, usando fallback:', error);
        updateCodeFallback(code);
      }
    } else {
      updateCodeFallback(code);
    }
  }

  // ATUALIZAÇÃO DO VISUALIZADOR
  const visualizerPanelDiv = document.getElementById('visualizerPanel');
  if (visualizerInstance && !visualizerPanelDiv?.classList.contains('hidden')) {
    visualizerInstance.updateFromCode(code);
    updateObjectsCount();
  }

  // VALIDAÇÃO
  const { warnings, errors } = validateWorkspace(workspaceInstance);
  const warningsContainer = document.getElementById('warningsContainer');

  if (warningsContainer) {
    if (warnings.length > 0 || errors.length > 0) {
      warningsContainer.innerHTML = '';
      [...errors, ...warnings].forEach(item => {
        const div = document.createElement('div');
        div.className = `flex items-center gap-2 p-2 rounded text-sm border-l-4 transition-smooth ${
          item.type === 'error' 
            ? 'text-red-300 bg-red-900/30 border-red-500' 
            : 'text-yellow-300 bg-yellow-900/30 border-yellow-500'
        }`;
        
        // Definir ícone baseado no tipo
        const icon = item.icon || (item.type === 'error' 
          ? '<i class="fas fa-exclamation-circle"></i>' 
          : '<i class="fas fa-exclamation-triangle"></i>');
          
        div.innerHTML = `<span class="text-lg pt-0.5">${icon}</span><span>${item.msg}</span>`;
        warningsContainer.appendChild(div);
      });
      warningsContainer.classList.remove('hidden');
    } else {
      warningsContainer.innerHTML = `
        <div class="flex items-center gap-2 text-green-300 bg-green-900/30 p-2 rounded text-sm border-l-4 border-green-500 transition-smooth">
          <span class="text-lg pt-0.5"><i class="fas fa-check-circle"></i></span>
          <span>${getString('WARNING_CLEAN_MSG') || 'Nenhum problema detectado!'}</span>
        </div>
      `;
      warningsContainer.classList.remove('hidden');
    }
  }
}

function updateCodeFallback(code) {
  const luaCodeOutput = document.getElementById('luaCodeOutput');
  if (luaCodeOutput) {
    luaCodeOutput.textContent = code;
    if (window.Prism) {
      window.Prism.highlightElement(luaCodeOutput);
    }
  }
}

// Adicione esta função antes do evento DOMContentLoaded ou próximo ao topo do arquivo
function applyTheme(theme, workspaceInstance) {
  const isLight = theme === 'light';
  
  // Atualiza a classe do body
  if (isLight) {
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
  } else {
    document.body.classList.add('theme-dark');
    document.body.classList.remove('theme-light');
  }
  
  // Atualiza o tema do workspace se ele existir
  if (workspaceInstance) {
    workspaceInstance.setTheme(isLight ? psychThemeLight : psychThemeDark);
  }
  
  // Atualiza o ícone do botão de tema (se houver)
  const themeButton = document.getElementById('btn-theme');
  if (themeButton) {
    const icon = themeButton.querySelector('i');
    if (icon) {
      icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
    }
  }
  
  // ✅ Usar CodeEditorManager
  if (codeEditorManager) {
    codeEditorManager.applyTheme(theme);
  }
  
  // Salva a preferência
  localStorage.setItem('psych_blockly_theme', theme);
}

// --- UI Interactions Setup ---

// ============================================
// 4. CORREÇÃO DA SIMULAÇÃO (Bug innerHTML)
// ============================================
const btnRun = document.getElementById('btn-run');
const consoleOutput = document.getElementById('consoleOutput'); 

if (btnRun && consoleOutput) {
  btnRun.addEventListener('click', () => {
    if (!consoleOutput) {
        console.error("Elemento consoleOutput não encontrado!");
        return;
    }
    
    // ✅ MODIFICADO: Manter o ícone e adicionar a linha de separação
    consoleOutput.innerHTML = '<div class="text-slate-500 mb-2"><i class="fa-solid fa-terminal mr-2"></i>Console de Debug (Simulação)</div>';
    consoleOutput.innerHTML += '<div class="text-purple-400 border-b border-purple-900 pb-1 mb-2">--- Nova Simulação ---</div>';
    
    const log = (msg, colorClass = 'text-emerald-300') => {
      const line = document.createElement('div');
      line.className = colorClass;
      line.innerHTML = `> ${msg}`;
      consoleOutput.appendChild(line);
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    };

    log('Iniciando análise...', 'text-white');
    const code = safeGenerateCode();

    // Simulação básica baseada em string matching
    if (code.includes('onCreate')) log('Evento onCreate detectado', 'text-blue-400');
    if (code.includes('onBeatHit')) log('Evento onBeatHit detectado (Loop)', 'text-purple-400');
    if (code.includes('makeLuaSprite')) log('Sprites estão sendo criados', 'text-yellow-400');
    
    showToast('Simulação concluída');
  });
}

// --- Modals and Settings ---
const settingsModal = document.getElementById('settingsModal');
const btnSettings = document.getElementById('btn-settings');
const settingsClose = document.getElementById('settingsClose');
const langSelector = document.getElementById('lang-selector');
const btnModalClear = document.getElementById('btn-modal-clear');

// Populate language selector
if (langSelector) {
  langSelector.innerHTML = LANGUAGES.map(lang => `
    <option value="${lang.code}">${lang.name}</option>
  `).join('');

  langSelector.value = getLanguage();
}

if (btnSettings) {
  btnSettings.addEventListener('click', () => {
    const modalContent = settingsModal.querySelector('div');
    settingsModal.classList.remove('hidden');
    setTimeout(() => {
        settingsModal.classList.add('opacity-100');
        modalContent.classList.remove('scale-95');
    }, 10);
  });
}

// 🔧 ATUALIZAR: Na função de fechar configurações, salvar as alterações
if (settingsClose) {
  settingsClose.addEventListener('click', () => {
    saveSettings(); // 🔧 SALVAR AO FECHAR
    const modalContent = settingsModal.querySelector('div');
    settingsModal.classList.remove('opacity-100');
    modalContent.classList.add('scale-95');
    setTimeout(() => settingsModal.classList.add('hidden'), 300);
  });
}

if (langSelector) {
  langSelector.addEventListener('change', () => {
      setLanguage(langSelector.value);
      translateDom();
      // Re-inject workspace to update toolbox category names
      const currentTheme = localStorage.getItem('psych_blockly_theme') || 'dark';
      workspace = refreshWorkspace(workspace, currentTheme);
      updateCode(workspace);
  });
}

// Listener para mudança de editor
const editorSelector = document.getElementById('setting-code-editor');
if (editorSelector) {
  editorSelector.addEventListener('change', (e) => {
    updateEditorInfo(e.target.value);
  });
}

// Listener para mudança de visualizador
const vizSelector = document.getElementById('setting-visualizer');
if (vizSelector) {
  vizSelector.addEventListener('change', (e) => {
    updateVisualizerInfo(e.target.value);
  });
}

// Clear Workspace Button (Header)
const btnClear = document.getElementById('btn-clear');
if (btnClear) {
  btnClear.addEventListener('click', async () => {
    if (workspaceDirty) {
        const confirmed = await showConfirmation('CONFIRM_CLEAR', () => {
          workspaceDirty = false;
        });
        if (!confirmed) return;
    }
    workspace.clear();
    workspaceDirty = false; // ✅ USAR ISTO
    updateCode(workspace);
    showToast('Workspace limpo');
  });
}

// Clear Workspace Button (Modal - Force clear)
if (btnModalClear) {
  btnModalClear.addEventListener('click', () => {
    workspace.clear();
    workspaceDirty = false; // ✅ USAR ISTO
    updateCode(workspace);
    settingsModal.classList.remove('opacity-100');
    const modalContent = settingsModal.querySelector('div');
    modalContent.classList.add('scale-95');
    setTimeout(() => settingsModal.classList.add('hidden'), 300);
    showToast('Workspace limpo permanentemente');
  });
}


// --- Persistence & External IO ---
const btnSave = document.getElementById('btn-save');
const btnLoad = document.getElementById('btn-load');
const fileInput = document.getElementById('file-input');
const btnCopy = document.getElementById('btn-copy');
const btnScreenshot = document.getElementById('viz-screenshot');

if (btnSave) {
  btnSave.addEventListener('click', async () => {
    const xml = Blockly.Xml.workspaceToDom(workspace);
    const xmlText = Blockly.Xml.domToText(xml);
    const lua = safeGenerateCode();
    
    const JSZipLib = window.JSZip;
    
    if (JSZipLib) {
      // ✅ NOVO: Com FileSaver.js (3 linhas vs 8!)
      const zip = new JSZipLib();
      zip.file('script.xml', xmlText);
      zip.file('script.lua', lua);
      zip.file('README.txt', 
        'Psych Engine Blockly Script\n\n' +
        '- script.xml: Importe no editor Blockly\n' +
        '- script.lua: Use diretamente no Psych Engine (pasta mods/scripts/)\n\n' +
        'Gerado em: ' + new Date().toLocaleString('pt-BR')
      );
      
      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, `psych_script_${Date.now()}.zip`); // ✅ 1 LINHA!
      
    } else {
      // Fallback: salvar só XML
      const blob = new Blob([xmlText], { type: 'text/xml' });
      saveAs(blob, `script_psych_${Date.now()}.xml`); // ✅ 1 LINHA!
    }
    
    workspaceDirty = false;
    showToast(getString('TOAST_SAVE_PROJECT'));
  });
}

if (btnCopy) {
  btnCopy.addEventListener('click', async () => {
    const code = safeGenerateCode();
    
    // Tentar clipboard primeiro
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(code);
        showToast(getString('TOAST_COPIED'));
      } catch (err) {
        // ✅ NOVO: Se clipboard falhar (mobile), baixa arquivo
        const blob = new Blob([code], { type: 'text/plain' });
        saveAs(blob, `script_${Date.now()}.lua`);
        showToast('📥 Código salvo como arquivo (clipboard não disponível)');
      }
    } else {
      // ✅ NOVO: Mobile sem Clipboard API
      const blob = new Blob([code], { type: 'text/plain' });
      saveAs(blob, `script_${Date.now()}.lua`);
      showToast('📥 Código baixado (copiar não suportado neste dispositivo)');
    }
  });
}

if (btnLoad) {
  btnLoad.addEventListener('click', () => {
    fileInput.click();
  });
}

if (fileInput) {
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;

    if (workspaceDirty) {
        showConfirmation('CONFIRM_PRESET', () => {
             // Continue loading after confirmation
             processFileLoad(file);
        });
    } else {
        processFileLoad(file);
    }

    // Reset file input value to allow loading the same file again if canceled/failed
    e.target.value = '';
  });
}

if (btnScreenshot) {
  btnScreenshot.addEventListener('click', () => {
    const canvas = document.getElementById('viz-canvas');
    canvas.toBlob((blob) => {
      saveAs(blob, `visualizer_${Date.now()}.png`);
      showToast('📸 Screenshot salva!');
    });
  });
}

function processFileLoad(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    const xmlText = ev.target.result;
    try {
      const dom = Blockly.utils.xml.textToDom(xmlText);
      workspace.clear();
      Blockly.Xml.domToWorkspace(dom, workspace);
      updateCode(workspace);
      workspaceDirty = false;
      showToast(getString('TOAST_LOADED'));
    } catch (err) {
      console.error(err);
      showToast('Erro ao carregar XML');
    }
  };
  reader.readAsText(file);
}

// Theme Toggle (already handled by applyTheme, just needs the listener)
const themeButton = document.getElementById('btn-theme');
if (themeButton) {
  themeButton.addEventListener('click', () => {
    const current = document.body.classList.contains('theme-light') ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next, workspace);
    showToast(getString(next === 'light' ? 'TOAST_THEME_LIGHT' : 'TOAST_THEME_DARK'));
  });
}

// ================= VISUALIZER SETUP =================
const btnVisualizer = document.getElementById('btn-visualizer');

// Botões de Controle Internos
const vizCloseBtn = document.getElementById('viz-close');
const vizResetBtn = document.getElementById('viz-reset');
const vizGridBtn = document.getElementById('viz-grid');
const vizZoomInBtn = document.getElementById('viz-zoom-in');
const vizZoomOutBtn = document.getElementById('viz-zoom-out');
const vizFullscreenBtn = document.getElementById('viz-fullscreen');

// Listeners do Visualizador
if (btnVisualizer) {
  btnVisualizer.addEventListener('click', () => {
    const isHidden = document.getElementById('visualizerPanel').classList.contains('hidden');
    toggleVisualizer(isHidden);
  });
}

if (vizCloseBtn) {
  vizCloseBtn.addEventListener('click', () => {
    toggleVisualizer(false);
  });
}

// Conexão com a classe PsychVisualizer
if (vizResetBtn) {
  vizResetBtn.addEventListener('click', () => visualizerInstance && visualizerInstance.resetCamera());
}

if (vizGridBtn) {
  vizGridBtn.addEventListener('click', () => visualizerInstance && visualizerInstance.toggleGrid());
}

// Novos controles
if (vizZoomInBtn) {
  vizZoomInBtn.addEventListener('click', () => visualizerInstance && visualizerInstance.zoomIn());
}

if (vizZoomOutBtn) {
  vizZoomOutBtn.addEventListener('click', () => visualizerInstance && visualizerInstance.zoomOut());
}

if (vizFullscreenBtn) {
  vizFullscreenBtn.addEventListener('click', () => {
    const elem = document.getElementById('viz-container');
    if (!document.fullscreenElement) {
        elem.requestFullscreen().catch(err => {
            showToast(`Erro ao entrar em tela cheia: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
  });
}

// Confirmation before closing/unloading
window.addEventListener('beforeunload', (e) => {
    if (workspace && workspaceDirty) {
        // Standard browser behavior for confirmation dialog
        e.preventDefault(); 
        e.returnValue = getString('CONFIRM_UNLOAD'); 
        return getString('CONFIRM_UNLOAD');
    }
});

// Ajuste de tamanho em resize
window.addEventListener('resize', () => {
  if (workspace) Blockly.svgResize(workspace);
  
  // ✅ Usar CodeEditorManager
  if (codeEditorManager) {
    codeEditorManager.resize();
  }
  
  if (visualizerInstance) visualizerInstance.resize();
});

document.addEventListener('DOMContentLoaded', async () => {
  // Registrar blocos
  registerFnfBlocks(Blockly);
  registerLuaGenerators(Blockly);

  // Configurar idioma
  const savedLang = getLanguage();
  setLanguage(savedLang);
  translateDom();

  // Obter toolbox
  toolboxXml = getToolboxXml();

  // Injetar workspace
  const initialTheme = localStorage.getItem('psych_blockly_theme') || 'dark';
  workspace = Blockly.inject('blocklyDiv', {
    toolbox: toolboxXml,
    theme: initialTheme === 'light' ? psychThemeLight : psychThemeDark,
    renderer: 'zelos',
    zoom: {
      controls: true,
      startScale: 0.9,
      maxScale: 1.5,
      minScale: 0.5,
      scaleSpeed: 1.1
    },
    trashcan: true,
    grid: {
      spacing: 20,
      length: 3,
      colour: '#1e293b',
      snap: true
    }
  });

  // Inicializar plugin de busca
  initToolboxSearch();

  // Carregar configurações
  loadSettings();
  
   // Inicializar CodeEditorManager
  codeEditorManager = new CodeEditorManager();
  await codeEditorManager.init(); 
  
  // Adicionar listener para o checkbox
  const dockingCheckbox = document.getElementById('setting-docking');
  if (dockingCheckbox) {
    dockingCheckbox.addEventListener('change', saveSettings);
  }

  // ✅ ADICIONAR ISTO: Ícone de terminal permanente no console
  const consoleOutput = document.getElementById('consoleOutput');
  if (consoleOutput) {
    consoleOutput.innerHTML = '<div class="text-slate-500 mb-2"><i class="fa-solid fa-terminal mr-2"></i>Console de Debug (Simulação)</div>';
  }

  // Aplicar tema depois que o workspace for criado
  applyTheme(initialTheme, workspace);

  // Configurar listeners
  setupWorkspaceListeners(workspace);
  
  // Configurar UI
  generatePresetsUI(); // Gera os botões de preset
  setupMobileTabs();   // Configura abas mobile

  // Geração inicial do código
  updateCode(workspace);
  
  // Event listener do workspace (adicional)
  workspace.addChangeListener((e) => {
    if (e.type !== Blockly.Events.UI) {
      workspaceDirty = true;
      updateCode(workspace);
    }
  });
});

const vizDebugBtn = document.getElementById('viz-debug');
if (vizDebugBtn) {
  vizDebugBtn.addEventListener('click', () => {
    if (visualizerInstance) {
      console.log('=== DEBUG VISUALIZER ===');
      console.log('Total de objetos:', visualizerInstance.objects.size);
      
      // Listar cada objeto
      visualizerInstance.objects.forEach((obj, tag) => {
        console.log(`[${tag}]`, {
          tipo: obj.type,
          visível: obj.visible,
          posição: `X=${obj.x}, Y=${obj.y}`,
          tamanho: `${obj.width}x${obj.height}`,
          cor: obj.color,
          alpha: obj.alpha,
          imagem: obj.image || obj.content
        });
      });
      
      console.log('Câmera:', {
        scale: visualizerInstance.scale,
        offsetX: visualizerInstance.offsetX,
        offsetY: visualizerInstance.offsetY
      });
      
      // Mostrar toast
      const count = visualizerInstance.objects.size;
      const visible = Array.from(visualizerInstance.objects.values()).filter(o => o.visible).length;
      showToast(`📊 Objetos: ${count} total | ${visible} visíveis`);
    }
  });
}

// Listener para o botão de Reset Painéis
const resetPanelsBtn = document.getElementById('reset-panels-btn');
if (resetPanelsBtn) {
  resetPanelsBtn.addEventListener('click', () => {
    if (visualizerInstance) {
      visualizerInstance.resetPanelsPosition();
    }
  });
}