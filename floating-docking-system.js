/**
 * FloatingDockingSystem - Sistema modular de janelas flutuantes com docking
 * @version 1.0.0
 * @author Claude
 */

class FloatingDockingSystem {
    constructor(options = {}) {
        // Configurações padrão
        this.config = {
            // Docking
            dockThreshold: 100,
            dockZonesEnabled: true,
            dockPositions: ['left', 'right', 'top', 'bottom'],
            
            // Dimensões das janelas
            defaultWidth: 320,
            defaultHeight: 300,
            minWidth: 200,
            minHeight: 150,
            
            // Dimensões do docking
            dockedSideWidth: 400,
            dockedVerticalHeight: '50vh',
            
            // Aparência
            windowClass: 'fds-window',
            headerClass: 'fds-header',
            contentClass: 'fds-content',
            theme: 'default', // 'default', 'dark', 'light', 'custom'
            
            // Funcionalidades
            resizable: true,
            minimizable: true,
            closable: true,
            draggable: true,
            
            // Comportamento
            bringToFrontOnClick: true,
            returnToOriginalOnUndock: false,
            snapToGrid: false,
            gridSize: 20,
            
            // Callbacks
            onWindowCreate: null,
            onWindowClose: null,
            onWindowDock: null,
            onWindowUndock: null,
            onWindowMinimize: null,
            onWindowRestore: null,
            
            // Z-index
            baseZIndex: 1000,
            
            ...options
        };
        
        this.windows = [];
        this.windowCounter = 1;
        this.activeWindow = null;
        this.isDragging = false;
        this.isResizing = false;
        this.highestZIndex = this.config.baseZIndex;
        
        this.init();
    }
    
    init() {
        this.injectStyles();
        if (this.config.dockZonesEnabled) {
            this.createDockZones();
        }
    }
    
