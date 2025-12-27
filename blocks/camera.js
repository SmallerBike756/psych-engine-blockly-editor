// ========================
// 6. camera.js (COMPLETO)
// ========================
export function registerCameraBlocks(Blockly) {
  const cams = [['Game (camGame)', 'game'], ['HUD (camHUD)', 'hud'], ['Outra', 'other']];

  Blockly.Blocks['fnf_cameraShake'] = {
    init: function() {
      this.appendDummyInput().appendField('cameraShake')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('INTENSITY').setCheck('Number').appendField('Intensidade');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Faz a câmera tremer.');
    }
  };

  Blockly.Blocks['fnf_cameraFlash'] = {
    init: function() {
      this.appendDummyInput().appendField('cameraFlash')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Flash de cor na câmera.');
    }
  };

  Blockly.Blocks['fnf_cameraFade'] = {
    init: function() {
      this.appendDummyInput().appendField('cameraFade')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Fade de cor na câmera.');
    }
  };
}