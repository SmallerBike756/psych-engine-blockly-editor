// Orquestrador de Blocos do FNF Psych Engine
import { registerEventBlocks } from './events.js';
import { registerSpriteBlocks } from './sprites.js';
import { registerTweenBlocks } from './tweens.js';
import { registerGameplayBlocks } from './gameplay.js';
import { registerTextBlocks } from './text.js';
import { registerCharacterBlocks } from './characters.js';
import { registerAudioBlocks } from './audio.js';
import { registerCameraBlocks } from './camera.js';
import { registerAnimationBlocks } from './animations.js';
import { registerUtilBlocks } from './utils.js';
import { registerFunctionBlocks } from './functions.js';
import { registerLogicBlocks } from './logic.js';
import { initPsychVariables, psychVarsConfig } from './variables.js';
import { registerMobileBlocks } from './mobile.js';

/**
 * Registra todos os blocos do FNF Psych Engine
 * @param {Object} Blockly - Instância do Blockly
 */
export function registerFnfBlocks(Blockly) {
  // Registrar blocos de lógica (primeiro, pois outros podem depender)
  registerLogicBlocks(Blockly);
  
  // Registrar blocos de funções customizadas
  registerFunctionBlocks(Blockly);
  
  // Registrar blocos de eventos
  registerEventBlocks(Blockly);
  
  // Registrar blocos de sprites
  registerSpriteBlocks(Blockly);
  
  // Registrar blocos de tweens
  registerTweenBlocks(Blockly);
  
  // Registrar blocos de animações
  registerAnimationBlocks(Blockly);
  
  // Registrar blocos de texto
  registerTextBlocks(Blockly);
  
  // Registrar blocos de personagens
  registerCharacterBlocks(Blockly);
  
  // Registrar blocos de câmera
  registerCameraBlocks(Blockly);
  
  // Registrar blocos de áudio
  registerAudioBlocks(Blockly);
  
  // Registrar blocos utilitários
  registerUtilBlocks(Blockly);
  
  // Registrar blocos de gameplay (por último, para ter acesso a tudo)
  registerGameplayBlocks(Blockly);
  
  // Inicializar variáveis globais do Psych Engine
  initPsychVariables(Blockly);
  
  // Registrar blocos móveis
  registerMobileBlocks(Blockly);
}



// Exportar configuração de variáveis para uso no toolbox
export { psychVarsConfig };
