export function registerVariables(Blockly) {

// 1. Declaração automática no topo (Blockly.Lua.finish)
Blockly.Lua.finish = function(code) {
  // Evitar recursão infinita
  if (this._finishing) return code;
  this._finishing = true;
  
  try {
    const workspace = Blockly.getMainWorkspace();
    if (!workspace) return code;
    
    const variables = workspace.getAllVariables();
    
    let definitions = '-- VARIÁVEIS DO PROJETO (Declaradas automaticamente)\n';
    
    if (variables.length > 0) {
      variables.forEach(v => {
        const varName = Blockly.Lua.nameDB_.getName(v.getId(), Blockly.VARIABLE_CATEGORY_NAME);
        definitions += `local ${varName} = 0\n`;
      });
      definitions += '\n';
    }
    
    return definitions + code;
  } finally {
    this._finishing = false;
  }
};

// 2. Geradores padrão do Blockly
// Sobrescrever geradores padrão de variáveis do Blockly
Blockly.Lua.forBlock['variables_set'] = function(block) {
  const argument0 = Blockly.Lua.valueToCode(block, 'VALUE', Blockly.Lua.ORDER_NONE) || '0';
  const varName = Blockly.Lua.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return varName + ' = ' + argument0 + '\n';
};
Blockly.Lua.forBlock['variables_get'] = function(block) {
  const varName = Blockly.Lua.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return [varName, Blockly.Lua.ORDER_ATOMIC];
};

// 3. Lista de variáveis Psych
const psychVarsList = [
    // Song Info
    'songName', 'bpm', 'songLength', 'scrollSpeed',
    
    // Timing
    'curStep', 'curDecBeat', 'curDecStep', 'crochet', 'stepCrochet',
    
    // Section Info
    'curSection', 'mustHitSection', 'altAnim', 'gfSection',
    
    // Score & Stats
    'score', 'misses', 'hits', 'combo', 'rating', 'ratingName', 'ratingFC', 'deaths',
    
    // Characters
    'boyfriendName', 'dadName', 'gfName', 
    'defaultBoyfriendX', 'defaultBoyfriendY', 'defaultOpponentX', 'defaultOpponentY', 'defaultGirlfriendX', 'defaultGirlfriendY',
    
    // Gameplay Modifiers
    'playbackRate', 'healthGainMult', 'healthLossMult', 'instakillOnMiss', 'practice', 'botPlay',
    
    // Chart Info
    'curStage', 'difficulty', 'difficultyName', 'isStoryMode', 'weekRaw', 'week',
    
    // Game State
    'startedCountdown', 'seenCutscene', 'inGameOver',
    
    // Screen
    'screenWidth', 'screenHeight',
    
    // Settings (ClientPrefs)
    'downscroll', 'middlescroll', 'ghostTapping', 'hideHud', 'flashingLights', 'cameraZoomOnBeat', 'healthBarAlpha', 'lowQuality', 'framerate'
  ];

// 4. Loop de registro das variáveis
psychVarsList.forEach(varName => {
    const key = `fnf_var_${varName}`;
    Blockly.Lua.forBlock[key] = function () {
      return [varName, Blockly.Lua.ORDER_ATOMIC];
    };
  });
  
}