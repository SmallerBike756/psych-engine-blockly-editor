// =============================
// 4. animations.js (COMPLETO)
// =============================
export function registerAnimationBlocks(Blockly) {
  Blockly.Blocks['fnf_addAnimationByPrefix'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('addAnimationByPrefix Tag');
      this.appendValueInput('NAME').setCheck('String').appendField('Nome da Anim');
      this.appendValueInput('PREFIX').setCheck('String').appendField('Prefix XML');
      this.appendValueInput('FRAMERATE').setCheck('Number').appendField('Framerate');
      this.appendDummyInput()
        .appendField('Loop?')
        .appendField(new Blockly.FieldCheckbox('TRUE'), 'LOOP');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Define animação a partir do prefixo no XML.');
    }
  };

  Blockly.Blocks['fnf_playAnim'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('playAnim Tag');
      this.appendValueInput('NAME').setCheck('String').appendField('Nome da Anim');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Toca animação. Forçado=true reinicia mesmo se já tocando.');
    }
  };

  Blockly.Blocks['fnf_addOffset'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('addOffset Tag');
      this.appendValueInput('ANIM').setCheck('String').appendField('Nome da Anim');
      this.appendValueInput('X').setCheck('Number').appendField('Offset X');
      this.appendValueInput('Y').setCheck('Number').appendField('Offset Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Define offset de uma animação.');
    }
  };

  Blockly.Blocks['fnf_loadFrames'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('loadFrames Tag');
      this.appendValueInput('IMAGE').setCheck('String').appendField('Spritesheet');
      this.appendDummyInput()
        .appendField('Tipo')
        .appendField(new Blockly.FieldDropdown([
          ['Auto', 'auto'], ['Sparrow (XML)', 'sparrow'], ['Packer (TXT)', 'packer']
        ]), 'TYPE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Carrega frames de spritesheet em sprite existente.');
    }
  };
}