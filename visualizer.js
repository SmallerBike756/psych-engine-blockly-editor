// visualizer.js
export class PsychVisualizer {
  constructor(canvasId, containerId) {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    this.ctx = this.canvas.getContext('2d');
    
    // Configurações da Tela Virtual (FNF Padrão)
    this.virtualWidth = 1280;
    this.virtualHeight = 720;
    
    // Câmera e Zoom
    this.scale = 0.6; // Zoom inicial
    this.offsetX = 0;
    this.offsetY = 0;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    
    // Touch tracking (NOVO - para mobile)
    this.lastTouchX = 0;
    this.lastTouchY = 0;

    // Estado dos Objetos
    this.objects = new Map(); // Armazena sprites e textos
    this.showGrid = true;
    
    // Seleção e Drag
    this.selectedObject = null;
    this.isDraggingObject = false;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    
    // Event Listeners
    this.setupInput();
    this.setupTouch();
    
    // Inicializar canvas
    this.resize();
    
    // Loop de Renderização
    this.render();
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
        this.selectedObject = null;
        this.canvas.style.cursor = 'grab';
      });
  
      window.addEventListener('mousemove', (e) => {
        if (this.isDraggingObject && this.selectedObject) {
          const worldPos = this.screenToWorld(e.clientX, e.clientY);
          this.selectedObject.x = Math.round(worldPos.x - this.dragOffsetX);
          this.selectedObject.y = Math.round(worldPos.y - this.dragOffsetY);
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
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          e.preventDefault();
          const touch = e.touches[0];
          
          const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
          const clickedObj = this.getObjectAt(worldPos.x, worldPos.y);
          
          if (clickedObj) {
            this.selectedObject = clickedObj;
            this.isDraggingObject = true;
            this.dragOffsetX = worldPos.x - clickedObj.x;
            this.dragOffsetY = worldPos.y - clickedObj.y;
          } else {
            this.isDragging = true;
            this.lastTouchX = touch.clientX;
            this.lastTouchY = touch.clientY;
          }
        }
      }, { passive: false });
  
      this.canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length !== 1) return;
        e.preventDefault();
  
        const touch = e.touches[0];
        
        if (this.isDraggingObject && this.selectedObject) {
          const worldPos = this.screenToWorld(touch.clientX, touch.clientY);
          this.selectedObject.x = Math.round(worldPos.x - this.dragOffsetX);
          this.selectedObject.y = Math.round(worldPos.y - this.dragOffsetY);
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
      }, { passive: false });
  
      this.canvas.addEventListener('touchend', () => {
        if (this.isDraggingObject && this.selectedObject) {
          this.onObjectMoved(this.selectedObject);
        }
        
        this.isDragging = false;
        this.isDraggingObject = false;
        this.selectedObject = null;
      });
  
      let lastDistance = 0;
      
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          lastDistance = Math.sqrt(dx * dx + dy * dy);
        }
      }, { passive: false });
  
      this.canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          const delta = (distance - lastDistance) * 0.01;
          this.scale = Math.min(Math.max(0.1, this.scale + delta), 5.0);
          
          lastDistance = distance;
          this.render();
        }
      }, { passive: false });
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

  // BOTÕES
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

  // ================= MÉTODOS AUXILIARES =================
  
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
      let found = null;
      const objArray = Array.from(this.objects.values()).reverse();
      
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
          // Sprites
          hitbox = {
            x: obj.x,
            y: obj.y,
            width: obj.width || 150,
            height: obj.height || 150
          };
        }
        
        if (worldX >= hitbox.x && worldX <= hitbox.x + hitbox.width &&
            worldY >= hitbox.y && worldY <= hitbox.y + hitbox.height) {
          found = obj;
          break;
        }
      }
      
      return found;
    }
  
  onObjectMoved(obj) {
    if (this.onObjectMovedCallback) {
      this.onObjectMovedCallback(obj.tag, obj.x, obj.y);
    }
  }

  // ================= LÓGICA DE PARSING ATUALIZADA =================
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
        color: '#FF0055', // Cor placeholder (Rosa)
        alpha: 1,
        visible: false, 
        isGraphic: false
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
        color: '#AA00FF', // Roxo
        alpha: 1,
        visible: false,
        isGraphic: false
      });
    }

    // ------------------------------------------------------------
    // 2. makeGraphic - CORRIGIDO E MELHORADO
    // ------------------------------------------------------------
    // Regex captura: Tag, Largura, Altura, Cor (pegando tudo até o parêntese final)
    const regexGraphic = /makeGraphic\s*\(\s*(['"].*?['"])\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    
    while ((match = regexGraphic.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      let obj = this.objects.get(tag);
      
      // Se o objeto não existe (script faz makeGraphic direto), cria um novo
      if (!obj) {
        obj = { 
            type: 'sprite', 
            tag: tag, 
            x: 0, y: 0, 
            alpha: 1, 
            visible: false 
        };
        this.objects.set(tag, obj);
      }

      // Aplica dimensões reais
      obj.width = parseVal(match[2]);
      obj.height = parseVal(match[3]);
      obj.isGraphic = true;
      
      // Tratamento robusto de cor (0xFF0000 -> #FF0000)
      let colorRaw = match[4].trim();
      let colorClean = colorRaw.replace(/['"]/g, ''); // Remove aspas
      
      if (colorClean.startsWith('0x')) {
        colorClean = colorClean.substring(2); // Remove 0x
      }
      if (!colorClean.startsWith('#')) {
        colorClean = '#' + colorClean; // Adiciona #
      }
      
      // Validação simples de Hex (se falhar, usa branco)
      if (!/^#[0-9A-Fa-f]{6}$/.test(colorClean) && !/^#[0-9A-Fa-f]{3}$/.test(colorClean)) {
         // Se não for hex válido (ex: 'Black'), tentamos usar como está, senão fallback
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
        visible: false
      });
    }

    // 4. addLuaSprite / addLuaText
    const regexAdd = /(addLuaSprite|addLuaText)\s*\(\s*(['"].*?['"])/g;
    while ((match = regexAdd.exec(luaCode)) !== null) {
      const tag = cleanStr(match[2]);
      const obj = this.objects.get(tag);
      if (obj) {
          obj.visible = true;
      }
    }

    // 5. setProperty (x, y, alpha, scale, color)
    const regexSet = /setProperty\s*\(\s*(['"].*?['"])\s*,\s*(['"].*?['"])\s*,\s*([^)]+)\s*\)/g;
    while ((match = regexSet.exec(luaCode)) !== null) {
      const tag = cleanStr(match[1]);
      const prop = cleanStr(match[2]);
      const val = parseVal(match[3]);
      const obj = this.objects.get(tag);
      
      if (obj) {
        if (prop === 'x') obj.x = val;
        if (prop === 'y') obj.y = val;
        if (prop === 'alpha') obj.alpha = val;
        if (prop === 'scale.x') obj.width = (obj.isGraphic ? obj.width : 150) * val;
        if (prop === 'scale.y') obj.height = (obj.isGraphic ? obj.height : 150) * val;
        
        // setProperty de cor (ex: 'color', 'FF0000')
        if (prop === 'color') {
             // Tentar interpretar cor via setProperty é complexo pois pode ser decimal
             // Por enquanto deixamos simples
        }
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

    this.render();
  }

  // ================= RENDERIZAÇÃO =================
  render() {
    // Fundo da UI
    this.ctx.fillStyle = '#1e1e2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;

    this.ctx.save();
    this.ctx.translate(cx + this.offsetX, cy + this.offsetY);
    this.ctx.scale(this.scale, this.scale);
    this.ctx.translate(-this.virtualWidth / 2, -this.virtualHeight / 2);

    // Área do Jogo
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.virtualWidth, this.virtualHeight);
    
    // Grid
    if (this.showGrid) {
      this.drawGrid(50, '#333333');
      
      // Eixos
      this.ctx.beginPath();
      this.ctx.strokeStyle = '#00FF00'; // Y
      this.ctx.moveTo(this.virtualWidth/2, 0);
      this.ctx.lineTo(this.virtualWidth/2, this.virtualHeight);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.strokeStyle = '#FF0000'; // X
      this.ctx.moveTo(0, this.virtualHeight/2);
      this.ctx.lineTo(this.virtualWidth, this.virtualHeight/2);
      this.ctx.stroke();
    }

    // Desenhar Objetos
    this.objects.forEach(obj => {
      // Visibilidade (Debug: mostra se selecionado mesmo que invisível)
      if (!obj.visible && this.selectedObject !== obj) return;

      this.ctx.save();
      this.ctx.globalAlpha = obj.alpha;

      if (obj.type === 'sprite') {
        // Cor de preenchimento
        this.ctx.fillStyle = obj.color;
        this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        
        // Borda (Ciano se selecionado, senão cor do obj ou branco)
        if (this.selectedObject === obj) {
            this.ctx.strokeStyle = '#00FFFF';
            this.ctx.lineWidth = 4;
        } else {
            // Se for gráfico, a borda é discreta
            this.ctx.strokeStyle = obj.isGraphic ? 'rgba(255,255,255,0.3)' : '#FFFFFF';
            this.ctx.lineWidth = 1;
        }
        this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);

        // Texto informativo (tag)
        // Só mostra tag se não for um graphic pequeno, para não poluir
        if (!obj.isGraphic || obj.width > 60) {
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = 'bold 14px monospace';
            this.ctx.shadowColor = "black";
            this.ctx.shadowBlur = 4;
            this.ctx.fillText(obj.tag, obj.x + 5, obj.y + 15);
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

    // Borda da Tela do Jogo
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
}