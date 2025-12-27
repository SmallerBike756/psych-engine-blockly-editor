export function registerFunctions(Blockly) {

// 1. Definição e chamada
Blockly.Lua.forBlock['fnf_custom_function_def'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const params = block.getFieldValue('PARAMS') || '';
    const body = Blockly.Lua.statementToCode(block, 'BODY');
    const returnValue = Blockly.Lua.valueToCode(block, 'RETURN', Blockly.Lua.ORDER_NONE);
    
    let code = `function ${funcName}(${params})\n`;
    code += body;
    
    if (returnValue) {
      code += `  return ${returnValue}\n`;
    }
    
    code += 'end\n\n';
    return code;
  };
Blockly.Lua.forBlock['fnf_custom_function_call'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const args = Blockly.Lua.valueToCode(block, 'ARGS', Blockly.Lua.ORDER_NONE) || '';
    return `${funcName}(${args})\n`;
  };
Blockly.Lua.forBlock['fnf_custom_function_call_return'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const args = Blockly.Lua.valueToCode(block, 'ARGS', Blockly.Lua.ORDER_NONE) || '';
    return [`${funcName}(${args})`, Blockly.Lua.ORDER_ATOMIC];
  };

// 2. Argumentos múltiplos
 Blockly.Lua.forBlock['fnf_args_join'] = function (block) {
    const arg1 = Blockly.Lua.valueToCode(block, 'ARG1', Blockly.Lua.ORDER_NONE) || '';
    const arg2 = Blockly.Lua.valueToCode(block, 'ARG2', Blockly.Lua.ORDER_NONE) || '';
    const arg3 = Blockly.Lua.valueToCode(block, 'ARG3', Blockly.Lua.ORDER_NONE) || '';
    
    const args = [arg1, arg2, arg3].filter(a => a !== '').join(', ');
    return [args, Blockly.Lua.ORDER_ATOMIC];
  };
Blockly.Lua.forBlock['fnf_args_mutator'] = function(block) {
  const args = [];
  for (let i = 0; i < block.itemCount_; i++) {
    const arg = Blockly.Lua.valueToCode(block, 'ARG' + i, Blockly.Lua.ORDER_NONE);
    if (arg) args.push(arg);
  }
  return [args.join(', '), Blockly.Lua.ORDER_ATOMIC];
};

}