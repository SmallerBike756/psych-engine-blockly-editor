export function registerTweens(Blockly) {

// 1. Helper functions (no topo)
function getTweenTag(block, prefix) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE);
  if (tag && tag !== "''") {
    return tag;
  }
  // Gerar tag automática baseada no objeto
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || 'obj';
  const cleanObj = obj.replace(/['"]/g, '').substr(0, 10);
  return `'${prefix}_${cleanObj}_${Date.now().toString(36)}'`;
}
function getNoteTweenTag(block, prefix) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE);
  if (tag && tag !== "''") {
    return tag;
  }
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  return `'note_${prefix}_${note}_${Date.now().toString(36).slice(-5)}'`;
}

// 2. Todos os blocos doTween*
Blockly.Lua.forBlock['fnf_doTweenX_fn'] = function (block) {
  const tag = getTweenTag(block, 'x');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenX(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_doTweenY_fn'] = function (block) {
  const tag = getTweenTag(block, 'y');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenY(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_doTweenAngle_fn'] = function (block) {
  const tag = getTweenTag(block, 'angle');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenAngle(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_doTweenAlpha_fn'] = function (block) {
  const tag = getTweenTag(block, 'alpha');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenAlpha(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_doTweenColor_fn'] = function (block) {
  const tag = getTweenTag(block, 'color');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  // Validar se é cor HEX ou nome
  let colorCode = val;
  if (!val.includes("'") && !val.includes('"')) {
    // Se não está entre aspas, adicionar
    if (val.startsWith('#')) {
      colorCode = `'${val}'`;
    } else {
      colorCode = `'${val}'`; // Nome da cor
    }
  }
  
  return `doTweenColor(${tag}, ${obj}, ${colorCode}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_doTweenZoom'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "'zoom_tween'";
  const cam = block.getFieldValue('CAM') || 'game';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenZoom(${tag}, '${cam}', ${val}, ${dur}, '${ease}')\n`;
};

// 3. Tweens gerais
Blockly.Lua.forBlock['fnf_startTween'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const values = Blockly.Lua.valueToCode(block, 'VALUES', Blockly.Lua.ORDER_NONE) || '{}';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const options = Blockly.Lua.valueToCode(block, 'OPTIONS', Blockly.Lua.ORDER_NONE) || 'nil';
  
  return `startTween(${tag}, ${obj}, ${values}, ${dur}, ${options})\n`;
};
Blockly.Lua.forBlock['fnf_cancelTween'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `cancelTween(${tag})\n`;
};

// 4. Note tweens
Blockly.Lua.forBlock['fnf_noteTweenX'] = function (block) {
  const tag = getNoteTweenTag(block, 'x');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenX(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_noteTweenY'] = function (block) {
  const tag = getNoteTweenTag(block, 'y');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenY(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_noteTweenAngle'] = function (block) {
  const tag = getNoteTweenTag(block, 'angle');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenAngle(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_noteTweenAlpha'] = function (block) {
  const tag = getNoteTweenTag(block, 'alpha');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenAlpha(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};
Blockly.Lua.forBlock['fnf_noteTweenDirection'] = function (block) {
  const tag = getNoteTweenTag(block, 'dir');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenDirection(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

}