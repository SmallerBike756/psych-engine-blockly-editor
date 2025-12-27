// ======================
// 7. audio.js (COMPLETO)
// ======================
export function registerAudioBlocks(Blockly) {
  Blockly.Blocks['fnf_playSound'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('playSound Tag');
      this.appendValueInput('VOLUME').setCheck('Number').appendField('Volume (0-1)');
      this.appendValueInput('PITCH').setCheck('Number').appendField('Pitch (opcional)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(330);
      this.setTooltip('Toca um som.');
    }
  };

  Blockly.Blocks['fnf_stopSound'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('stopSound Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(330);
      this.setTooltip('Para um som que está tocando.');
    }
  };
}