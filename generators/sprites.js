export function registerSprites(Blockly) {

// 1. Blocos de sprite
Blockly.Lua.forBlock['fnf_makeLuaSprite'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const img = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
    return `makeLuaSprite(${tag}, ${img}, ${x}, ${y})\n`;
  };
Blockly.Lua.forBlock['fnf_makeGraphic'] = function (block) {
      const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
      const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '256';
      const height = Blockly.Lua.valueToCode(block, 'HEIGHT', Blockly.Lua.ORDER_NONE) || '256';
      const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
      return `makeGraphic(${tag}, ${width}, ${height}, ${color})\n`;
    };
Blockly.Lua.forBlock['fnf_makeAnimatedLuaSprite'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const img = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';

  // Nome correto do field (igual ao bloco JavaScript)
  const sprType = block.getFieldValue('SPR_TYPE') || 'auto';

  return `fnf_makeAnimatedLuaSprite(${tag}, ${img}, ${x}, ${y}, '${sprType}')\n`;
};
Blockly.Lua.forBlock['fnf_addLuaSprite'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const front = block.getFieldValue('FOREGROUND') === 'TRUE';
    return `addLuaSprite(${tag}, ${front})\n`;
  };
Blockly.Lua.forBlock['fnf_scaleObject'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '1';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '1';
    return `scaleObject(${tag}, ${x}, ${y})\n`;
  };
Blockly.Lua.forBlock['fnf_screenCenter'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const axis = block.getFieldValue('AXIS') || 'xy';
    return `screenCenter(${tag}, '${axis}')\n`;
  };
Blockly.Lua.forBlock['fnf_setScrollFactor'] = function(block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '1';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '1';
    return `setScrollFactor(${tag}, ${x}, ${y})\n`;
  };
Blockly.Lua.forBlock['fnf_setObjectCamera'] = function(block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const camera = block.getFieldValue('CAMERA') || 'game';
    return `setObjectCamera(${tag}, '${camera}')\n`;
  };

// 2. Blocos de propriedades simplificados
Blockly.Lua.forBlock['fnf_prop_setX'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    // Gera: setProperty(tag .. '.x', valor)
    return `setProperty(${tag} .. '.x', ${val})\n`;
  };
Blockly.Lua.forBlock['fnf_prop_setY'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setProperty(${tag} .. '.y', ${val})\n`;
  };
Blockly.Lua.forBlock['fnf_prop_setAlpha'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setProperty(${tag} .. '.alpha', ${val})\n`;
  };
Blockly.Lua.forBlock['fnf_prop_setColor'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
    // Gera: setProperty(tag .. '.color', getColorFromHex(hex))
    return `setProperty(${tag} .. '.color', getColorFromHex(${val}))\n`;
  };
Blockly.Lua.forBlock['fnf_prop_show'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `setProperty(${tag} .. '.visible', true)\n`;
  };
Blockly.Lua.forBlock['fnf_prop_hide'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `setProperty(${tag} .. '.visible', false)\n`;
  };
  
}