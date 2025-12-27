// mobileGenerators.js - Geradores Lua para blocos móveis
export function registerMobileGenerators(Blockly) {
  
  // Botões extras
  Blockly.Lua.forBlock['mobile_extraButtonPressed'] = function(block) {
    const button = block.getFieldValue('BUTTON');
    return [`extraButtonPressed("${button}")`, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_extraButtonJustPressed'] = function(block) {
    const button = block.getFieldValue('BUTTON');
    return [`extraButtonJustPressed("${button}")`, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_extraButtonJustReleased'] = function(block) {
    const button = block.getFieldValue('BUTTON');
    return [`extraButtonJustReleased("${button}")`, Blockly.Lua.ORDER_ATOMIC];
  };

  // Toque
  Blockly.Lua.forBlock['mobile_touchPressed'] = function() {
    return ['touchPressed()', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_touchJustPressed'] = function() {
    return ['touchJustPressed()', Blockly.Lua.ORDER_ATOMIC];
  };

  // Novos blocos de toque
  Blockly.Lua.forBlock['mobile_touchPressedObject'] = function(block) {
    const object = Blockly.Lua.valueToCode(block, 'OBJECT', Blockly.Lua.ORDER_NONE) || '""';
    const camera = Blockly.Lua.valueToCode(block, 'CAMERA', Blockly.Lua.ORDER_NONE);
    let code;
    if (camera) {
      code = `touchPressedObject(${object}, ${camera})`;
    } else {
      code = `touchPressedObject(${object})`;
    }
    return [code, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_touchJustPressedObject'] = function(block) {
    const object = Blockly.Lua.valueToCode(block, 'OBJECT', Blockly.Lua.ORDER_NONE) || '""';
    const camera = Blockly.Lua.valueToCode(block, 'CAMERA', Blockly.Lua.ORDER_NONE);
    let code;
    if (camera) {
      code = `touchJustPressedObject(${object}, ${camera})`;
    } else {
      code = `touchJustPressedObject(${object})`;
    }
    return [code, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_touchJustReleasedObject'] = function(block) {
    const object = Blockly.Lua.valueToCode(block, 'OBJECT', Blockly.Lua.ORDER_NONE) || '""';
    const camera = Blockly.Lua.valueToCode(block, 'CAMERA', Blockly.Lua.ORDER_NONE);
    let code;
    if (camera) {
      code = `touchJustReleasedObject(${object}, ${camera})`;
    } else {
      code = `touchJustReleasedObject(${object})`;
    }
    return [code, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_touchReleasedObject'] = function(block) {
    const object = Blockly.Lua.valueToCode(block, 'OBJECT', Blockly.Lua.ORDER_NONE) || '""';
    const camera = Blockly.Lua.valueToCode(block, 'CAMERA', Blockly.Lua.ORDER_NONE);
    let code;
    if (camera) {
      code = `touchReleasedObject(${object}, ${camera})`;
    } else {
      code = `touchReleasedObject(${object})`;
    }
    return [code, Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_touchJustReleased'] = function() {
    return ['touchJustReleased()', Blockly.Lua.ORDER_ATOMIC];
  };

  // Android
  Blockly.Lua.forBlock['mobile_backPressed'] = function() {
    return ['backPressed()', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_isAndroid'] = function() {
    return ['isAndroid', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_isTablet'] = function() {
    return ['isTablet', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_isCharging'] = function() {
    return ['isCharging', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobile_vibrate'] = function(block) {
    const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '500';
    return `vibrate(${duration})\n`;
  };

  Blockly.Lua.forBlock['mobile_setOrientation'] = function(block) {
    const orientation = block.getFieldValue('ORIENTATION');
    return `setOrientation("${orientation}")\n`;
  };
  
  Blockly.Lua.forBlock['mobileC'] = function() {
    return ['mobileC', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['mobileControlsMode'] = function() {
    return ['mobileControlsMode', Blockly.Lua.ORDER_ATOMIC];
  };
}