export function registerCharacters(Blockly) {

Blockly.Lua.forBlock['fnf_characterDance'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return `characterDance('${char}')\n`;
};
Blockly.Lua.forBlock['fnf_setCharacterX'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  return `setCharacterX('${char}', ${x})\n`;
};
Blockly.Lua.forBlock['fnf_setCharacterY'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `setCharacterY('${char}', ${y})\n`;
};
Blockly.Lua.forBlock['fnf_getCharacterX'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return [`getCharacterX('${char}')`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_getCharacterY'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return [`getCharacterY('${char}')`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_character_id'] = function (block) {
  const char = block.getFieldValue('CHAR');
  return [`"${char}"`, Blockly.Lua.ORDER_ATOMIC];
};

}