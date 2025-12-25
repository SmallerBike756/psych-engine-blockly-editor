// visualizer.js - VERSÃO ATUALIZADA COM SISTEMA DE PAINÉIS UNIFICADO
export class PsychVisualizer {
  constructor(canvasId, containerId, dockingEnabled = true) {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    this.ctx = this.canvas.getContext('2d');
    
    // Configurações da Tela Virtual (FNF Padrão)
    this.virtualWidth = 1280;
    this.virtualHeight = 720;
    
    // Câmera e Zoom
    this.scale = 0.6;
    this.offsetX = 0;
    this.offsetY = 0;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    
    // Touch tracking (para mobile)
    this.lastTouchX = 0;
    this.lastTouchY = 0;

    // Estado dos Objetos
    this.objects = new Map();
    this.showGrid = true;
    
    // Seleção e Drag
    this.selectedObject = null;
    this.isDraggingObject = false;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    
    // 🔧 SISTEMA DE PAINÉIS - Versão Unificada
    this.dockingEnabled = dockingEnabled;
    this.dockingSystem = null;
    this.panelWindows = {
      objects: null,
      properties: null
    };
    
    // Event Listeners
    this.setupInput();
    this.setupTouch();
    
    // Inicializar canvas
    this.resize();
    
    // Loop de Renderização
    this.render();
  
    // Resize handler
    window.addEventListener('resize', () => {
      this.resize();
    });
    
    // Inicializar sistema de painéis
    this.initPanelSystem();
  }

  // 🔧 Sistema unificado de painéis
  initPanelSystem() {
    // Sempre esconder os painéis originais
    const objPanel = document.getElementById('viz-objects-panel');
    const propPanel = document.getElementById('viz-properties-panel');
    
    if (objPanel) objPanel.style.display = 'none';
    if (propPanel) propPanel.style.display = 'none';
    
    if (this.dockingEnabled && typeof FloatingDockingSystem !== 'undefined') {
      this.setupDockingPanels();
    } else {
      this.setupFloatingPanels();
    }
    
    // Atualizar conteúdo inicial
    this.updateObjectsList();
    this.updatePropertiesPanel();
  }

  // 🔧 Sistema de docking (versão melhorada)
  setupDockingPanels() {
    this.dockingSystem = new FloatingDockingSystem({
      theme: 'dark',
      dockThreshold: 60,
      dockedSideWidth: 280,
      dockedVerticalHeight: '50vh',
      defaultWidth: 260,
      defaultHeight: 400,
      minWidth: 200,
      minHeight: 150,
      resizable: true,
      minimizable: true,
      closable: true,
      snapToGrid: false,
      returnToOriginalOnUndock: false,
      bringToFrontOnClick: true,
      
      onWindowCreate: (windowData) => {
        console.log(`Painel criado: ${windowData.id}`);
      },
      
      onWindowClose: (windowData) => {
        console.log(`Painel fechado: ${windowData.id}`);
      },
      
      onWindowDock: (windowData, position) => {
        console.log(`Painel ${windowData.id} ancorado em: ${position}`);
      },
      
      onWindowUndock: (windowData) => {
        console.log(`Painel ${windowData.id} desancorado`);
      }
    });

    // Painel de Hierarquia (Objetos)
    this.panelWindows.objects = this.dockingSystem.createWindow({
      title: '📂 Hierarquia',
      content: '<div id="fds-objects-content" class="overflow-y-auto custom-scrollbar" style="max-height: 100%;"></div>',
      width: 260,
      height: 400,
      x: window.innerWidth - 280,
      y: 20,
      resizable: true,
      minimizable: true,
      closable: true
    });

    // Painel de Propriedades (Inspetor)
    this.panelWindows.properties = this.dockingSystem.createWindow({
      title: '🔧 Inspetor',
      content: '<div id="fds-properties-content" class="overflow-y-auto custom-scrollbar" style="max-height: 100%;"></div>',
      width: 260,
      height: 350,
      x: 20,
      y: 20,
      resizable: true,
      minimizable: true,
      closable: true
    });

    // Aplicar estilos customizados
    this.applyDockingPanelStyles();
  }

  // 🔧 Sistema de painéis flutuantes sem docking
  setupFloatingPanels() {
    // Criar painéis manualmente
    this.createOrShowPanel('viz-objects-panel', {
      title: '📂 Hierarquia',
      contentId: 'viz-objects-content',
      defaultX: window.innerWidth - 280,
      defaultY: 20,
      defaultWidth: '260px',
      defaultHeight: '400px'
    });
    
    this.createOrShowPanel('viz-properties-panel', {
      title: '🔧 Inspetor',
      contentId: 'viz-properties-content',
      defaultX: 20,
      defaultY: 20,
      defaultWidth: '260px',
      defaultHeight: '350px'
    });
    
    // Inicializar sistema de arrastar para desktop e mobile
    this.initDraggable('viz-objects-panel');
    this.initDraggable('viz-properties-panel');
  }

