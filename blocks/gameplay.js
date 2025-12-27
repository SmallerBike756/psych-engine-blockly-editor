// ==========================
// 10. gameplay.js (COMPLETO)
// ==========================
export function registerGameplayBlocks(Blockly) {
  // Vida
  Blockly.Blocks['fnf_setHealth'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Definir vida para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define vida do jogador.');
    }
  };

  Blockly.Blocks['fnf_addHealth'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Adicionar');
      this.appendDummyInput().appendField('à vida');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Adiciona ou subtrai vida.');
    }
  };

  Blockly.Blocks['fnf_getHealth'] = {
    init: function() {
      this.appendDummyInput().appendField('Vida atual');
      this.setOutput(true, 'Number');
      this.setColour(30);
      this.setTooltip('Retorna vida atual.');
    }
  };

  // Score
  Blockly.Blocks['fnf_setScore'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Definir placar para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define placar.');
    }
  };

  Blockly.Blocks['fnf_addScore'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Adicionar');
      this.appendDummyInput().appendField('pontos ao placar');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Adiciona ou subtrai pontos.');
    }
  };

  // Misses
  Blockly.Blocks['fnf_setMisses'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Definir erros para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define total de erros.');
    }
  };

  Blockly.Blocks['fnf_addMisses'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Adicionar');
      this.appendDummyInput().appendField('erros');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Adiciona ou subtrai erros.');
    }
  };

  // Hits
  Blockly.Blocks['fnf_setHits'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Definir acertos para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define total de acertos.');
    }
  };

  Blockly.Blocks['fnf_addHits'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Adicionar');
      this.appendDummyInput().appendField('acertos');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Adiciona ou subtrai acertos.');
    }
  };

  // Rating
  Blockly.Blocks['fnf_setRatingPercent'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('Number').appendField('Definir precisão para');
      this.appendDummyInput().appendField('%');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define precisão (0-100%).');
    }
  };

  Blockly.Blocks['fnf_setRatingName'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('String').appendField('Definir nome do rating para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define texto do rating (ex: "SICK!").');
    }
  };

  Blockly.Blocks['fnf_setRatingFC'] = {
    init: function() {
      this.appendValueInput('VAL').setCheck('String').appendField('Definir tipo de Full Combo para');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Define tipo de FC (ex: "FC", "GFC").');
    }
  };

  // Atualizar HUD
  Blockly.Blocks['fnf_updateScoreText'] = {
    init: function() {
      this.appendDummyInput().appendField('atualizar texto do placar');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
      this.setTooltip('Força atualização do texto do placar.');
    }
  };
}