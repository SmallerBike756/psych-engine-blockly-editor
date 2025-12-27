export function registerCamera(Blockly) {

Blockly.Lua.forBlock['fnf_cameraShake'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const intensity = Blockly.Lua.valueToCode(block, 'INTENSITY', Blockly.Lua.ORDER_NONE) || '0.05';
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  return `cameraShake('${cam}', ${intensity}, ${duration})\n`;
};
Blockly.Lua.forBlock['fnf_cameraFlash'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `cameraFlash('${cam}', ${color}, ${duration}, ${forced})\n`;
};
Blockly.Lua.forBlock['fnf_cameraFade'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'000000'";
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `cameraFade('${cam}', ${color}, ${duration}, ${forced})\n`;
};

}