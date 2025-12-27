export function registerGameplay(Blockly) {

// 1. Saúde
Blockly.Lua.forBlock['fnf_setHealth'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setHealth(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_addHealth'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0.1';
    return `addHealth(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_getHealth'] = function () {
    return ['getHealth()', Blockly.Lua.ORDER_ATOMIC];
  };

// 2. Score
Blockly.Lua.forBlock['fnf_addScore'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '10';
    return `addScore(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_setScore'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setScore(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_addMisses'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `addMisses(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_setMisses'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setMisses(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_addHits'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `addHits(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_setHits'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setHits(${val})\n`;
  };


// 3. Rating
Blockly.Lua.forBlock['fnf_setRatingPercent'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setRatingPercent(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_setRatingName'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "''";
    return `setRatingName(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_setRatingFC'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "''";
    return `setRatingFC(${val})\n`;
  };
Blockly.Lua.forBlock['fnf_updateScoreText'] = function () {
    return 'updateScoreText()\n';
  };


// 4. Timers
Blockly.Lua.forBlock['fnf_runTimer'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const time = Blockly.Lua.valueToCode(block, 'TIME', Blockly.Lua.ORDER_NONE) || '1';
    const loops = Blockly.Lua.valueToCode(block, 'LOOPS', Blockly.Lua.ORDER_NONE) || '1';
    return `runTimer(${tag}, ${time}, ${loops})\n`;
  };
Blockly.Lua.forBlock['fnf_cancelTimer'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `cancelTimer(${tag})\n`;
  };

// 5. Eventos
Blockly.Lua.forBlock['fnf_triggerEvent'] = function (block) {
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const val1 = Blockly.Lua.valueToCode(block, 'VALUE1', Blockly.Lua.ORDER_NONE) || "''";
  const val2 = Blockly.Lua.valueToCode(block, 'VALUE2', Blockly.Lua.ORDER_NONE) || "''";
  return `triggerEvent(${name}, ${val1}, ${val2})\n`;
};

}