    injectStyles() {
        if (document.getElementById('fds-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'fds-styles';
        style.textContent = this.getStyles();
        document.head.appendChild(style);
    }
    
    getStyles() {
        const themes = {
            default: {
                primary: '#667eea',
                secondary: '#764ba2',
                background: '#ffffff',
                text: '#333333',
                border: '#e0e0e0'
            },
            dark: {
                primary: '#4a5568',
                secondary: '#2d3748',
                background: '#1a202c',
                text: '#e2e8f0',
                border: '#2d3748'
            },
            light: {
                primary: '#60a5fa',
                secondary: '#3b82f6',
                background: '#ffffff',
                text: '#1f2937',
                border: '#e5e7eb'
            }
        };
        
        const theme = themes[this.config.theme] || themes.default;
        
        return `
            .fds-window {
                position: fixed;
                background: ${theme.background};
                border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                overflow: hidden;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                border: 1px solid ${theme.border};
            }
            
            .fds-window.fds-docked {
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .fds-window.fds-minimized {
                height: 60px !important;
            }
            
            .fds-header {
                background: linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%);
                color: white;
                padding: 12px 16px;
                cursor: move;
                display: flex;
                justify-content: space-between;
                align-items: center;
                user-select: none;
            }
            
            .fds-window.fds-dragging .fds-header {
                cursor: grabbing;
            }
            
            .fds-title {
                font-weight: 600;
                font-size: 14px;
                flex: 1;
            }
            
            .fds-controls {
                display: flex;
                gap: 8px;
            }
            
            .fds-control-btn {
                width: 28px;
                height: 28px;
                border: none;
                background: rgba(255, 255, 255, 0.2);
                color: white;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s;
                font-size: 16px;
            }
            
            .fds-control-btn:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: scale(1.1);
            }
            
            .fds-content {
                padding: 20px;
                max-height: 400px;
                overflow-y: auto;
                color: ${theme.text};
            }
            
            .fds-minimized .fds-content {
                display: none;
            }
            
            .fds-resize-handle {
                position: absolute;
                bottom: 0;
                right: 0;
                width: 20px;
                height: 20px;
                cursor: nwse-resize;
                background: linear-gradient(135deg, transparent 50%, ${theme.primary} 50%);
            }
            
            .fds-minimized .fds-resize-handle,
            .fds-window:not(.fds-resizable) .fds-resize-handle {
                display: none;
            }
            
            .fds-dock-zone {
                position: fixed;
                background: rgba(102, 126, 234, 0.2);
                border: 3px dashed ${theme.primary};
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.3s;
                z-index: ${this.config.baseZIndex - 1};
                display: flex;
                align-items: center;
                justify-content: center;
                color: ${theme.primary};
                font-weight: bold;
                font-size: 18px;
            }
            
            .fds-dock-zone.fds-active {
                opacity: 1;
            }
            
            .fds-dock-zone.fds-hover {
                background: rgba(102, 126, 234, 0.4);
                border-color: ${theme.secondary};
            }
            
            .fds-dock-left {
                left: 0;
                top: 0;
                width: 25%;
                height: 100%;
            }
            
            .fds-dock-right {
                right: 0;
                top: 0;
                width: 25%;
                height: 100%;
            }
            
            .fds-dock-top {
                left: 0;
                top: 0;
                width: 100%;
                height: 25%;
            }
            
            .fds-dock-bottom {
                left: 0;
                bottom: 0;
                width: 100%;
                height: 25%;
            }
            
            @keyframes fds-float-in {
                from {
                    opacity: 0;
                    transform: scale(0.8) translateY(-20px);
                }
                to {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
            }
            
            .fds-window {
                animation: fds-float-in 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            @media (max-width: 768px) {
                .fds-dock-left, .fds-dock-right {
                    width: 30%;
                }
                
                .fds-dock-top, .fds-dock-bottom {
                    height: 30%;
                }
            }
        `;
    }
    
    createDockZones() {
        const positions = {
            left: '◀ Esquerda',
            right: 'Direita ▶',
            top: '▲ Topo',
            bottom: 'Fundo ▼'
        };
        
        this.config.dockPositions.forEach(pos => {
            const zone = document.createElement('div');
            zone.className = `fds-dock-zone fds-dock-${pos}`;
            zone.textContent = positions[pos];
            zone.dataset.position = pos;
            document.body.appendChild(zone);
        });
    }
    
    createWindow(options = {}) {
        const windowOptions = {
            title: `Janela #${this.windowCounter}`,
            content: '<p>Conteúdo da janela</p>',
            width: this.config.defaultWidth,
            height: this.config.defaultHeight,
            x: null,
            y: null,
            resizable: this.config.resizable,
            minimizable: this.config.minimizable,
            closable: this.config.closable,
            draggable: this.config.draggable,
            ...options
        };
        
        const windowElement = document.createElement('div');
        const windowId = `fds-window-${this.windowCounter}`;
        windowElement.id = windowId;
        windowElement.className = 'fds-window';
        
        if (windowOptions.resizable) {
            windowElement.classList.add('fds-resizable');
        }
        
        // Posição inicial
        const x = windowOptions.x ?? (100 + Math.random() * 200);
        const y = windowOptions.y ?? (100 + Math.random() * 200);
        
        windowElement.style.left = `${x}px`;
        windowElement.style.top = `${y}px`;
        windowElement.style.width = `${windowOptions.width}px`;
        windowElement.style.height = `${windowOptions.height}px`;
        windowElement.style.zIndex = ++this.highestZIndex;
        
        // Construir HTML
        let controlsHTML = '<div class="fds-controls">';
        if (windowOptions.minimizable) {
            controlsHTML += '<button class="fds-control-btn fds-minimize-btn">−</button>';
        }
        if (windowOptions.closable) {
            controlsHTML += '<button class="fds-control-btn fds-close-btn">×</button>';
        }
        controlsHTML += '</div>';
        
        windowElement.innerHTML = `
            <div class="fds-header">
                <div class="fds-title">${windowOptions.title}</div>
                ${controlsHTML}
            </div>
            <div class="fds-content">
                ${windowOptions.content}
            </div>
            ${windowOptions.resizable ? '<div class="fds-resize-handle"></div>' : ''}
        `;
        
        document.body.appendChild(windowElement);
        
        // Armazenar dados da janela
        const windowData = {
            id: windowId,
            element: windowElement,
            options: windowOptions,
            originalPosition: { x, y, width: windowOptions.width, height: windowOptions.height },
            isDocked: false,
            isMinimized: false
        };
        
        this.windows.push(windowData);
        
        // Event listeners
        this.attachEventListeners(windowData);
        
        // Callback
        if (this.config.onWindowCreate) {
            this.config.onWindowCreate(windowData);
        }
        
        this.windowCounter++;
        return windowData;
    }
    
    attachEventListeners(windowData) {
        const { element, options } = windowData;
        const header = element.querySelector('.fds-header');
        const minimizeBtn = element.querySelector('.fds-minimize-btn');
        const closeBtn = element.querySelector('.fds-close-btn');
        const resizeHandle = element.querySelector('.fds-resize-handle');
        
        // Dragging
        if (options.draggable) {
            header.addEventListener('mousedown', (e) => this.startDragging(e, windowData));
            header.addEventListener('touchstart', (e) => this.startDragging(e, windowData), { passive: false });
        }
        
        // Resizing
        if (options.resizable && resizeHandle) {
            resizeHandle.addEventListener('mousedown', (e) => this.startResizing(e, windowData));
            resizeHandle.addEventListener('touchstart', (e) => this.startResizing(e, windowData), { passive: false });
        }
        
        // Controls
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', () => this.toggleMinimize(windowData));
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeWindow(windowData));
        }
        
        // Bring to front
        if (this.config.bringToFrontOnClick) {
            element.addEventListener('mousedown', () => this.bringToFront(windowData));
            element.addEventListener('touchstart', () => this.bringToFront(windowData));
        }
    }
    
