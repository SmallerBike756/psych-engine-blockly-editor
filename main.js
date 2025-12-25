import { registerFnfBlocks } from './blocks.js';
import { registerLuaGenerators } from './luaGenerators.js';
import { presets } from './presets.js';
import { getString, setLanguage, getLanguage, translateDom, LANGUAGES } from './i18n.js';
import { PsychVisualizer } from './visualizer.js';
import { registerMobileBlocks } from './mobileBlocks.js';
import { registerMobileGenerators } from './mobileGenerators.js';

// Global state tracking if the workspace has unsaved changes (used for confirmations)
let workspaceDirty = false;
let workspace = null;
let visualizerInstance = null;
let dockingEnabled = true; // 🔧 NOVO: Estado da ancoragem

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

function toggleVisualizer(show) {
  const codePanelDiv = document.getElementById('codePanel');
  const visualizerPanelDiv = document.getElementById('visualizerPanel');
  
  if (show) {
    codePanelDiv.classList.add('hidden');
    visualizerPanelDiv.classList.remove('hidden');
    visualizerPanelDiv.classList.add('flex');
    
    // Inicializar visualizador se não existir
    if (!visualizerInstance) {
      // 🔧 PASSAR A CONFIGURAÇÃO DE ANCORAGEM
      visualizerInstance = new PsychVisualizer('viz-canvas', 'viz-container', dockingEnabled);
      
      window.visualizerInstance = visualizerInstance;
     
      visualizerInstance.onObjectMovedCallback = (tag, x, y) => {
        updateBlocklyFromPreview(tag, x, y);
      };
    }
    
    // Forçar atualização com o código atual
    const currentCode = safeGenerateCode();
    visualizerInstance.updateFromCode(currentCode);
    visualizerInstance.resize();
    updateObjectsCount();
    
    // Atualizar estado do botão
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

// 🔧 ATUALIZADO: Carregar configurações com fallback
function loadSettings() {
  const savedDocking = localStorage.getItem('psych_blockly_docking');
  if (savedDocking !== null) {
    dockingEnabled = savedDocking === 'true';
  } else {
    dockingEnabled = true; // Valor padrão
  }
  
  // Aplicar ao checkbox
  const dockingCheckbox = document.getElementById('setting-docking');
  if (dockingCheckbox) {
    dockingCheckbox.checked = dockingEnabled;
  }
}

// 🔧 ATUALIZADO: Função para salvar configurações
function saveSettings() {
  const dockingCheckbox = document.getElementById('setting-docking');
  if (dockingCheckbox) {
    const newDockingEnabled = dockingCheckbox.checked;
    localStorage.setItem('psych_blockly_docking', newDockingEnabled);
    dockingEnabled = newDockingEnabled;
    
    // Aplicar ao visualizador se existir
    if (visualizerInstance) {
      visualizerInstance.setDockingEnabled(newDockingEnabled);
    }
    
    showToast(newDockingEnabled ? '🔧 Docking ativado' : '🔧 Docking desativado');
  }
}

// --- WORKSPACE CREATION AND LIFECYCLE MANAGEMENT ---

let toolboxXml = null;

// Function to generate the toolbox XML structure dynamically based on current language
function getToolboxXml() {
  const rawToolbox = {
    kind: 'categoryToolbox',
    contents: [
      // ========== EVENTOS ==========
      {
        kind: 'category',
        name: getString('CAT_EVENTS'),
        colour: '290',
        contents: [
          { kind: 'label', text: 'Principais', 'web-class': 'toolbox-section-label' },
          { kind: 'block', type: 'fnf_onCreate' },
          { kind: 'block', type: 'fnf_onCountdownStarted' },
          { kind: 'block', type: 'fnf_onSongStart' },
          { kind: 'block', type: 'fnf_onEndSong' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Loop Contínuo' },
          { kind: 'block', type: 'fnf_onUpdate' },
          { kind: 'block', type: 'fnf_onBeatHit' },
          { kind: 'block', type: 'fnf_onStepHit' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Outros' },
          { kind: 'block', type: 'fnf_onEvent' },
          { kind: 'block', type: 'fnf_onMoveCamera' },
          { kind: 'block', type: 'fnf_onTimerCompleted' },
          { kind: 'block', type: 'fnf_onTweenCompleted' },
          { kind: 'block', type: 'fnf_onSoundFinished' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Argumentos de Eventos', 'web-class': 'toolbox-subsection' },
          { kind: 'block', type: 'fnf_arg_elapsed' },
          { kind: 'block', type: 'fnf_arg_timerTag' },
          { kind: 'block', type: 'fnf_arg_strumTime' },
          { kind: 'block', type: 'fnf_arg_loops' },
          { kind: 'block', type: 'fnf_arg_loopsLeft' },
          { kind: 'block', type: 'fnf_arg_eventName' },
          { kind: 'block', type: 'fnf_arg_value1' },
          { kind: 'block', type: 'fnf_arg_value2' },
          
          { kind: 'sep', gap: '8' },
          { kind: 'label', text: '(Legado - Use os blocos acima)', 'web-class': 'text-slate-500' },
          { kind: 'block', type: 'fnf_event_arg_elapsed' },
          { kind: 'block', type: 'fnf_event_arg_tag' },
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Eventos de Notas' },
          { kind: 'block', type: 'fnf_goodNoteHit' },
          { kind: 'block', type: 'fnf_opponentNoteHit' },
          { kind: 'block', type: 'fnf_noteMissPress' },
          { kind: 'block', type: 'fnf_noteMiss' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Pós-Execução' },
          { kind: 'block', type: 'fnf_onCreatePost' },
          { kind: 'block', type: 'fnf_onStartCountdown' },
          { kind: 'block', type: 'fnf_onUpdatePost' },
          
          { kind: 'sep', gap: '8' },
          { kind: 'label', text: 'Argumentos de Notas', 'web-class': 'toolbox-subsection' },
          { kind: 'block', type: 'fnf_arg_noteId' },
          { kind: 'block', type: 'fnf_arg_noteData' },
          { kind: 'block', type: 'fnf_arg_noteType' },
          { kind: 'block', type: 'fnf_arg_isSustainNote' },
          { kind: 'block', type: 'fnf_arg_direction' }
        ]
      },

      // ========== SPRITES & ANIMAÇÃO ==========
      {
        kind: 'category',
        name: getString('CAT_SPRITES'),
        colour: '160',
        contents: [
          { kind: 'label', text: 'Criação' },
          { kind: 'block', type: 'fnf_makeLuaSprite' },
          { kind: 'block', type: 'fnf_makeAnimatedLuaSprite' },
          { kind: 'block', type: 'fnf_makeGraphic' },
          { kind: 'block', type: 'fnf_addLuaSprite' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Propriedades Básicas', 'web-class': 'toolbox-subsection' }, // NOVA SEÇÃO
          { kind: 'block', type: 'fnf_prop_setX' },
          { kind: 'block', type: 'fnf_prop_setY' },
          { kind: 'block', type: 'fnf_prop_setAlpha' },
          { kind: 'block', type: 'fnf_prop_setColor' },
          { kind: 'block', type: 'fnf_prop_show' },
          { kind: 'block', type: 'fnf_prop_hide' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Animações' },
          { kind: 'block', type: 'fnf_addAnimationByPrefix' },
          { kind: 'block', type: 'fnf_playAnim' },
          { kind: 'block', type: 'fnf_addOffset' },
          { kind: 'block', type: 'fnf_loadFrames' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Transformações' },
          { kind: 'block', type: 'fnf_scaleObject' },
          { kind: 'block', type: 'fnf_screenCenter' },
          { kind: 'block', type: 'fnf_setScrollFactor' },
          { kind: 'block', type: 'fnf_setObjectCamera' }
        ]
      },

      // ========== PERSONAGENS ==========
      {
        kind: 'category',
        name: getString('CAT_CHARACTERS'),
        colour: '190',
        contents: [
          { kind: 'block', type: 'fnf_characterDance' },
          { kind: 'block', type: 'fnf_setCharacterX' },
          { kind: 'block', type: 'fnf_setCharacterY' },
          { kind: 'block', type: 'fnf_getCharacterX' },
          { kind: 'block', type: 'fnf_getCharacterY' },
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'ID de Personagens' },
          { kind: 'block', type: 'fnf_character_id' }
        ]
      },

      // ========== GAMEPLAY ==========
      {
        kind: 'category',
        name: getString('CAT_GAMEPLAY'),
        colour: '0',
        contents: [
          { kind: 'label', text: 'Saúde' },
          { kind: 'block', type: 'fnf_setHealth' },
          { kind: 'block', type: 'fnf_addHealth' },
          { kind: 'block', type: 'fnf_getHealth' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Pontuação' },
          { kind: 'block', type: 'fnf_addScore' },
          { kind: 'block', type: 'fnf_setScore' },
          { kind: 'block', type: 'fnf_addMisses' },
          { kind: 'block', type: 'fnf_setMisses' },
          { kind: 'block', type: 'fnf_addHits' },
          { kind: 'block', type: 'fnf_setHits' },
          { kind: 'block', type: 'fnf_setRatingPercent' },
          { kind: 'block', type: 'fnf_setRatingName' },
          { kind: 'block', type: 'fnf_setRatingFC' },
          { kind: 'block', type: 'fnf_updateScoreText' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Eventos do Chart' },
          { kind: 'block', type: 'fnf_triggerEvent' }
        ]
      },

      // ========== ÁUDIO ==========
      {
        kind: 'category',
        name: getString('CAT_AUDIO'),
        colour: '330',
        contents: [
          { kind: 'label', text: 'Sons' },
          { kind: 'block', type: 'fnf_playSound' },
          { kind: 'block', type: 'fnf_stopSound' }
        ]
      },

      // ========== CÂMERA ==========
      {
        kind: 'category',
        name: getString('CAT_CAMERA'),
        colour: '260',
        contents: [
          { kind: 'label', text: 'Efeitos de Câmera' },
          { kind: 'block', type: 'fnf_cameraShake' },
          { kind: 'block', type: 'fnf_cameraFlash' },
          { kind: 'block', type: 'fnf_cameraFade' },
          { kind: 'block', type: 'fnf_doTweenZoom' }
        ]
      },

      // ========== TWEENS ==========
      {
        kind: 'category',
        name: getString('CAT_TWEENS'),
        colour: '120',
        contents: [
          { kind: 'label', text: 'Tweens de Objetos' },
          { kind: 'block', type: 'fnf_doTweenX_fn' },
          { kind: 'block', type: 'fnf_doTweenY_fn' },
          { kind: 'block', type: 'fnf_doTweenAngle_fn' },
          { kind: 'block', type: 'fnf_doTweenAlpha_fn' },
          { kind: 'block', type: 'fnf_doTweenColor_fn' },
          { kind: 'block', type: 'fnf_doTweenZoom' },
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Tweens Avançados' },
          { kind: 'block', type: 'fnf_startTween' },
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Tweens de Notas' },
          { kind: 'block', type: 'fnf_noteTweenX' },
          { kind: 'block', type: 'fnf_noteTweenY' },
          { kind: 'block', type: 'fnf_noteTweenAngle' },
          { kind: 'block', type: 'fnf_noteTweenAlpha' },
          { kind: 'block', type: 'fnf_noteTweenDirection' },
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Controle' },
          { kind: 'block', type: 'fnf_cancelTween' }
        ]
      },

      // ========== VARIÁVEIS DO PSYCH ==========
      {
        kind: 'category',
        name: getString('CAT_PSYCH_VARS'),
        colour: '230',
        contents: [
          // Música & Timing
          { kind: 'label', text: 'Música & Timing' },
          { kind: 'block', type: 'fnf_var_songName' },
          { kind: 'block', type: 'fnf_var_bpm' },
          { kind: 'block', type: 'fnf_var_songLength' },
          { kind: 'block', type: 'fnf_var_scrollSpeed' },
          { kind: 'block', type: 'fnf_var_curStep' },
          { kind: 'block', type: 'fnf_var_curDecBeat' },
          { kind: 'block', type: 'fnf_var_curDecStep' },
          { kind: 'block', type: 'fnf_var_crochet' },
          { kind: 'block', type: 'fnf_var_stepCrochet' },

          { kind: 'sep', gap: '16' },

          // Score & Status
          { kind: 'label', text: 'Score & Status' },
          { kind: 'block', type: 'fnf_var_score' },
          { kind: 'block', type: 'fnf_var_misses' },
          { kind: 'block', type: 'fnf_var_hits' },
          { kind: 'block', type: 'fnf_var_combo' },
          { kind: 'block', type: 'fnf_var_rating' },
          { kind: 'block', type: 'fnf_var_ratingName' },
          { kind: 'block', type: 'fnf_var_ratingFC' },
          { kind: 'block', type: 'fnf_var_deaths' },

          { kind: 'sep', gap: '16' },

          // Personagens
          { kind: 'label', text: 'Personagens' },
          { kind: 'block', type: 'fnf_var_boyfriendName' },
          { kind: 'block', type: 'fnf_var_dadName' },
          { kind: 'block', type: 'fnf_var_gfName' },
          { kind: 'block', type: 'fnf_var_defaultBoyfriendX' },
          { kind: 'block', type: 'fnf_var_defaultBoyfriendY' },
          { kind: 'block', type: 'fnf_var_defaultOpponentX' },
          { kind: 'block', type: 'fnf_var_defaultOpponentY' },
          { kind: 'block', type: 'fnf_var_defaultGirlfriendX' },
          { kind: 'block', type: 'fnf_var_defaultGirlfriendY' },

          { kind: 'sep', gap: '16' },

          // Gameplay & Chart
          { kind: 'label', text: 'Gameplay & Chart' },
          { kind: 'block', type: 'fnf_var_playbackRate' },
          { kind: 'block', type: 'fnf_var_healthGainMult' },
          { kind: 'block', type: 'fnf_var_healthLossMult' },
          { kind: 'block', type: 'fnf_var_instakillOnMiss' },
          { kind: 'block', type: 'fnf_var_practice' },
          { kind: 'block', type: 'fnf_var_botPlay' },
          { kind: 'block', type: 'fnf_var_curStage' },
          { kind: 'block', type: 'fnf_var_difficulty' },
          { kind: 'block', type: 'fnf_var_difficultyName' },
          { kind: 'block', type: 'fnf_var_isStoryMode' },
          { kind: 'block', type: 'fnf_var_weekRaw' },
          { kind: 'block', type: 'fnf_var_week' },

          { kind: 'sep', gap: '16' },

          // Estado do Jogo
          { kind: 'label', text: 'Estado do Jogo' },
          { kind: 'block', type: 'fnf_var_startedCountdown' },
          { kind: 'block', type: 'fnf_var_seenCutscene' },
          { kind: 'block', type: 'fnf_var_inGameOver' },

          { kind: 'sep', gap: '16' },

          // Tela & Configurações
          { kind: 'label', text: 'Tela & Configurações' },
          { kind: 'block', type: 'fnf_var_screenWidth' },
          { kind: 'block', type: 'fnf_var_screenHeight' },
          { kind: 'block', type: 'fnf_var_downscroll' },
          { kind: 'block', type: 'fnf_var_middlescroll' },
          { kind: 'block', type: 'fnf_var_ghostTapping' },
          { kind: 'block', type: 'fnf_var_hideHud' },
          { kind: 'block', type: 'fnf_var_flashingLights' },
          { kind: 'block', type: 'fnf_var_cameraZoomOnBeat' },
          { kind: 'block', type: 'fnf_var_healthBarAlpha' },
          { kind: 'block', type: 'fnf_var_lowQuality' },
          { kind: 'block', type: 'fnf_var_framerate' }
        ]
      },

      // ========== TEXTO (HUD) ==========
      {
        kind: 'category',
        name: getString('CAT_TEXT_HUD'),
        colour: '260',
        contents: [
          { kind: 'label', text: 'Criar & Remover' },
          { kind: 'block', type: 'fnf_makeLuaText' },
          { kind: 'block', type: 'fnf_addLuaText' },
          { kind: 'block', type: 'fnf_removeLuaText' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Modificar Texto' },
          { kind: 'block', type: 'fnf_setTextString' },
          { kind: 'block', type: 'fnf_setTextSize' },
          { kind: 'block', type: 'fnf_setTextWidth' },
          { kind: 'block', type: 'fnf_setTextHeight' },
          { kind: 'block', type: 'fnf_setTextAutoSize' },
          { kind: 'block', type: 'fnf_setTextBorder' },
          { kind: 'block', type: 'fnf_setTextColor' },
          { kind: 'block', type: 'fnf_setTextFont' },
          { kind: 'block', type: 'fnf_setTextItalic' },
          { kind: 'block', type: 'fnf_setTextAlignment' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Ler Propriedades' },
          { kind: 'block', type: 'fnf_getTextString' },
          { kind: 'block', type: 'fnf_getTextSize' },
          { kind: 'block', type: 'fnf_getTextFont' },
          { kind: 'block', type: 'fnf_getTextWidth' },
          { kind: 'block', type: 'fnf_luaTextExists' }
        ]
      },

      //
      // ========== CONTROLE (Fluxo) ==========
      {
        kind: 'category',
        name: 'Controle', // Sugestão: Adicione getString('CAT_CONTROL') no i18n
        colour: '120',    // Verde/Amarelado estilo Scratch
        contents: [
          { kind: 'label', text: 'Condições' },
          { kind: 'block', type: 'controls_if' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Loops' },
          { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } },
          { kind: 'block', type: 'controls_whileUntil' },
          { kind: 'block', type: 'controls_for', inputs: { FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } }, TO: { shadow: { type: 'math_number', fields: { NUM: 10 } } }, BY: { shadow: { type: 'math_number', fields: { NUM: 1 } } } } },
          { kind: 'block', type: 'controls_flow_statements' }
        ]
      },

      // ========== LÓGICA (Booleanos) ==========
      {
        kind: 'category',
        name: 'Lógica', // Sugestão: getString('CAT_LOGIC')
        colour: '210',  // Azul lógico
        contents: [
          { kind: 'label', text: 'Comparações' },
          { kind: 'block', type: 'logic_compare' },
          { kind: 'block', type: 'fnf_lua_neq' }, // Seu bloco customizado ~=

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Operações' },
          { kind: 'block', type: 'logic_operation' },
          { kind: 'block', type: 'logic_negate' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Valores' },
          { kind: 'block', type: 'logic_boolean' }
        ]
      },

      // ========== MATEMÁTICA ==========
      {
        kind: 'category',
        name: 'Matemática', // Sugestão: getString('CAT_MATH')
        colour: '230',      // Azul clássico de math
        contents: [
          { kind: 'block', type: 'math_number' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Operações Básicas' },
          { kind: 'block', type: 'math_arithmetic' }, // +, -, *, /
          { kind: 'block', type: 'math_modulo' },     // Resto da divisão

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Avançado' },
          { kind: 'block', type: 'math_single' },     // Raiz, Abs, etc
          { kind: 'block', type: 'math_round' },      // Arredondar
          { kind: 'block', type: 'math_constrain' },  // Limitar valor
          { kind: 'block', type: 'math_random_int' }  // Aleatório
        ]
      },

      // ========== TEXTO ==========
      {
        kind: 'category',
        name: 'Texto', // Sugestão: getString('CAT_TEXT')
        colour: '160', // Verde Água/Teal
        contents: [
          { kind: 'block', type: 'text' },
          { kind: 'block', type: 'fnf_text_join' }
        ]
      },

      // ========== TEMPO & UTILS ==========
      {
        kind: 'category',
        name: 'Tempo & Utils', // Sugestão: getString('CAT_TIME_UTILS')
        colour: '290',         // Roxo (Combina com eventos)
        contents: [
          { kind: 'label', text: 'Timers' },
          { kind: 'block', type: 'fnf_runTimer' },
          { kind: 'block', type: 'fnf_cancelTimer' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Ritmo Atual' },
          { kind: 'block', type: 'fnf_curBeat' },
          { kind: 'block', type: 'fnf_curStep' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Sistema' },
          { kind: 'block', type: 'fnf_debugPrint' },
          { kind: 'block', type: 'fnf_return' }
        ]
      },

      // ========== VARIÁVEIS (Sistema Unificado) ==========
      {
        kind: 'category',
        name: getString('CAT_VARIABLES'),
        colour: '330',
        custom: 'VARIABLE'
      },

      // ========== FUNÇÕES CUSTOMIZADAS ==========
      {
        kind: 'category',
        name: getString('CAT_CUSTOM_FUNCTIONS'),
        colour: '290',
        contents: [
          { kind: 'label', text: 'Definir Função' },
          { kind: 'block', type: 'fnf_custom_function_def' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Chamar Função' },
          { kind: 'block', type: 'fnf_custom_function_call' },
          { kind: 'block', type: 'fnf_custom_function_call_return' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Helpers' },
          { kind: 'block', type: 'lists_create_with' }, 
          { kind: 'block', type: 'fnf_args_mutator' },
          { kind: 'block', type: 'fnf_args_join' } 
        ]
      },
      // ========== MOBILE ==========
      {
        kind: 'category',
        name: 'Mobile',
        colour: '330', // Roxo
        contents: [
          { kind: 'label', text: 'Botões Extras' },
          { kind: 'block', type: 'mobile_extraButtonPressed' },
          { kind: 'block', type: 'mobile_extraButtonJustPressed' },
          { kind: 'block', type: 'mobile_extraButtonJustReleased' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Toque' },
          { kind: 'block', type: 'mobile_touchPressed' },
          { kind: 'block', type: 'mobile_touchJustPressed' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Android' },
          { kind: 'block', type: 'mobile_backPressed' },
          { kind: 'block', type: 'mobile_isAndroid' },
          { kind: 'block', type: 'mobile_isTablet' },
          { kind: 'block', type: 'mobile_isCharging' },
          { kind: 'block', type: 'mobile_vibrate' },
          { kind: 'block', type: 'mobile_setOrientation' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Variáveis do Sistema' },
          { kind: 'block', type: 'mobileC' },
          { kind: 'block', type: 'mobileControlsMode' }
        ]
      }
    ]
  };
  return rawToolbox;
}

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
  luaCodeOutput.textContent = code;
  if (window.Prism) window.Prism.highlightElement(luaCodeOutput);

  // ATUALIZAÇÃO DO VISUALIZADOR EM TEMPO REAL
  const visualizerPanelDiv = document.getElementById('visualizerPanel');
  if (visualizerInstance && !visualizerPanelDiv?.classList.contains('hidden')) {
    visualizerInstance.updateFromCode(code);
    updateObjectsCount();
  }

  const { warnings, errors } = validateWorkspace(workspaceInstance);
  const warningsContainer = document.getElementById('warningsContainer');

  if (warningsContainer) {
    if (warnings.length > 0 || errors.length > 0) {
      const allMessages = [...errors, ...warnings];

      const html = allMessages
        .map(item => {
          const bgColor =
            item.type === 'error'
              ? 'bg-red-900/30 border-red-500'
              : 'bg-yellow-900/30 border-yellow-500';
          const textColor =
            item.type === 'error' ? 'text-red-300' : 'text-yellow-300';

          // Use Font Awesome icons instead of emojis
          const iconMap = {
              '⚠️': '<i class="fas fa-exclamation-triangle"></i>',
              '🖼️': '<i class="fas fa-image"></i>',
              '🎬': '<i class="fas fa-film"></i>',
              '💔': '<i class="fas fa-heart-broken"></i>',
              '⏱️': '<i class="fas fa-clock"></i>',
              '🐌': '<i class="fas fa-snail"></i>',
              '🔁': '<i class="fas fa-sync-alt"></i>',
              '⏰': '<i class="fas fa-hourglass-half"></i>',
              '🔧': '<i class="fas fa-wrench"></i>',
              '🎭': '<i class="fas fa-mask"></i>',
              '🐢': '<i class="fas fa-pause"></i>',
              '🎨': '<i class="fas fa-paint-brush"></i>',
              '❌': '<i class="fas fa-times-circle"></i>',
              '✅': '<i class="fas fa-check-circle"></i>',
          }

          const iconHtml = iconMap[item.icon] || item.icon;

          return `
        <div class="flex items-start gap-2 ${textColor} ${bgColor} p-2 rounded text-sm border-l-4 transition-smooth">
          <span class="text-lg pt-0.5">${iconHtml}</span>
          <span>${item.msg}</span>
        </div>
      `;
        })
        .join('');

      warningsContainer.innerHTML = html;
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

if (btnSave) {
  btnSave.addEventListener('click', () => {
    // Gerar XML do workspace
    const xml = Blockly.Xml.workspaceToDom(workspace);
    const xmlText = Blockly.Xml.domToText(xml);
    
    // Gerar código Lua
    const lua = safeGenerateCode();
    
    const JSZipLib = window.JSZip || null;
    if (JSZipLib) {
      const zip = new JSZipLib();
      zip.file('script.xml', xmlText);
      zip.file('script.lua', lua);
      zip.file('README.txt', 'Importe o script.xml no Blockly ou use o script.lua diretamente no Psych Engine.');
      zip.generateAsync({ type: 'blob' }).then(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'psych_script.zip';
        a.click();
        URL.revokeObjectURL(a.href); // Liberar memória
      });
      workspaceDirty = false;
      showToast(getString('TOAST_SAVE_PROJECT'));
    } else {
      // Fallback: salvar apenas XML
      const blob = new Blob([xmlText], { type: 'text/xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'script_psych.xml';
      a.click();
      URL.revokeObjectURL(a.href); // Liberar memória
      workspaceDirty = false;
      showToast(getString('TOAST_SAVE_XML'));
    }
  });
}

if (btnCopy) {
  btnCopy.addEventListener('click', () => {
    const code = safeGenerateCode();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(
        () => showToast(getString('TOAST_COPIED')),
        () => showToast('Não foi possível copiar')
      );
    } else {
      // Fallback
      const area = document.createElement('textarea');
      area.value = code;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      showToast(getString('TOAST_COPIED'));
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

// --- Search Bar Implementation ---
const blocklySearch = document.getElementById('blocklySearch');
if (blocklySearch) {
  blocklySearch.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      
      // Simple debounce for search input
      clearTimeout(blocklySearch.timer);
      blocklySearch.timer = setTimeout(() => {
          
          if (!query) {
              // Restore original toolbox
              workspace.updateToolbox(getToolboxXml());
              return;
          }

          // Generate a filtered toolbox (retains structure, filters blocks by label/type/tooltip)
          const originalToolbox = getToolboxXml();
          const filteredToolbox = {
              kind: 'categoryToolbox',
              contents: []
          };
          
          originalToolbox.contents.forEach(category => {
              if (category.kind !== 'category') {
                  // Keep separators and non-category items
                  filteredToolbox.contents.push(category);
                  return;
              }
              
              const filteredContents = [];
              let categoryMatch = false;
              
              category.contents.forEach(item => {
                  if (item.kind === 'block') {
                      const blockType = item.type;
                      const blockDefinition = Blockly.Blocks[blockType];
                      
                      // Check for match in type or block text (approximation via definition)
                      // This is a weak spot, ideally we need the rendered text in the current language. 
                      // For now, check block type and generic init text content if available.
                      const blockText = blockDefinition ? (blockDefinition.init.toString().toLowerCase() + ' ' + (blockDefinition.tooltip || '').toLowerCase()) : '';
                      
                      if (blockType.toLowerCase().includes(query) || blockText.includes(query)) {
                          filteredContents.push(item);
                          categoryMatch = true;
                      }
                  } else if (item.kind === 'label' || item.kind === 'sep') {
                      // Keep labels/seps for structure within filtered categories
                      filteredContents.push(item);
                  }
              });
              
              if (categoryMatch || category.name.toLowerCase().includes(query)) {
                  // Only show category if it or its contents match
                  const newCategory = {...category, contents: filteredContents.length > 0 ? filteredContents : []};
                  filteredToolbox.contents.push(newCategory);
              }
          });
          
          workspace.updateToolbox(filteredToolbox);
          
      }, 200);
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
  if (workspace) {
    Blockly.svgResize(workspace);
  }
  if (visualizerInstance) {
    visualizerInstance.resize();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  // Registrar blocos
  registerFnfBlocks(Blockly);
  registerLuaGenerators(Blockly);
  registerMobileBlocks(Blockly); // NOVO
  registerMobileGenerators(Blockly); // NOVO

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

  // Carregar configurações
  loadSettings();
  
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