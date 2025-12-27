export function registerText(Blockly) {

// 1. Criação e manipulação
Blockly.Lua.forBlock['fnf_makeLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const text = Blockly.Lua.valueToCode(block, 'TEXT', Blockly.Lua.ORDER_NONE) || "''";
  const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '0';
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `makeLuaText(${tag}, ${text}, ${width}, ${x}, ${y})\n`;
};
Blockly.Lua.forBlock['fnf_addLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `addLuaText(${tag})\n`;
};
Blockly.Lua.forBlock['fnf_removeLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `removeLuaText(${tag})\n`;
};
Blockly.Lua.forBlock['fnf_setTextString'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const text = Blockly.Lua.valueToCode(block, 'TEXT', Blockly.Lua.ORDER_NONE) || "''";
  return `setTextString(${tag}, ${text})\n`;
};

// 2. Propriedades de texto
Blockly.Lua.forBlock['fnf_setTextSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const size = Blockly.Lua.valueToCode(block, 'SIZE', Blockly.Lua.ORDER_NONE) || '20';
  return `setTextSize(${tag}, ${size})\n`;
};
Blockly.Lua.forBlock['fnf_setTextWidth'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '0';
  return `setTextWidth(${tag}, ${width})\n`;
};
Blockly.Lua.forBlock['fnf_setTextHeight'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const height = Blockly.Lua.valueToCode(block, 'HEIGHT', Blockly.Lua.ORDER_NONE) || '0';
  return `setTextHeight(${tag}, ${height})\n`;
};
Blockly.Lua.forBlock['fnf_setTextAutoSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const auto = block.getFieldValue('AUTO') === 'TRUE';
  return `setTextAutoSize(${tag}, ${auto})\n`;
};
Blockly.Lua.forBlock['fnf_setTextBorder'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const size = Blockly.Lua.valueToCode(block, 'SIZE', Blockly.Lua.ORDER_NONE) || '1';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'000000'";
  return `setTextBorder(${tag}, ${size}, ${color})\n`;
};
Blockly.Lua.forBlock['fnf_setTextColor'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  return `setTextColor(${tag}, ${color})\n`;
};
Blockly.Lua.forBlock['fnf_setTextFont'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const font = Blockly.Lua.valueToCode(block, 'FONT', Blockly.Lua.ORDER_NONE) || "''";
  return `setTextFont(${tag}, ${font})\n`;
};
Blockly.Lua.forBlock['fnf_setTextItalic'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const italic = block.getFieldValue('ITALIC') === 'TRUE';
  return `setTextItalic(${tag}, ${italic})\n`;
};
Blockly.Lua.forBlock['fnf_setTextAlignment'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const align = block.getFieldValue('ALIGN') || 'left';
  return `setTextAlignment(${tag}, '${align}')\n`;
};

// 3. Getters
Blockly.Lua.forBlock['fnf_getTextString'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextString(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_getTextSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextSize(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_getTextFont'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextFont(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_getTextWidth'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextWidth(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};
Blockly.Lua.forBlock['fnf_luaTextExists'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`luaTextExists(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

}