    startDragging(e, windowData) {
        if (e.target.closest('.fds-control-btn')) return;
        
        e.preventDefault();
        this.isDragging = true;
        this.activeWindow = windowData;
        
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        const rect = windowData.element.getBoundingClientRect();
        
        this.offsetX = touch.clientX - rect.left;
        this.offsetY = touch.clientY - rect.top;
        
        windowData.element.style.transition = 'none';
        windowData.element.classList.add('fds-dragging');
        
        if (this.config.dockZonesEnabled) {
            this.showDockZones();
        }
        
        this.dragHandler = (e) => this.drag(e);
        this.dragEndHandler = (e) => this.stopDragging(e);
        
        document.addEventListener('mousemove', this.dragHandler);
        document.addEventListener('mouseup', this.dragEndHandler);
        document.addEventListener('touchmove', this.dragHandler, { passive: false });
        document.addEventListener('touchend', this.dragEndHandler);
    }
    
    drag(e) {
        if (!this.isDragging) return;
        
        e.preventDefault();
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        
        let newX = touch.clientX - this.offsetX;
        let newY = touch.clientY - this.offsetY;
        
        // Snap to grid
        if (this.config.snapToGrid) {
            newX = Math.round(newX / this.config.gridSize) * this.config.gridSize;
            newY = Math.round(newY / this.config.gridSize) * this.config.gridSize;
        }
        
        // Bounds checking
        newX = Math.max(0, Math.min(newX, window.innerWidth - this.activeWindow.element.offsetWidth));
        newY = Math.max(0, Math.min(newY, window.innerHeight - this.activeWindow.element.offsetHeight));
        
        this.activeWindow.element.style.left = `${newX}px`;
        this.activeWindow.element.style.top = `${newY}px`;
        
        if (this.config.dockZonesEnabled) {
            this.checkDockZones(touch.clientX, touch.clientY);
        }
    }
    
