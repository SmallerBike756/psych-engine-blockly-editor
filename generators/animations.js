export function registerAnimations(Blockly) {

Blockly.Lua.forBlock['fnf_addAnimationByPrefix'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const prefix = Blockly.Lua.valueToCode(block, 'PREFIX', Blockly.Lua.ORDER_NONE) || "''";
  const framerate = Blockly.Lua.valueToCode(block, 'FRAMERATE', Blockly.Lua.ORDER_NONE) || '24';
  const loop = block.getFieldValue('LOOP') === 'TRUE';
  return `addAnimationByPrefix(${tag}, ${name}, ${prefix}, ${framerate}, ${loop})\n`;
};
Blockly.Lua.forBlock['fnf_playAnim'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `playAnim(${tag}, ${name}, ${forced})\n`;
};
Blockly.Lua.forBlock['fnf_addOffset'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const anim = Blockly.Lua.valueToCode(block, 'ANIM', Blockly.Lua.ORDER_NONE) || "''";
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `addOffset(${tag}, ${anim}, ${x}, ${y})\n`;
};
Blockly.Lua.forBlock['fnf_loadFrames'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const image = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
  const type = block.getFieldValue('TYPE') || 'auto';
  return `loadFrames(${tag}, ${image}, '${type}')\n`;
};

}