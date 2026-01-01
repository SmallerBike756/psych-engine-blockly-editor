// visualizer-fabric.js - VERSÃO COM FABRIC.JS
export class PsychVisualizerFabric {
  constructor(canvasId, containerId, dockingEnabled = true) {
    this.canvasId = canvasId;
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    
    // Verificar se Fabric.js está carregado
    if (typeof fabric === 'undefined') {
      console.error('Fabric.js não está carregado!');
      return;
    }
    
    // Criar canvas Fabric
    this.fabricCanvas = new fabric.Canvas(canvasId, {
      backgroundColor: '#000000',
      selection: true,
      preserveObjectStacking: true
    });
    
    // Configurações da Tela Virtual (FNF Padrão)
    this.virtualWidth = 1280;
    this.virtualHeight = 720;
    
    // Estado dos Objetos
    this.objects = new Map();
    this.showGrid = true;
    this.showLabels = true;
    
    // ✅ NOVO: Forçar grid inicial
    setTimeout(() => {
      this.drawGrid();
      this.fabricCanvas.renderAll();
    }, 100);
    
    // Seleção
    this.selectedObject = null;
    
    // Sistema de Painéis
    this.dockingEnabled = dockingEnabled;
    this.dockingSystem = null;
    this.panelWindows = {
      objects: null,
      properties: null
    };
    
    // Callback
    this.onObjectMovedCallback = null;
    
    // Inicializar
    this.init();
  }

  init() {
    this.setupCanvas();
    this.drawBackground();
    this.drawGrid();
    this.setupEvents();
    this.initPanelSystem();
    this.resize();
    
    window.addEventListener('resize', () => this.resize());
  }

