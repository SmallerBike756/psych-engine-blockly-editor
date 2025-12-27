export function registerAudio(Blockly) {

Blockly.Lua.forBlock['fnf_playSound'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const vol = Blockly.Lua.valueToCode(block, 'VOLUME', Blockly.Lua.ORDER_NONE) || '1';
  const pitch = Blockly.Lua.valueToCode(block, 'PITCH', Blockly.Lua.ORDER_NONE) || 'nil';
  return `playSound(${tag}, ${vol}, ${pitch})\n`;
};
Blockly.Lua.forBlock['fnf_stopSound'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `stopSound(${tag})\n`;
};

}