    stopDragging(e) {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        const touch = e.type.includes('touch') ? e.changedTouches[0] : e;
        
        // Reset bottom property
        this.activeWindow.element.style.bottom = 'auto';
        
        if (this.config.dockZonesEnabled) {
            this.dockWindow(touch.clientX, touch.clientY);
            this.hideDockZones();
        }
        
        this.activeWindow.element.style.transition = '';
        this.activeWindow.element.classList.remove('fds-dragging');
        
        document.removeEventListener('mousemove', this.dragHandler);
        document.removeEventListener('mouseup', this.dragEndHandler);
        document.removeEventListener('touchmove', this.dragHandler);
        document.removeEventListener('touchend', this.dragEndHandler);
    }
    
    startResizing(e, windowData) {
        e.preventDefault();
        e.stopPropagation();
        
        this.isResizing = true;
        this.activeWindow = windowData;
        
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        this.initialX = touch.clientX;
        this.initialY = touch.clientY;
        this.initialWidth = windowData.element.offsetWidth;
        this.initialHeight = windowData.element.offsetHeight;
        
        windowData.element.style.transition = 'none';
        
        this.resizeHandler = (e) => this.resize(e);
        this.resizeEndHandler = () => this.stopResizing();
        
        document.addEventListener('mousemove', this.resizeHandler);
        document.addEventListener('mouseup', this.resizeEndHandler);
        document.addEventListener('touchmove', this.resizeHandler, { passive: false });
        document.addEventListener('touchend', this.resizeEndHandler);
    }
    
    resize(e) {
        if (!this.isResizing) return;
        
        e.preventDefault();
        const touch = e.type.includes('touch') ? e.touches[0] : e;
        
        const deltaX = touch.clientX - this.initialX;
        const deltaY = touch.clientY - this.initialY;
        
        let newWidth = this.initialWidth + deltaX;
        let newHeight = this.initialHeight + deltaY;
        
        // Snap to grid
        if (this.config.snapToGrid) {
            newWidth = Math.round(newWidth / this.config.gridSize) * this.config.gridSize;
            newHeight = Math.round(newHeight / this.config.gridSize) * this.config.gridSize;
        }
        
        newWidth = Math.max(this.config.minWidth, newWidth);
        newHeight = Math.max(this.config.minHeight, newHeight);
        
        this.activeWindow.element.style.width = `${newWidth}px`;
        this.activeWindow.element.style.height = `${newHeight}px`;
    }
    
    stopResizing() {
        if (!this.isResizing) return;
        
        this.isResizing = false;
        this.activeWindow.element.style.transition = '';
        
        document.removeEventListener('mousemove', this.resizeHandler);
        document.removeEventListener('mouseup', this.resizeEndHandler);
        document.removeEventListener('touchmove', this.resizeHandler);
        document.removeEventListener('touchend', this.resizeEndHandler);
    }
    
    showDockZones() {
        document.querySelectorAll('.fds-dock-zone').forEach(zone => {
            zone.classList.add('fds-active');
        });
    }
    
    hideDockZones() {
        document.querySelectorAll('.fds-dock-zone').forEach(zone => {
            zone.classList.remove('fds-active', 'fds-hover');
        });
    }
    
    checkDockZones(x, y) {
        const threshold = this.config.dockThreshold;
        
        document.querySelectorAll('.fds-dock-zone').forEach(zone => {
            zone.classList.remove('fds-hover');
        });
        
        if (x < threshold && this.config.dockPositions.includes('left')) {
            document.querySelector('.fds-dock-left')?.classList.add('fds-hover');
        } else if (x > window.innerWidth - threshold && this.config.dockPositions.includes('right')) {
            document.querySelector('.fds-dock-right')?.classList.add('fds-hover');
        } else if (y < threshold && this.config.dockPositions.includes('top')) {
            document.querySelector('.fds-dock-top')?.classList.add('fds-hover');
        } else if (y > window.innerHeight - threshold && this.config.dockPositions.includes('bottom')) {
            document.querySelector('.fds-dock-bottom')?.classList.add('fds-hover');
        }
    }
    