  setupCanvas() {
    // ✅ ZOOM COM SCROLL (muito mais simples!)
    this.fabricCanvas.on('mouse:wheel', (opt) => {
      const delta = opt.e.deltaY;
      let zoom = this.fabricCanvas.getZoom();
      zoom *= 0.999 ** delta;
      
      if (zoom > 5) zoom = 5;
      if (zoom < 0.1) zoom = 0.1;
      
      this.fabricCanvas.zoomToPoint(
        { x: opt.e.offsetX, y: opt.e.offsetY },
        zoom
      );
      
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });

  // ✅ CORREÇÃO: Pan com RIGHT CLICK + DRAG (mais intuitivo)
  this.fabricCanvas.on('mouse:down', (opt) => {
    const evt = opt.e;
    // Botão direito (2) ou botão do meio (1) para pan
    if (!opt.target && (evt.button === 2 || evt.button === 1 || evt.altKey)) {
      this.fabricCanvas.isDragging = true;
      this.fabricCanvas.selection = false;
      this.fabricCanvas.lastPosX = evt.clientX;
      this.fabricCanvas.lastPosY = evt.clientY;
      this.fabricCanvas.defaultCursor = 'grabbing';
      evt.preventDefault();
    }
  });

  this.fabricCanvas.on('mouse:move', (opt) => {
    if (this.fabricCanvas.isDragging) {
      const evt = opt.e;
      const vpt = this.fabricCanvas.viewportTransform;
      vpt[4] += evt.clientX - this.fabricCanvas.lastPosX;
      vpt[5] += evt.clientY - this.fabricCanvas.lastPosY;
      this.fabricCanvas.requestRenderAll();
      this.fabricCanvas.lastPosX = evt.clientX;
      this.fabricCanvas.lastPosY = evt.clientY;
      evt.preventDefault();
    }
  });

  this.fabricCanvas.on('mouse:up', (opt) => {
    if (this.fabricCanvas.isDragging) {
      this.fabricCanvas.setViewportTransform(this.fabricCanvas.viewportTransform);
      this.fabricCanvas.isDragging = false;
      this.fabricCanvas.selection = true;
      this.fabricCanvas.defaultCursor = 'default';
      if (opt.e.button === 2) {
        opt.e.preventDefault(); // Previne menu de contexto
      }
    }
  });

  // ✅ NOVO: Prevenir menu de contexto no canvas
  this.fabricCanvas.upperCanvasEl.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    return false;
  });

    // ✅ PAN COM TOUCH (2 dedos)
    let lastTouchDistance = 0;
    let isPanning = false;

    this.fabricCanvas.on('touch:gesture', (opt) => {
      if (opt.e.touches && opt.e.touches.length === 2) {
        isPanning = true;
        const point1 = { x: opt.e.touches[0].clientX, y: opt.e.touches[0].clientY };
        const point2 = { x: opt.e.touches[1].clientX, y: opt.e.touches[1].clientY };
        
        const distance = Math.sqrt(
          Math.pow(point2.x - point1.x, 2) + 
          Math.pow(point2.y - point1.y, 2)
        );

        if (lastTouchDistance > 0) {
          const delta = distance - lastTouchDistance;
          let zoom = this.fabricCanvas.getZoom();
          zoom *= 1 + delta * 0.001;
          
          if (zoom > 5) zoom = 5;
          if (zoom < 0.1) zoom = 0.1;
          
          this.fabricCanvas.setZoom(zoom);
        }
        
        lastTouchDistance = distance;
      }
    });

    this.fabricCanvas.on('touch:drag', () => {
      lastTouchDistance = 0;
      isPanning = false;
    });
  }

  setupEvents() {
    // ✅ SELEÇÃO AUTOMÁTICA
    this.fabricCanvas.on('selection:created', (e) => {
      const obj = e.selected[0];
      if (obj && obj.psychTag) {
        this.selectedObject = this.objects.get(obj.psychTag);
        this.updatePropertiesPanel();
        this.updateObjectsList();
      }
    });

    this.fabricCanvas.on('selection:updated', (e) => {
      const obj = e.selected[0];
      if (obj && obj.psychTag) {
        this.selectedObject = this.objects.get(obj.psychTag);
        this.updatePropertiesPanel();
        this.updateObjectsList();
      }
    });

    this.fabricCanvas.on('selection:cleared', () => {
      this.selectedObject = null;
      this.updatePropertiesPanel();
      this.updateObjectsList();
    });

    // ✅ CALLBACK QUANDO OBJETO É MOVIDO
    this.fabricCanvas.on('object:modified', (e) => {
      const obj = e.target;
      if (obj && obj.psychTag && this.onObjectMovedCallback) {
        const mapObj = this.objects.get(obj.psychTag);
        if (mapObj) {
          mapObj.x = Math.round(obj.left);
          mapObj.y = Math.round(obj.top);
          
          // Atualizar label se existir
          if (mapObj.fabricLabel) {
            mapObj.fabricLabel.set({
              left: obj.left + 5,
              top: obj.top + 10
            });
          }
          
          this.onObjectMovedCallback(
            obj.psychTag,
            Math.round(obj.left),
            Math.round(obj.top)
          );
          this.updatePropertiesPanel();
        }
      }
    });
  }

  drawBackground() {
    // Remover fundo antigo
    this.fabricCanvas.getObjects().forEach(obj => {
      if (obj.isBackground) {
        this.fabricCanvas.remove(obj);
      }
    });

    const bg = new fabric.Rect({
      left: 0,
      top: 0,
      width: this.virtualWidth,
      height: this.virtualHeight,
      fill: '#000000',
      selectable: false,
      evented: false,
      isBackground: true
    });
    
    this.fabricCanvas.add(bg);
    this.fabricCanvas.sendToBack(bg);
  }

  drawGrid() {
    // Remover grade antiga
    this.fabricCanvas.getObjects().forEach(obj => {
      if (obj.isGrid) {
        this.fabricCanvas.remove(obj);
      }
    });

    if (!this.showGrid) {
      this.fabricCanvas.renderAll();
      return;
    }

    const gridSize = 50;
    const lines = [];

    // Linhas verticais
    for (let x = 0; x <= this.virtualWidth; x += gridSize) {
      lines.push(new fabric.Line([x, 0, x, this.virtualHeight], {
        stroke: '#333333',
        strokeWidth: 1,
        selectable: false,
        evented: false,
        isGrid: true
      }));
    }

    // Linhas horizontais
    for (let y = 0; y <= this.virtualHeight; y += gridSize) {
      lines.push(new fabric.Line([0, y, this.virtualWidth, y], {
        stroke: '#333333',
        strokeWidth: 1,
        selectable: false,
        evented: false,
        isGrid: true
      }));
    }

    // Eixos centrais
    lines.push(new fabric.Line(
      [this.virtualWidth / 2, 0, this.virtualWidth / 2, this.virtualHeight],
      { stroke: '#00FF00', strokeWidth: 2, selectable: false, evented: false, isGrid: true }
    ));

    lines.push(new fabric.Line(
      [0, this.virtualHeight / 2, this.virtualWidth, this.virtualHeight / 2],
      { stroke: '#FF0000', strokeWidth: 2, selectable: false, evented: false, isGrid: true }
    ));

    // Adicionar ao canvas
    lines.forEach(line => {
      this.fabricCanvas.add(line);
      this.fabricCanvas.sendToBack(line);
    });

    this.fabricCanvas.renderAll();
  }

  // ✅ PARSING DO CÓDIGO LUA (compatível com seu visualizer original)
  updateFromCode(luaCode) {
  // Limpar objetos antigos COMPLETAMENTE
  this.fabricCanvas.getObjects().forEach(obj => {
    if (obj.psychTag && !obj.isBackground && !obj.isGrid) {
      this.fabricCanvas.remove(obj);
    }
  });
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
      const x = parseVal(match[3]);
      const y = parseVal(match[4]);
      
      // ✅ CRIAR COM FABRIC.JS
      const rect = new fabric.Rect({
        left: x,
        top: y,
        width: 150,
        height: 150,
        fill: '#FF0055',
        stroke: '#FFFFFF',
        strokeWidth: 1,
        psychTag: tag,
        hasControls: false, // Desabilita redimensionamento
        hasBorders: true,
        borderColor: '#00FFFF',
        cornerColor: '#00FFFF'
      });

      // Label
      const label = new fabric.Text(tag, {
        left: x + 5,
        top: y + 10,
        fontSize: 14,
        fill: '#FFFFFF',
        fontFamily: 'monospace',
        selectable: false,
        evented: false,
        psychTag: `${tag}_label`,
        shadow: 'black 0px 0px 4px'
      });

      this.fabricCanvas.add(rect);
      if (this.showLabels) {
        this.fabricCanvas.add(label);
      }

      this.objects.set(tag, {
        tag,
        type: 'sprite',
        fabricRect: rect,
        fabricLabel: label,
        x,
        y,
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
      const x = parseVal(match[3]);
      const y = parseVal(match[4]);
      
      const rect = new fabric.Rect({
        left: x,
        top: y,
        width: 150,
        height: 150,
        fill: '#AA00FF',
        stroke: '#FFFFFF',
        strokeWidth: 1,
        psychTag: tag,
        hasControls: false,
        hasBorders: true,
        borderColor: '#00FFFF'
      });

      const label = new fabric.Text(tag, {
        left: x + 5,
        top: y + 10,
        fontSize: 14,
        fill: '#FFFFFF',
        fontFamily: 'monospace',
        selectable: false,
        evented: false,
        shadow: 'black 0px 0px 4px'
      });

      this.fabricCanvas.add(rect);
      if (this.showLabels) {
        this.fabricCanvas.add(label);
      }

      this.objects.set(tag, {
        tag,
        type: 'sprite',
        fabricRect: rect,
        fabricLabel: label,
        x,
        y,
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
      
      if (obj) {
        const width = parseVal(match[2]);
        const height = parseVal(match[3]);
        
        let colorRaw = match[4].trim();
        let colorClean = colorRaw.replace(/['"]/g, '');
        
        if (colorClean.startsWith('0x')) {
          colorClean = colorClean.substring(2);
        }
        if (!colorClean.startsWith('#')) {
          colorClean = '#' + colorClean;
        }
        
        if (!/^#[0-9A-Fa-f]{6}$/.test(colorClean)) {
          colorClean = '#FFFFFF';
        }

        obj.width = width;
        obj.height = height;
        obj.color = colorClean;
        obj.isGraphic = true;
        
        obj.fabricRect.set({
          width: width,
          height: height,
          fill: colorClean
        });
      }
    }

    // 3. makeLuaText
    const regexText = /makeLuaText\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    while ((match = regexText.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      const content = cleanStr(match[2]);
      const width = parseVal(match[3]);
      const x = parseVal(match[4]);
      const y = parseVal(match[5]);
      
      const text = new fabric.Text(content, {
        left: x,
        top: y,
        fontSize: 20,
        fill: '#FFFFFF',
        fontFamily: 'Arial',
        psychTag: tag,
        hasControls: false,
        hasBorders: true,
        borderColor: '#00FFFF'
      });

      this.fabricCanvas.add(text);

      this.objects.set(tag, {
        tag,
        type: 'text',
        fabricRect: text,
        content,
        x,
        y,
        width,
        size: 20,
        color: '#FFFFFF',
        visible: false,
        zIndex: 0
      });
    }

    // 4. addLuaSprite / addLuaText
    const regexAdd = /(addLuaSprite|addLuaText)\s*\(\s*(['"].*?['"])\s*(?:,\s*(true|false))?\s*\)/gi;
    while ((match = regexAdd.exec(luaCode)) !== null) {
      const tag = cleanStr(match[2]);
      const obj = this.objects.get(tag);
      
      if (obj) {
        obj.visible = true;
        obj.fabricRect.set({ opacity: 1 });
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
      
      if (obj && obj.fabricRect) {
        if (prop === 'x') {
          obj.x = val;
          obj.fabricRect.set({ left: val });
          if (obj.fabricLabel) {
            obj.fabricLabel.set({ left: val + 5 });
          }
        }
        if (prop === 'y') {
          obj.y = val;
          obj.fabricRect.set({ top: val });
          if (obj.fabricLabel) {
            obj.fabricLabel.set({ top: val + 10 });
          }
        }
        if (prop === 'alpha') {
          obj.alpha = val;
          obj.fabricRect.set({ opacity: val });
        }
        if (prop === 'scale.x') {
          const newWidth = (obj.isGraphic ? obj.width : 150) * val;
          obj.fabricRect.set({ scaleX: val });
        }
        if (prop === 'scale.y') {
          const newHeight = (obj.isGraphic ? obj.height : 150) * val;
          obj.fabricRect.set({ scaleY: val });
        }
      }
    }

    // 6. screenCenter
    const regexCenter = /screenCenter\s*\(\s*(['"].*?['"])\s*(?:,\s*(['"].*?['"]))?\s*\)/g;
    while ((match = regexCenter.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      const axis = match[2] ? cleanStr(match[2]) : 'xy';
      const obj = this.objects.get(tag);
      
      if (obj && obj.fabricRect) {
        if (axis === 'x' || axis === 'xy') {
          const newX = (this.virtualWidth - obj.width) / 2;
          obj.x = newX;
          obj.fabricRect.set({ left: newX });
          if (obj.fabricLabel) {
            obj.fabricLabel.set({ left: newX + 5 });
          }
        }
        if (axis === 'y' || axis === 'xy') {
          const newY = (this.virtualHeight - obj.height) / 2;
          obj.y = newY;
          obj.fabricRect.set({ top: newY });
          if (obj.fabricLabel) {
            obj.fabricLabel.set({ top: newY + 10 });
          }
        }
      }
    }

    this.fabricCanvas.renderAll();
    this.updateObjectsList();
    this.updatePropertiesPanel();
  }

  // ✅ MÉTODOS SIMPLIFICADOS
  zoomIn() {
    let zoom = this.fabricCanvas.getZoom();
    zoom *= 1.1;
    if (zoom > 5) zoom = 5;
    this.fabricCanvas.setZoom(zoom);
    this.fabricCanvas.renderAll();
  }

  zoomOut() {
    let zoom = this.fabricCanvas.getZoom();
    zoom *= 0.9;
    if (zoom < 0.1) zoom = 0.1;
    this.fabricCanvas.setZoom(zoom);
    this.fabricCanvas.renderAll();
  }

  resetCamera() {
    this.fabricCanvas.setZoom(0.6);
    this.fabricCanvas.viewportTransform = [0.6, 0, 0, 0.6, 0, 0];
    this.fabricCanvas.renderAll();
  }

  toggleGrid() {
    this.showGrid = !this.showGrid;
    this.drawGrid();
  }

  resize() {
    if (!this.container) return;
    this.fabricCanvas.setWidth(this.container.clientWidth);
    this.fabricCanvas.setHeight(this.container.clientHeight);
    this.fabricCanvas.renderAll();
  }

  focusObject(tag) {
    const obj = this.objects.get(tag);
    if (!obj || !obj.fabricRect) return;
    
    this.fabricCanvas.setActiveObject(obj.fabricRect);
    this.fabricCanvas.renderAll();
    
    this.selectedObject = obj;
    this.updatePropertiesPanel();
    this.updateObjectsList();
  }

  // ✅ SISTEMA DE PAINÉIS (compatível com o original)
  initPanelSystem() {
    const objPanel = document.getElementById('viz-objects-panel');
    const propPanel = document.getElementById('viz-properties-panel');
    
    if (objPanel) objPanel.style.display = 'none';
    if (propPanel) propPanel.style.display = 'none';
    
    if (this.dockingEnabled && typeof FloatingDockingSystem !== 'undefined') {
      this.setupDockingPanels();
    } else {
      this.setupFloatingPanels();
    }
    
    this.updateObjectsList();
    this.updatePropertiesPanel();
  }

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
      bringToFrontOnClick: true
    });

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

    this.applyDockingPanelStyles();
  }

  setupFloatingPanels() {
    // Código igual ao seu visualizer.js original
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
    
    this.initDraggable('viz-objects-panel');
    this.initDraggable('viz-properties-panel');
  }

  createOrShowPanel(panelId, config) {
    // Código igual ao seu visualizer.js original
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
            <button class="panel-close-btn" title="Fechar">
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
      
      const closeBtn = panel.querySelector('.panel-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          panel.style.display = 'none';
          if (typeof showToast === 'function') {
            showToast('💡 Painel fechado. Use "Reset Painéis" para reabrir.');
          }
        });
      }
    } else {
      panel.style.display = 'flex';
    }
    
    this.initResizable(panel);
  }

  applyDockingPanelStyles() {
    // Código igual ao seu visualizer.js original
    if (document.getElementById('viz-fabric-styles')) return;
    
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
      
      .prop-label.text-purple-400 { color: #c084fc !important; }
      .prop-label.text-blue-400 { color: #60a5fa !important; }
      .prop-label.text-yellow-400 { color: #fbbf24 !important; }
      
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
    `;
    
    const styleEl = document.createElement('style');
    styleEl.id = 'viz-fabric-styles';
    styleEl.textContent = customStyles;
    document.head.appendChild(styleEl);
  }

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
          <i class="fas fa-tag mr-1"></i> Tag: ${obj.tag}<br>
          <i class="fas fa-magic mr-1"></i> Engine: Fabric.js
        </div>
      </div>
      <div class="mt-4 text-[9px] text-slate-600 text-center italic border-t border-slate-800 pt-2">
        Clique e arraste o objeto para mover
      </div>
    `;
  }

  setDockingEnabled(enabled) {
    if (this.dockingEnabled === enabled) return;
    
    this.dockingEnabled = enabled;
    
    if (this.dockingSystem) {
      this.dockingSystem.destroyAll();
      this.dockingSystem = null;
      this.panelWindows = { objects: null, properties: null };
    }
    
    const objPanel = document.getElementById('viz-objects-panel');
    const propPanel = document.getElementById('viz-properties-panel');
    if (objPanel) objPanel.style.display = 'none';
    if (propPanel) propPanel.style.display = 'none';
    
    this.initPanelSystem();
    this.updateObjectsList();
    this.updatePropertiesPanel();
  }

  resetPanelsPosition() {
    if (this.dockingEnabled && this.dockingSystem) {
      if (this.panelWindows.objects && this.panelWindows.objects.element) {
        const elem = this.panelWindows.objects.element;
        elem.style.left = `${window.innerWidth - 280}px`;
        elem.style.top = '20px';
        elem.style.width = '260px';
        elem.style.height = '400px';
        elem.classList.remove('fds-docked');
        this.panelWindows.objects.isDocked = false;
        elem.style.display = 'block';
      }
      
      if (this.panelWindows.properties && this.panelWindows.properties.element) {
        const elem = this.panelWindows.properties.element;
        elem.style.left = '20px';
        elem.style.top = '20px';
        elem.style.width = '260px';
        elem.style.height = '350px';
        elem.classList.remove('fds-docked');
        this.panelWindows.properties.isDocked = false;
        elem.style.display = 'block';
      }
    } else {
      this.resetFloatingPanels();
    }
    
    if (typeof showToast === 'function') {
      showToast('🔄 Painéis resetados');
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
  
   // Atualiza configurações do visualizador
  updateVisualizerSettings() {
    if (this.fabricCanvas) {
      this.drawGrid();
      this.fabricCanvas.renderAll();
    }
  }
  
  // Modifique toggleGrid():
  toggleGrid() {
    this.showGrid = !this.showGrid;
    this.drawGrid();
    this.fabricCanvas.renderAll(); // ✅ FORÇAR RENDERIZAÇÃO
  }
}