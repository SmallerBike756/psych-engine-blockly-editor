/**
 * CodeEditorManager - Gerencia alternância entre Prism e Monaco
 * @version 1.0.0
 */

export class CodeEditorManager {
  constructor() {
    this.currentEditor = 'prism'; // 'prism' ou 'monaco'
    this.monacoEditor = null;
    this.monacoLoaded = false;
    this.isInitializing = false;
    
    // Containers
    this.prismContainer = null;
    this.monacoContainer = null;
  }

  /**
   * Inicializa o gerenciador
   */
  async init() {
    const savedEditor = localStorage.getItem('psych_blockly_editor') || 'prism';
    await this.switchEditor(savedEditor, true);
  }

  /**
   * Alterna entre editores
   */
  async switchEditor(editorType, skipAnimation = false) {
    if (this.currentEditor === editorType || this.isInitializing) {
      return;
    }

    this.isInitializing = true;

    try {
      const codePanel = document.getElementById('codePanel');
      const contentContainer = codePanel.querySelector('.flex-1');

      if (!skipAnimation) {
        contentContainer.style.opacity = '0';
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      if (editorType === 'monaco') {
        await this.activateMonaco(contentContainer);
      } else {
        this.activatePrism(contentContainer);
      }

      this.currentEditor = editorType;
      localStorage.setItem('psych_blockly_editor', editorType);

      if (!skipAnimation) {
        contentContainer.style.opacity = '1';
      }

      // Atualizar código
      if (window.workspace) {
        this.updateCode(window.workspace);
      }

      // Notificar usuário
      if (typeof showToast === 'function') {
        const editorName = editorType === 'monaco' ? 'Monaco Editor' : 'Prism';
        showToast(`✅ ${editorName} ativado`);
      }

    } finally {
      this.isInitializing = false;
    }
  }

  /**
   * Ativa Prism (leve)
   */
  activatePrism(container) {
    // Destruir Monaco se existir
    if (this.monacoEditor) {
      this.monacoEditor.dispose();
      this.monacoEditor = null;
    }

    // Criar estrutura Prism
    container.innerHTML = `
      <div id="prism-container" class="relative overflow-auto custom-scrollbar h-full">
        <pre class="m-0 p-4 language-lua h-full text-sm"><code id="luaCodeOutput" class="language-lua">-- O código aparecerá aqui...</code></pre>
      </div>
    `;

    this.prismContainer = document.getElementById('prism-container');
  }

  /**
   * Ativa Monaco (completo)
   */
  async activateMonaco(container) {
    if (!this.monacoLoaded) {
      await this.loadMonaco();
    }

    // Criar container Monaco
    container.innerHTML = '<div id="monaco-container" style="width:100%;height:100%"></div>';
    this.monacoContainer = document.getElementById('monaco-container');

    // Criar editor
    const theme = document.body.classList.contains('theme-light') ? 'vs' : 'vs-dark';

    this.monacoEditor = monaco.editor.create(this.monacoContainer, {
      value: '-- O código aparecerá aqui...',
      language: 'lua',
      theme: theme,
      fontSize: 13,
      fontFamily: "'Courier New', monospace",
      
      // Configurações
      minimap: { enabled: window.innerWidth > 768 },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      readOnly: true,
      wordWrap: 'on',
      lineNumbers: 'on',
      folding: true,
      renderLineHighlight: 'all',
      
      // Mobile-friendly
      scrollbar: {
        vertical: 'auto',
        horizontal: 'auto',
        useShadows: false,
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10
      }
    });

    this.registerMonacoAutocomplete();
  }

  /**
   * Carrega Monaco Editor
   */
  loadMonaco() {
    return new Promise((resolve, reject) => {
      if (this.monacoLoaded) {
        resolve();
        return;
      }

      // Verificar se já está carregado
      if (window.monaco) {
        this.monacoLoaded = true;
        resolve();
        return;
      }

      // Carregar Monaco
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js';
      script.onload = () => {
        require.config({ 
          paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' }
        });
        
        require(['vs/editor/editor.main'], () => {
          this.monacoLoaded = true;
          resolve();
        });
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  /**
   * Registra autocomplete do Psych Engine
   */
  registerMonacoAutocomplete() {
    if (!monaco) return;

    monaco.languages.registerCompletionItemProvider('lua', {
      provideCompletionItems: () => {
        const suggestions = [
          // Eventos
          {
            label: 'onCreate',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'function onCreate()\n\t$0\nend',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Evento principal de inicialização',
            detail: 'Psych Engine Event'
          },
          {
            label: 'onBeatHit',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'function onBeatHit()\n\t$0\nend',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Executado a cada batida',
            detail: 'Psych Engine Event'
          },
          
          // Sprites
          {
            label: 'makeLuaSprite',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'makeLuaSprite(\'${1:tag}\', \'${2:image}\', ${3:0}, ${4:0})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Cria um sprite estático',
            detail: 'Psych Engine'
          },
          {
            label: 'addLuaSprite',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'addLuaSprite(\'${1:tag}\', ${2:false})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Adiciona sprite à cena',
            detail: 'Psych Engine'
          },
          
          // Variáveis
          {
            label: 'curBeat',
            kind: monaco.languages.CompletionItemKind.Variable,
            insertText: 'curBeat',
            documentation: 'Batida atual da música',
            detail: 'Global Variable'
          }
          // ... adicionar mais sugestões
        ];
        
        return { suggestions };
      }
    });
  }

  /**
   * Atualiza código no editor ativo
   */
  updateCode(workspace) {
    const code = this.generateCode(workspace);

    if (this.currentEditor === 'monaco' && this.monacoEditor) {
      this.monacoEditor.setValue(code);
    } else {
      const luaCodeOutput = document.getElementById('luaCodeOutput');
      if (luaCodeOutput) {
        luaCodeOutput.textContent = code;
        if (window.Prism) {
          window.Prism.highlightElement(luaCodeOutput);
        }
      }
    }
  }

  /**
   * Gera código Lua
   */
  generateCode(workspace) {
    try {
      const code = Blockly.Lua.workspaceToCode(workspace);
      const header = '-- Generated by Psych Blockly Editor\n-- DO NOT EDIT MANUALLY IF RE-IMPORTING\n\n';
      return header + code;
    } catch (e) {
      console.error('Erro ao gerar código:', e);
      return '-- Erro ao gerar código Lua. Ver console.\n';
    }
  }

  /**
   * Aplica tema
   */
  applyTheme(theme) {
    if (this.currentEditor === 'monaco' && this.monacoEditor) {
      monaco.editor.setTheme(theme === 'light' ? 'vs' : 'vs-dark');
    }
  }

  /**
   * Resize
   */
  resize() {
    if (this.currentEditor === 'monaco' && this.monacoEditor) {
      this.monacoEditor.layout();
    }
  }

  /**
   * Obtém código atual
   */
  getCurrentCode() {
    if (this.currentEditor === 'monaco' && this.monacoEditor) {
      return this.monacoEditor.getValue();
    } else {
      const luaCodeOutput = document.getElementById('luaCodeOutput');
      return luaCodeOutput?.textContent || '';
    }
  }

  /**
   * Obtém tipo do editor
   */
  getCurrentEditorType() {
    return this.currentEditor;
  }
}