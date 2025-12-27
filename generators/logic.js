export function registerLogic(Blockly) {

Blockly.Lua.forBlock['fnf_text_join'] = function(block) {
  const parts = [];
  
  // Coletar todos os inputs
  for (let i = 0; i < block.itemCount_; i++) {
    const value = Blockly.Lua.valueToCode(block, 'ADD' + i, Blockly.Lua.ORDER_RELATIONAL) || "''";
    parts.push(value);
  }
  
  // Juntar com ..
  const code = parts.join(' .. ');
  return [code, Blockly.Lua.ORDER_RELATIONAL];
};
Blockly.Lua.forBlock['fnf_lua_neq'] = function (block) {
    const a = Blockly.Lua.valueToCode(block, 'A', Blockly.Lua.ORDER_RELATIONAL) || '0';
    const b = Blockly.Lua.valueToCode(block, 'B', Blockly.Lua.ORDER_RELATIONAL) || '0';
    const code = `${a} ~= ${b}`;
    return [code, Blockly.Lua.ORDER_RELATIONAL];
  };
  
}