  // 🔧 Criar ou mostrar painel existente
  createOrShowPanel(panelId, config) {
    let panel = document.getElementById(panelId);
    
    if (!panel) {
      panel = document.createElement('div');
      panel.id = panelId;
      panel.className = 'floating-panel';
      panel.style.cssText = `
        position: absolute;
        top: ${config.defaultY}px;
        left: ${config.defaultX}px;
        width: ${config.defaultWidth};
        height: ${config.defaultHeight};
        z-index: 100;
        background: rgba(15, 23, 42, 0.95);
        backdrop-filter: blur(8px);
        border: none;
        border-radius: 4px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      `;
      
      panel.innerHTML = `
        <div class="panel-header" style="
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          padding: 8px 12px;
          border-bottom: 1px solid #334155;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: move;
          user-select: none;
        ">
          <span style="color: #cbd5e1; font-size: 12px; font-weight: 600;">${config.title}</span>
          <div class="panel-controls" style="display: flex; gap: 4px;">
            <button class="panel-close-btn" title="Fechar" style="
              background: transparent;
              border: none;
              color: #94a3b8;
              cursor: pointer;
              width: 24px;
              height: 24px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 3px;
              transition: all 0.2s;
            ">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div id="${config.contentId}" class="panel-content custom-scrollbar" style="
          flex: 1;
          overflow-y: auto;
          padding: 10px;
          background: #0f172a;
        "></div>
      `;
      
      this.container.appendChild(panel);
      
      // Adicionar evento de fechar
      const closeBtn = panel.querySelector('.panel-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          panel.style.display = 'none';
          if (typeof showToast === 'function') {
            showToast('💡 Painel fechado. Use "Reset Painéis" para reabrir.');
          }
        });
        
        // Hover effect
        closeBtn.addEventListener('mouseenter', () => {
          closeBtn.style.background = 'rgba(239, 68, 68, 0.2)';
          closeBtn.style.color = '#ef4444';
        });
        closeBtn.addEventListener('mouseleave', () => {
          closeBtn.style.background = 'transparent';
          closeBtn.style.color = '#94a3b8';
        });
      }
    } else {
      // Se já existe, apenas mostrar
      panel.style.display = 'flex';
      panel.style.left = `${config.defaultX}px`;
      panel.style.top = `${config.defaultY}px`;
      panel.style.width = config.defaultWidth;
      panel.style.height = config.defaultHeight;
    }
    
    // Adicionar funcionalidade de redimensionamento
    this.initResizable(panel);
  }

  // 🔧 Aplicar estilos com cores corretas
  applyDockingPanelStyles() {
    const customStyles = `
      .fds-content {
        padding: 10px !important;
        max-height: none !important;
        background: #0f172a !important;
        color: #cbd5e1 !important;
      }
      
      #fds-objects-content, #fds-properties-content {
        font-size: 12px;
        color: #cbd5e1;
        background: #0f172a;
      }
      
      .obj-item {
        display: flex;
        align-items: center;
        padding: 6px 10px;
        font-size: 12px;
        color: #cbd5e1;
        cursor: pointer;
        border-bottom: 1px solid rgba(51, 65, 85, 0.3);
        transition: background 0.2s;
      }
      
      .obj-item:hover {
        background: rgba(51, 65, 85, 0.5);
      }
      
      .obj-item.selected {
        background: #4f46e5;
        color: white;
      }
      
      .prop-group {
        margin-bottom: 12px;
        padding: 0 8px;
      }
      
      .prop-label {
        font-size: 10px;
        color: #64748b;
        margin-bottom: 4px;
        display: block;
        font-weight: bold;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      
      .prop-label.text-purple-400 {
        color: #c084fc !important;
      }
      
      .prop-label.text-blue-400 {
        color: #60a5fa !important;
      }
      
      .prop-label.text-yellow-400 {
        color: #fbbf24 !important;
      }
      
      .prop-row {
        display: flex;
        gap: 6px;
      }
      
      .prop-field {
        background: #020617;
        border: 1px solid #1e293b;
        border-radius: 4px;
        padding: 4px 8px;
        display: flex;
        align-items: center;
        flex: 1;
      }
      
      .prop-field span {
        font-size: 9px;
        color: #64748b;
        margin-right: 6px;
        font-weight: bold;
      }
      
      .prop-field input {
        background: transparent;
        border: none;
        color: #f1f5f9;
        font-size: 11px;
        width: 100%;
        outline: none;
        font-family: 'Courier New', monospace;
      }
      
      .mb-1 {
        margin-bottom: 4px;
      }
    `;
    
    const styleEl = document.createElement('style');
    styleEl.textContent = customStyles;
    document.head.appendChild(styleEl);
  }

  // 🔧 Reset de painéis que FUNCIONA
  resetPanelsPosition() {
    if (this.dockingEnabled && this.dockingSystem) {
      // Resetar janelas do docking system
      if (this.panelWindows.objects && this.panelWindows.objects.element) {
        const elem = this.panelWindows.objects.element;
        elem.style.left = `${window.innerWidth - 280}px`;
        elem.style.top = '20px';
        elem.style.width = '260px';
        elem.style.height = '400px';
        elem.classList.remove('fds-docked');
        this.panelWindows.objects.isDocked = false;
        elem.style.display = 'block'; // ✅ FORÇAR A VISIBILIDADE
      }
      
      if (this.panelWindows.properties && this.panelWindows.properties.element) {
        const elem = this.panelWindows.properties.element;
        elem.style.left = '20px';
        elem.style.top = '20px';
        elem.style.width = '260px';
        elem.style.height = '350px';
        elem.classList.remove('fds-docked');
        this.panelWindows.properties.isDocked = false;
        elem.style.display = 'block'; // ✅ FORÇAR A VISIBILIDADE
      }
    } else {
      // Resetar painéis flutuantes manuais
      this.resetFloatingPanels();
    }
    
    if (typeof showToast === 'function') {
      showToast('🔄 Painéis resetados para posição padrão');
    }
  }

  // 🔧 Resetar painéis flutuantes
  resetFloatingPanels() {
    const objPanel = document.getElementById('viz-objects-panel');
    const propPanel = document.getElementById('viz-properties-panel');
    
    if (objPanel) {
      objPanel.style.left = `${window.innerWidth - 280}px`;
      objPanel.style.top = '20px';
      objPanel.style.width = '260px';
      objPanel.style.height = '400px';
      objPanel.style.right = 'auto';
      objPanel.style.bottom = 'auto';
      objPanel.style.display = 'flex'; // ✅ FORÇAR A VISIBILIDADE
    }
    
    if (propPanel) {
      propPanel.style.left = '20px';
      propPanel.style.top = '20px';
      propPanel.style.width = '260px';
      propPanel.style.height = '350px';
      propPanel.style.right = 'auto';
      propPanel.style.bottom = 'auto';
      propPanel.style.display = 'flex'; // ✅ FORÇAR A VISIBILIDADE
    }
  }

  // 🔧 Sistema de arrastar para painéis flutuantes (funciona em desktop e mobile)
  initDraggable(panelId) {
    const panel = document.getElementById(panelId);
    const handle = panel?.querySelector('.panel-header');
    
    if (!panel || !handle) return;
    
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    
    // Funções para desktop
    const onMouseDown = (e) => {
      if (e.target.closest('.panel-close-btn')) return;
      
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = panel.offsetLeft;
      startTop = panel.offsetTop;
      
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      
      panel.style.cursor = 'grabbing';
      e.preventDefault();
    };
    
    const onMouseMove = (e) => {
      if (!isDragging) return;
      
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      
      let newLeft = startLeft + dx;
      let newTop = startTop + dy;
      
      // Limitar aos limites do container
      const containerRect = this.container.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      
      newLeft = Math.max(0, Math.min(newLeft, containerRect.width - panelRect.width));
      newTop = Math.max(0, Math.min(newTop, containerRect.height - panelRect.height));
      
      panel.style.left = `${newLeft}px`;
      panel.style.top = `${newTop}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    };
    
    const onMouseUp = () => {
      isDragging = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      panel.style.cursor = '';
    };
    
    // Funções para mobile/touch
    const onTouchStart = (e) => {
      if (e.target.closest('.panel-close-btn')) return;
      
      const touch = e.touches[0];
      isDragging = true;
      startX = touch.clientX;
      startY = touch.clientY;
      startLeft = panel.offsetLeft;
      startTop = panel.offsetTop;
      
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd);
      
      panel.style.cursor = 'grabbing';
      e.preventDefault();
    };
    
    const onTouchMove = (e) => {
      if (!isDragging) return;
      
      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      
      let newLeft = startLeft + dx;
      let newTop = startTop + dy;
      
      // Limitar aos limites do container
      const containerRect = this.container.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      
      newLeft = Math.max(0, Math.min(newLeft, containerRect.width - panelRect.width));
      newTop = Math.max(0, Math.min(newTop, containerRect.height - panelRect.height));
      
      panel.style.left = `${newLeft}px`;
      panel.style.top = `${newTop}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      
      e.preventDefault();
    };
    
    const onTouchEnd = () => {
      isDragging = false;
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      panel.style.cursor = '';
    };
    
    // Adicionar event listeners
    handle.addEventListener('mousedown', onMouseDown);
    handle.addEventListener('touchstart', onTouchStart, { passive: false });
    
    // Estilo do cursor
    handle.style.cursor = 'move';
  }

  // 🔧 Ativar/desativar sistema de docking
  setDockingEnabled(enabled) {
    if (this.dockingEnabled === enabled) return;
    
    this.dockingEnabled = enabled;
    
    // Destruir sistema atual
    if (this.dockingSystem) {
      this.dockingSystem.destroyAll();
      this.dockingSystem = null;
      this.panelWindows = { objects: null, properties: null };
    }
    
    // Esconder qualquer painel flutuante existente
    const objPanel = document.getElementById('viz-objects-panel');
    const propPanel = document.getElementById('viz-properties-panel');
    if (objPanel) objPanel.style.display = 'none';
    if (propPanel) propPanel.style.display = 'none';
    
    // Inicializar novo sistema
    this.initPanelSystem();
    
    // Atualizar UI
    this.updateObjectsList();
    this.updatePropertiesPanel();
  }

  // 🔧 Atualizar painel de propriedades
  updatePropertiesPanel() {
    let contentId, panel;
    
    if (this.dockingEnabled && this.dockingSystem) {
      contentId = 'fds-properties-content';
      panel = document.getElementById(contentId);
    } else {
      contentId = 'viz-properties-content';
      panel = document.getElementById(contentId);
    }
    
    if (!panel || !this.selectedObject) {
      if (panel) {
        panel.innerHTML = '<div class="text-slate-500 text-[11px] text-center py-4">Selecione um objeto para editar</div>';
      }
      return;
    }

    const obj = this.selectedObject;
    
    panel.innerHTML = `
      <div class="prop-group">
        <span class="prop-label text-purple-400">TRANSFORM</span>
        <div class="prop-row">
          <div class="prop-field"><span>X</span><input type="number" value="${Math.round(obj.x)}" disabled></div>
          <div class="prop-field"><span>Y</span><input type="number" value="${Math.round(obj.y)}" disabled></div>
        </div>
      </div>
      <div class="prop-group">
        <span class="prop-label text-blue-400">APPEARANCE</span>
        <div class="prop-field mb-1"><span>A</span><input type="text" value="${obj.alpha.toFixed(2)}" disabled></div>
        <div class="prop-row">
          <div class="prop-field"><span>HEX</span><input type="text" value="${obj.color}" disabled></div>
        </div>
      </div>
      <div class="prop-group">
        <span class="prop-label text-yellow-400">META</span>
        <div class="text-[10px] text-slate-400">
          <i class="fas fa-layer-group mr-1"></i> Z-Index: ${obj.zIndex || 0}<br>
          <i class="fas fa-tag mr-1"></i> Tag: ${obj.tag}
        </div>
      </div>
      <div class="mt-4 text-[9px] text-slate-600 text-center italic border-t border-slate-800 pt-2">
        Arraste o objeto no canvas para mover
      </div>
    `;
  }
  
  // 🔧 Atualizar lista de objetos
  updateObjectsList() {
    let contentId, listEl;
    
    if (this.dockingEnabled && this.dockingSystem) {
      contentId = 'fds-objects-content';
      listEl = document.getElementById(contentId);
    } else {
      contentId = 'viz-objects-content';
      listEl = document.getElementById(contentId);
    }
    
    if (!listEl) return;
    
    const sorted = Array.from(this.objects.entries()).sort((a, b) => (b[1].zIndex || 0) - (a[1].zIndex || 0));
    
    listEl.innerHTML = sorted.length === 0 ? '<div class="text-slate-600 text-[10px] text-center py-8 italic">Cena vazia</div>' : '';

    sorted.forEach(([tag, obj]) => {
      const isSelected = this.selectedObject === obj;
      const icon = obj.type === 'text' ? 'font' : (obj.isGraphic ? 'square' : 'image');
      
      const div = document.createElement('div');
      div.className = `obj-item ${isSelected ? 'selected' : ''}`;
      div.onclick = () => this.focusObject(tag);
      div.innerHTML = `
        <i class="fas fa-${icon} mr-2 opacity-50 w-4 text-center"></i>
        <span class="truncate flex-1">${tag}</span>
        <i class="fas fa-${obj.visible ? 'eye' : 'eye-slash'} opacity-30 text-[10px]"></i>
      `;
      listEl.appendChild(div);
    });
  }

  resize() {
    if (!this.container) return;
    this.canvas.width = this.container.clientWidth;
    this.canvas.height = this.container.clientHeight;
    this.render();
  }

  setupInput() {
    // Zoom com a roda do mouse
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      const newScale = Math.min(Math.max(0.1, this.scale + delta), 5.0);
      
      this.scale = newScale;
      this.render();
    }, { passive: false });

    // Mouse Down - Tentar selecionar objeto primeiro
    this.canvas.addEventListener('mousedown', (e) => {
      const worldPos = this.screenToWorld(e.clientX, e.clientY);
      const clickedObj = this.getObjectAt(worldPos.x, worldPos.y);
      
      if (clickedObj) {
        this.selectedObject = clickedObj;
        this.isDraggingObject = true;
        this.dragOffsetX = worldPos.x - clickedObj.x;
        this.dragOffsetY = worldPos.y - clickedObj.y;
        this.canvas.style.cursor = 'move';
        this.updatePropertiesPanel();
      } else {
        this.isDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.canvas.style.cursor = 'grabbing';
      }
    });

    window.addEventListener('mouseup', () => {
      if (this.isDraggingObject && this.selectedObject) {
        this.onObjectMoved(this.selectedObject);
      }
      
      this.isDragging = false;
      this.isDraggingObject = false;
      this.canvas.style.cursor = 'grab';
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDraggingObject && this.selectedObject) {
        const worldPos = this.screenToWorld(e.clientX, e.clientY);
        this.selectedObject.x = Math.round(worldPos.x - this.dragOffsetX);
        this.selectedObject.y = Math.round(worldPos.y - this.dragOffsetY);
        this.updatePropertiesPanel();
        this.render();
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.offsetX += dx;
        this.offsetY += dy;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.render();
      }
      this.updateCoordsDisplay(e.clientX, e.clientY);
    });

    new ResizeObserver(() => this.resize()).observe(this.container);
  }

  setupTouch() {
    let lastDistance = 0;
    let isTwoFingerGesture = false;
    
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      
      if (e.touches.length === 2) {
        isTwoFingerGesture = true;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastDistance = Math.sqrt(dx * dx + dy * dy);
      } else if (e.touches.length === 1) {
        isTwoFingerGesture = false;
        const touch = e.touches[0];
        
        const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
        const clickedObj = this.getObjectAt(worldPos.x, worldPos.y);
        
        if (clickedObj) {
          this.selectedObject = clickedObj;
          this.isDraggingObject = true;
          this.dragOffsetX = worldPos.x - clickedObj.x;
          this.dragOffsetY = worldPos.y - clickedObj.y;
          this.updatePropertiesPanel();
        } else {
          this.isDragging = true;
          this.lastTouchX = touch.clientX;
          this.lastTouchY = touch.clientY;
        }
      }
    }, { passive: false });
  
    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      
      if (e.touches.length === 2 && isTwoFingerGesture) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const delta = (distance - lastDistance) * 0.01;
        this.scale = Math.min(Math.max(0.1, this.scale + delta), 5.0);
        
        lastDistance = distance;
        this.render();
      } else if (e.touches.length === 1 && !isTwoFingerGesture) {
        const touch = e.touches[0];
        
        if (this.isDraggingObject && this.selectedObject) {
          const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
          this.selectedObject.x = Math.round(worldPos.x - this.dragOffsetX);
          this.selectedObject.y = Math.round(worldPos.y - this.dragOffsetY);
          this.updatePropertiesPanel();
        } else if (this.isDragging) {
          const dx = touch.clientX - this.lastTouchX;
          const dy = touch.clientY - this.lastTouchY;
          this.offsetX += dx;
          this.offsetY += dy;
          this.lastTouchX = touch.clientX;
          this.lastTouchY = touch.clientY;
        }
    
        this.render();
        this.updateCoordsDisplay(touch.clientX, touch.clientY);
      }
    }, { passive: false });
  
    this.canvas.addEventListener('touchend', (e) => {
      if (this.isDraggingObject && this.selectedObject) {
        this.onObjectMoved(this.selectedObject);
      }
      
      if (e.touches.length === 0) {
        this.isDragging = false;
        this.isDraggingObject = false;
        isTwoFingerGesture = false;
        lastDistance = 0;
      }
    }, { passive: true });
  }

  updateCoordsDisplay(mouseX, mouseY) {
    const rect = this.canvas.getBoundingClientRect();
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const rawX = mouseX - rect.left;
    const rawY = mouseY - rect.top;
    
    const worldX = Math.round((rawX - centerX - this.offsetX) / this.scale + (this.virtualWidth / 2));
    const worldY = Math.round((rawY - centerY - this.offsetY) / this.scale + (this.virtualHeight / 2));

    const coordEl = document.getElementById('viz-coords');
    if (coordEl) {
      coordEl.textContent = `X: ${worldX} | Y: ${worldY}`;
    }
  }

  zoomIn() {
    this.scale = Math.min(this.scale + 0.1, 5.0);
    this.render();
  }

  zoomOut() {
    this.scale = Math.max(this.scale - 0.1, 0.1);
    this.render();
  }

  resetCamera() {
    this.scale = 0.6;
    this.offsetX = 0;
    this.offsetY = 0;
    this.render();
  }

  toggleGrid() {
    this.showGrid = !this.showGrid;
    this.render();
  }

  focusObject(tag) {
    const obj = this.objects.get(tag);
    if (!obj) return;
    
    const targetX = obj.x + obj.width / 2;
    const targetY = obj.y + obj.height / 2;
    
    this.offsetX = -((targetX - this.virtualWidth / 2) * this.scale);
    this.offsetY = -((targetY - this.virtualHeight / 2) * this.scale);
    
    this.selectedObject = obj;
    this.updatePropertiesPanel();
    this.updateObjectsList();
    this.render();
  }
  
  deselectObject() {
    this.selectedObject = null;
    this.updatePropertiesPanel();
    this.updateObjectsList();
    this.render();
  }
  
  screenToWorld(screenX, screenY) {
    const rect = this.canvas.getBoundingClientRect();
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    
    const rawX = screenX - rect.left;
    const rawY = screenY - rect.top;
    
    const worldX = (rawX - centerX - this.offsetX) / this.scale + (this.virtualWidth / 2);
    const worldY = (rawY - centerY - this.offsetY) / this.scale + (this.virtualHeight / 2);
    
    return { x: worldX, y: worldY };
  }
  
  getObjectAt(worldX, worldY) {
    const objArray = Array.from(this.objects.values())
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));
    
    for (const obj of objArray) {
      if (!obj.visible) continue;
      
      let hitbox;
      
      if (obj.type === 'text') {
        const minWidth = 100;
        const minHeight = obj.size || 20;
        const textWidth = obj.width > 0 ? obj.width : minWidth;
        
        hitbox = {
          x: obj.x,
          y: obj.y,
          width: textWidth,
          height: minHeight + 10 
        };
      } else {
        hitbox = {
          x: obj.x,
          y: obj.y,
          width: obj.width || 150,
          height: obj.height || 150
        };
      }
      
      if (worldX >= hitbox.x && worldX <= hitbox.x + hitbox.width &&
          worldY >= hitbox.y && worldY <= hitbox.y + hitbox.height) {
        return obj;
      }
    }
    
    return null;
  }
  
  onObjectMoved(obj) {
    if (this.onObjectMovedCallback) {
      this.onObjectMovedCallback(obj.tag, obj.x, obj.y);
    }
  }

  updateFromCode(luaCode) {
    this.objects.clear();

    const cleanStr = (str) => str ? str.replace(/['"]/g, '').trim() : '';
    
    const parseVal = (val) => {
      if (!val) return 0;
      const clean = val.trim();
      const num = parseFloat(clean);
      if (!isNaN(num)) return num;
      if (clean.includes('screenCenter')) return 0; 
      if (clean.includes('screenWidth')) return 1280;
      if (clean.includes('screenHeight')) return 720;
      return 0;
    };

    // 1. makeLuaSprite
    const regexSprite = /makeLuaSprite\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    let match;
    while ((match = regexSprite.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      this.objects.set(tag, {
        type: 'sprite',
        tag: tag,
        image: cleanStr(match[2]),
        x: parseVal(match[3]),
        y: parseVal(match[4]),
        width: 150, 
        height: 150,
        color: '#FF0055',
        alpha: 1,
        visible: false,
        isGraphic: false,
        zIndex: 0
      });
    }

    // 1.5 Sprites Animados
    const regexAnim = /makeAnimatedLuaSprite\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    while ((match = regexAnim.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      this.objects.set(tag, {
        type: 'sprite',
        tag: tag,
        image: cleanStr(match[2]),
        x: parseVal(match[3]),
        y: parseVal(match[4]),
        width: 150,
        height: 150,
        color: '#AA00FF',
        alpha: 1,
        visible: false,
        isGraphic: false,
        zIndex: 0
      });
    }

    // 2. makeGraphic
    const regexGraphic = /makeGraphic\s*\(\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    
    while ((match = regexGraphic.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      let obj = this.objects.get(tag);
      
      if (!obj) {
        obj = { 
          type: 'sprite', 
          tag: tag, 
          x: 0, y: 0, 
          alpha: 1, 
          visible: false,
          zIndex: 0
        };
        this.objects.set(tag, obj);
      }

      obj.width = parseVal(match[2]);
      obj.height = parseVal(match[3]);
      obj.isGraphic = true;
      
      let colorRaw = match[4].trim();
      let colorClean = colorRaw.replace(/['"]/g, '');
      
      if (colorClean.startsWith('0x')) {
        colorClean = colorClean.substring(2);
      }
      if (!colorClean.startsWith('#')) {
        colorClean = '#' + colorClean;
      }
      
      if (!/^#[0-9A-Fa-f]{6}$/.test(colorClean) && !/^#[0-9A-Fa-f]{3}$/.test(colorClean)) {
        if (!CSS.supports('color', colorClean)) {
          colorClean = '#FFFFFF';
        }
      }

      obj.color = colorClean;
    }

    // 3. makeLuaText
    const regexText = /makeLuaText\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    while ((match = regexText.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      this.objects.set(tag, {
        type: 'text',
        tag: tag,
        content: cleanStr(match[2]),
        width: parseVal(match[3]),
        x: parseVal(match[4]),
        y: parseVal(match[5]),
        size: 20,
        color: '#FFFFFF',
        visible: false,
        zIndex: 0
      });
    }

    let spriteOrderCounter = 0;
    let textOrderCounter = 0;
    
    // 4. addLuaSprite / addLuaText
    const regexAdd = /(addLuaSprite|addLuaText)\s*\(\s*(['"].*?['"])\s*(?:,\s*(true|false))?\s*\)/gi;
    while ((match = regexAdd.exec(luaCode)) !== null) {
      const func = match[1];
      const tag = cleanStr(match[2]);
      const foreground = match[3]?.toLowerCase() === 'true';
      const obj = this.objects.get(tag);
      
      if (obj) {
        obj.visible = true;
        
        if (func === 'addLuaSprite') {
          spriteOrderCounter++;
          const baseZ = foreground ? 100 : 0;
          obj.zIndex = baseZ + (spriteOrderCounter / 1000);
          
        } else if (func === 'addLuaText') {
          textOrderCounter++;
          obj.zIndex = 200 + (textOrderCounter / 1000);
        }
      }
    }

    // 5. setProperty
    const regexSet = /setProperty\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^)]+)\s*\)/g;
    while ((match = regexSet.exec(luaCode)) !== null) {
      const tagWithProp = cleanStr(match[1]);
      const prop = cleanStr(match[2]);
      const val = parseVal(match[3]);
      
      const tag = tagWithProp.split('.')[0];
      const obj = this.objects.get(tag);
      
      if (obj) {
        if (prop === 'x') obj.x = val;
        if (prop === 'y') obj.y = val;
        if (prop === 'alpha') obj.alpha = val;
        if (prop === 'scale.x') obj.width = (obj.isGraphic ? obj.width : 150) * val;
        if (prop === 'scale.y') obj.height = (obj.isGraphic ? obj.height : 150) * val;
      }
    }

    // 6. screenCenter
    const regexCenter = /screenCenter\s*\(\s*(['"].*?['"])\s*(?:,\s*(['"].*?['"]))?\s*\)/g;
    while ((match = regexCenter.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      const axis = match[2] ? cleanStr(match[2]) : 'xy';
      const obj = this.objects.get(tag);
      
      if (obj) {
        if (axis === 'x' || axis === 'xy') obj.x = (this.virtualWidth - obj.width) / 2;
        if (axis === 'y' || axis === 'xy') obj.y = (this.virtualHeight - obj.height) / 2;
      }
    }

    this.updateObjectsList();
    this.updatePropertiesPanel();
    this.render();
  }

  render() {
    this.ctx.fillStyle = '#1e1e2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    this.ctx.save();
    this.ctx.translate(cx + this.offsetX, cy + this.offsetY);
    this.ctx.scale(this.scale, this.scale);
    this.ctx.translate(-this.virtualWidth / 2, -this.virtualHeight / 2);

    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.virtualWidth, this.virtualHeight);
    
    if (this.showGrid) {
      this.drawGrid(50, '#333333');
      
      this.ctx.beginPath();
      this.ctx.strokeStyle = '#00FF00';
      this.ctx.moveTo(this.virtualWidth/2, 0);
      this.ctx.lineTo(this.virtualWidth/2, this.virtualHeight);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.strokeStyle = '#FF0000';
      this.ctx.moveTo(0, this.virtualHeight/2);
      this.ctx.lineTo(this.virtualWidth, this.virtualHeight/2);
      this.ctx.stroke();
    }

    const sortedObjects = Array.from(this.objects.values())
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

    sortedObjects.forEach(obj => {
      if (!obj.visible && this.selectedObject !== obj) return;

      this.ctx.save();
      this.ctx.globalAlpha = obj.alpha;

      if (obj.type === 'sprite') {
        this.ctx.fillStyle = obj.color;
        this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        
        if (this.selectedObject === obj) {
          this.ctx.strokeStyle = '#00FFFF';
          this.ctx.lineWidth = 4;
        } else {
          this.ctx.strokeStyle = obj.isGraphic ? 'rgba(255,255,255,0.3)' : '#FFFFFF';
          this.ctx.lineWidth = 1;
        }
        this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);

        if (!obj.isGraphic || obj.width > 60) {
          this.ctx.fillStyle = '#FFFFFF';
          this.ctx.font = 'bold 14px monospace';
          this.ctx.shadowColor = "black";
          this.ctx.shadowBlur = 4;
          this.ctx.fillText(obj.tag, obj.x + 5, obj.y + 15);
          this.ctx.shadowBlur = 0;
        }
        
      } else if (obj.type === 'text') {
        this.ctx.font = `${obj.size || 20}px Arial`;
        this.ctx.fillStyle = obj.color;
        this.ctx.fillText(obj.content, obj.x, obj.y + (obj.size || 20));
        
        if (this.selectedObject === obj) {
          this.ctx.strokeStyle = '#00FFFF';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.size + 10);
        }
      }

      this.ctx.restore();
    });

    this.ctx.strokeStyle = '#444444';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(0, 0, this.virtualWidth, this.virtualHeight);

    this.ctx.restore();
  }

  drawGrid(gap, color) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    for (let x = 0; x <= this.virtualWidth; x += gap) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.virtualHeight);
    }
    for (let y = 0; y <= this.virtualHeight; y += gap) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.virtualWidth, y);
    }
    this.ctx.stroke();
  }
  
// 🔧 Sistema de redimensionamento para painéis flutuantes
  initResizable(panel) {
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'panel-resize-handle';
    resizeHandle.style.cssText = `
      position: absolute;
      bottom: 0;
      right: 0;
      width: 15px;
      height: 15px;
      cursor: se-resize;
      background: linear-gradient(135deg, transparent 50%, #334155 50%);
      z-index: 1000;
      opacity: 0.5;
      transition: opacity 0.2s;
    `;
    
    panel.appendChild(resizeHandle);
    
    let isResizing = false;
    let startX, startY, startWidth, startHeight;
    
    const onMouseDown = (e) => {
      isResizing = true;
      startX = e.clientX;
      startY = e.clientY;
      startWidth = parseInt(document.defaultView.getComputedStyle(panel).width, 10);
      startHeight = parseInt(document.defaultView.getComputedStyle(panel).height, 10);
      
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      
      e.preventDefault();
    };
    
    const onMouseMove = (e) => {
      if (!isResizing) return;
      
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      
      const newWidth = Math.max(200, startWidth + dx); // Largura mínima
      const newHeight = Math.max(150, startHeight + dy); // Altura mínima
      
      panel.style.width = `${newWidth}px`;
      panel.style.height = `${newHeight}px`;
    };
    
    const onMouseUp = () => {
      isResizing = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    // Para mobile
    const onTouchStart = (e) => {
      const touch = e.touches[0];
      isResizing = true;
      startX = touch.clientX;
      startY = touch.clientY;
      startWidth = parseInt(document.defaultView.getComputedStyle(panel).width, 10);
      startHeight = parseInt(document.defaultView.getComputedStyle(panel).height, 10);
      
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd);
      
      e.preventDefault();
    };
    
    const onTouchMove = (e) => {
      if (!isResizing) return;
      
      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      
      const newWidth = Math.max(200, startWidth + dx);
      const newHeight = Math.max(150, startHeight + dy);
      
      panel.style.width = `${newWidth}px`;
      panel.style.height = `${newHeight}px`;
      
      e.preventDefault();
    };
    
    const onTouchEnd = () => {
      isResizing = false;
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };
    
    // Adicionar event listeners
    resizeHandle.addEventListener('mousedown', onMouseDown);
    resizeHandle.addEventListener('touchstart', onTouchStart, { passive: false });
    
    // Efeitos de hover
    resizeHandle.addEventListener('mouseenter', () => {
      resizeHandle.style.opacity = '1';
    });
    resizeHandle.addEventListener('mouseleave', () => {
      if (!isResizing) resizeHandle.style.opacity = '0.5';
    });
  }
}