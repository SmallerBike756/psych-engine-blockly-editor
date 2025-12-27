// ======================
// 13. utils.js (COMPLETO)
// ======================
export function registerUtilBlocks(Blockly) {
  // Debug
  Blockly.Blocks['fnf_debugPrint'] = {
    init: function() {
      this.appendValueInput('MSG').setCheck(null).appendField('debugPrint');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(0);
      this.setTooltip('Imprime mensagem no console.');
    }
  };

  // Timers
  Blockly.Blocks['fnf_runTimer'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('runTimer Tag');
      this.appendValueInput('TIME').setCheck('Number').appendField('Tempo');
      this.appendValueInput('LOOPS').setCheck('Number').appendField('Loops (0=inf)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(210);
      this.setTooltip('Inicia timer.');
    }
  };

  Blockly.Blocks['fnf_cancelTimer'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('cancelTimer Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(210);
      this.setTooltip('Cancela timer.');
    }
  };

  // Trigger event
  Blockly.Blocks['fnf_triggerEvent'] = {
    init: function() {
      this.appendValueInput('NAME').setCheck('String').appendField('triggerEvent Nome');
      this.appendValueInput('VALUE1').setCheck('String').appendField('Value1');
      this.appendValueInput('VALUE2').setCheck('String').appendField('Value2');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(0);
      this.setTooltip('Dispara evento do chart manualmente.');
    }
  };
}