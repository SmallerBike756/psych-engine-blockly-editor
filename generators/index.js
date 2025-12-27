import { registerEvents } from './events.js';
import { registerSprites } from './sprites.js';
import { registerTweens } from './tweens.js';
import { registerAnimations } from './animations.js';
import { registerAudio } from './audio.js';
import { registerCamera } from './camera.js';
import { registerCharacters } from './characters.js';
import { registerGameplay } from './gameplay.js';
import { registerText } from './text.js';
import { registerUtils } from './utils.js';
import { registerVariables } from './variables.js';
import { registerLogic } from './logic.js';
import { registerFunctions } from './functions.js';
import { registerMobileGenerators } from './mobile.js';

export function registerLuaGenerators(Blockly) {
  if (!Blockly.Lua) {
    console.error('Blockly.Lua não está disponível.');
    return;
  }
  
  Blockly.Lua.INDENT = '  ';
  
  // Registrar todos os módulos
  registerVariables(Blockly);
  registerEvents(Blockly);
  registerSprites(Blockly);
  registerTweens(Blockly);
  registerAnimations(Blockly);
  registerAudio(Blockly);
  registerCamera(Blockly);
  registerCharacters(Blockly);
  registerGameplay(Blockly);
  registerText(Blockly);
  registerUtils(Blockly);
  registerLogic(Blockly);
  registerFunctions(Blockly);
  registerMobileGenerators(Blockly);
}