    dockWindow(x, y) {
        const threshold = this.config.dockThreshold;
        const element = this.activeWindow.element;
        let dockPosition = null;
        
        element.classList.add('fds-docked');
        
        if (x < threshold && this.config.dockPositions.includes('left')) {
            dockPosition = 'left';
            element.style.left = '0px';
            element.style.top = '0px';
            element.style.width = `${this.config.dockedSideWidth}px`;
            element.style.height = '100vh';
        } else if (x > window.innerWidth - threshold && this.config.dockPositions.includes('right')) {
            dockPosition = 'right';
            element.style.left = `${window.innerWidth - this.config.dockedSideWidth}px`;
            element.style.top = '0px';
            element.style.width = `${this.config.dockedSideWidth}px`;
            element.style.height = '100vh';
        } else if (y < threshold && this.config.dockPositions.includes('top')) {
            dockPosition = 'top';
            element.style.left = '0px';
            element.style.top = '0px';
            element.style.width = '100vw';
            element.style.height = this.config.dockedVerticalHeight;
        } else if (y > window.innerHeight - threshold && this.config.dockPositions.includes('bottom')) {
            dockPosition = 'bottom';
            element.style.left = '0px';
            element.style.top = 'auto';
            element.style.bottom = '0px';
            element.style.width = '100vw';
            element.style.height = this.config.dockedVerticalHeight;
        } else {
            element.classList.remove('fds-docked');
            if (this.config.returnToOriginalOnUndock && this.activeWindow.isDocked) {
                const orig = this.activeWindow.originalPosition;
                element.style.left = `${orig.x}px`;
                element.style.top = `${orig.y}px`;
                element.style.width = `${orig.width}px`;
                element.style.height = `${orig.height}px`;
            }
            
            if (this.activeWindow.isDocked && this.config.onWindowUndock) {
                this.config.onWindowUndock(this.activeWindow);
            }
            
            this.activeWindow.isDocked = false;
            return;
        }
        
        if (dockPosition && !this.activeWindow.isDocked && this.config.onWindowDock) {
            this.config.onWindowDock(this.activeWindow, dockPosition);
        }
        
        this.activeWindow.isDocked = true;
        this.activeWindow.dockPosition = dockPosition;
    }
    
    toggleMinimize(windowData) {
        windowData.element.classList.toggle('fds-minimized');
        windowData.isMinimized = !windowData.isMinimized;
        
        if (this.config.onWindowMinimize && windowData.isMinimized) {
            this.config.onWindowMinimize(windowData);
        } else if (this.config.onWindowRestore && !windowData.isMinimized) {
            this.config.onWindowRestore(windowData);
        }
    }
    
    closeWindow(windowData) {
        windowData.element.style.animation = 'fds-float-in 0.3s reverse';
        
        setTimeout(() => {
            windowData.element.remove();
            this.windows = this.windows.filter(w => w.id !== windowData.id);
            
            if (this.config.onWindowClose) {
                this.config.onWindowClose(windowData);
            }
        }, 300);
    }
    
    bringToFront(windowData) {
        windowData.element.style.zIndex = ++this.highestZIndex;
    }
    
    // API Pública
    getWindow(id) {
        return this.windows.find(w => w.id === id);
    }
    
    getAllWindows() {
        return [...this.windows];
    }
    
    destroyWindow(id) {
        const windowData = this.getWindow(id);
        if (windowData) {
            this.closeWindow(windowData);
        }
    }
    
    destroyAll() {
        [...this.windows].forEach(w => this.closeWindow(w));
    }
    
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
    
    setTheme(theme) {
        this.config.theme = theme;
        const styleElement = document.getElementById('fds-styles');
        if (styleElement) {
            styleElement.textContent = this.getStyles();
        }
    }
}

// Exportar para uso global ou como módulo
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FloatingDockingSystem;
} else {
    window.FloatingDockingSystem = FloatingDockingSystem;
}