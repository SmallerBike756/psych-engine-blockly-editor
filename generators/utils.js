export function registerUtils(Blockly) {

Blockly.Lua.forBlock['fnf_debugPrint'] = function (block) {
  const msg = Blockly.Lua.valueToCode(block, 'MSG', Blockly.Lua.ORDER_NONE) || "''";
  return `debugPrint(${msg})\n`;
};
Blockly.Lua.forBlock['fnf_curStep'] = function () {
  return ['curStep', Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_curBeat'] = function () {
  return ['curBeat', Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_return'] = function (block) {
  const value = Blockly.Lua.valueToCode(block, 'VALUE', Blockly.Lua.ORDER_NONE) || 'nil';
  return `return ${value}\n`;
};

}