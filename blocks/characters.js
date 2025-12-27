// ============================
// 8. characters.js (COMPLETO)
// ============================
export function registerCharacterBlocks(Blockly) {
  const chars = [
    ['Boyfriend', 'boyfriend'],
    ['Dad/Oponente', 'dad'],
    ['Girlfriend', 'gf']
  ];

  // Personagens básicos
  Blockly.Blocks['fnf_characterDance'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('characterDance')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(190);
      this.setTooltip('Faz personagem dançar.');
    }
  };

  // Posição
  Blockly.Blocks['fnf_setCharacterX'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('setCharacterX')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.appendValueInput('X').setCheck('Number').appendField('Posição X');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(190);
      this.setTooltip('Define posição X do personagem.');
    }
  };

  Blockly.Blocks['fnf_setCharacterY'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('setCharacterY')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.appendValueInput('Y').setCheck('Number').appendField('Posição Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(190);
      this.setTooltip('Define posição Y do personagem.');
    }
  };

  // Obter posição
  Blockly.Blocks['fnf_getCharacterX'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('getCharacterX')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setOutput(true, 'Number');
      this.setColour(190);
      this.setTooltip('Retorna posição X do personagem.');
    }
  };

  Blockly.Blocks['fnf_getCharacterY'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('getCharacterY')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setOutput(true, 'Number');
      this.setColour(190);
      this.setTooltip('Retorna posição Y do personagem.');
    }
  };

  // ID de personagem
  Blockly.Blocks['fnf_character_id'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('🎤 Personagem:')
        .appendField(new Blockly.FieldDropdown([
          ['Boyfriend', 'boyfriend'], ['Dad', 'dad'], ['GF', 'gf']
        ]), 'CHAR');
      this.setOutput(true, 'String');
      this.setColour(190);
      this.setTooltip('ID fixo do personagem no Psych Engine.');
    }
  };
}