// ======================
// 9. text.js (COMPLETO)
// ======================
export function registerTextBlocks(Blockly) {
  
  Blockly.Blocks['fnf_makeLuaText'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Criar Texto Lua');
      
      this.appendValueInput('TEXT')
        .setCheck('String')
        .appendField('Texto:');
      
      this.appendValueInput('WIDTH')
        .setCheck('Number')
        .appendField('Largura (0=auto):');
      
      this.appendValueInput('X')
        .setCheck('Number')
        .appendField('X:');
      
      this.appendValueInput('Y')
        .setCheck('Number')
        .appendField('Y:');
      
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Cria um texto Lua. Largura=0 ajusta automaticamente.');
    }
  };

  Blockly.Blocks['fnf_addLuaText'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('addLuaText Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Adiciona texto à cena, tornando-o visível.');
    }
  };

  Blockly.Blocks['fnf_removeLuaText'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('removeLuaText Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Remove texto da cena.');
    }
  };

  Blockly.Blocks['fnf_setTextString'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextString Tag');
      this.appendValueInput('TEXT').setCheck('String').appendField('Novo Texto');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Muda o conteúdo do texto.');
    }
  };

  Blockly.Blocks['fnf_setTextSize'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextSize Tag');
      this.appendValueInput('SIZE').setCheck('Number').appendField('Tamanho');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define tamanho da fonte.');
    }
  };

  Blockly.Blocks['fnf_setTextWidth'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextWidth Tag');
      this.appendValueInput('WIDTH').setCheck('Number').appendField('Largura');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define largura máxima do texto.');
    }
  };

  Blockly.Blocks['fnf_setTextHeight'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextHeight Tag');
      this.appendValueInput('HEIGHT').setCheck('Number').appendField('Altura');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define altura do texto.');
    }
  };

  Blockly.Blocks['fnf_setTextAutoSize'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextAutoSize Tag');
      this.appendDummyInput()
        .appendField('Auto?')
        .appendField(new Blockly.FieldCheckbox('TRUE'), 'AUTO');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define se texto ajusta tamanho automaticamente.');
    }
  };

  Blockly.Blocks['fnf_setTextBorder'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextBorder Tag');
      this.appendValueInput('SIZE').setCheck('Number').appendField('Tamanho Borda');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define borda do texto.');
    }
  };

  Blockly.Blocks['fnf_setTextColor'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextColor Tag');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define cor do texto.');
    }
  };

  Blockly.Blocks['fnf_setTextFont'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextFont Tag');
      this.appendValueInput('FONT').setCheck('String').appendField('Fonte');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define fonte do texto (ex: "vcr.ttf").');
    }
  };

  Blockly.Blocks['fnf_setTextItalic'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('setTextItalic Tag');
      this.appendDummyInput()
        .appendField('Itálico?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'ITALIC');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define se texto fica em itálico.');
    }
  };

  Blockly.Blocks['fnf_setTextAlignment'] = {
    init: function () {
      const aligns = [
        ['Esquerda', 'left'],
        ['Centro', 'center'],
        ['Direita', 'right']
      ];
      this.appendValueInput('TAG').setCheck('String').appendField('setTextAlignment Tag');
      this.appendDummyInput()
        .appendField('Alinhamento')
        .appendField(new Blockly.FieldDropdown(aligns), 'ALIGN');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Define alinhamento do texto.');
    }
  };

  Blockly.Blocks['fnf_getTextString'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('getTextString Tag');
      this.setOutput(true, 'String');
      this.setColour(260);
      this.setTooltip('Retorna conteúdo atual do texto.');
    }
  };

  Blockly.Blocks['fnf_getTextSize'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('getTextSize Tag');
      this.setOutput(true, 'Number');
      this.setColour(260);
      this.setTooltip('Retorna tamanho da fonte.');
    }
  };

  Blockly.Blocks['fnf_getTextFont'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('getTextFont Tag');
      this.setOutput(true, 'String');
      this.setColour(260);
      this.setTooltip('Retorna nome da fonte.');
    }
  };

  Blockly.Blocks['fnf_getTextWidth'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('getTextWidth Tag');
      this.setOutput(true, 'Number');
      this.setColour(260);
      this.setTooltip('Retorna largura do texto.');
    }
  };

  Blockly.Blocks['fnf_luaTextExists'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('luaTextExists Tag');
      this.setOutput(true, 'Boolean');
      this.setColour(260);
      this.setTooltip('Retorna true se o texto existe.');
    }
  };

  Blockly.Blocks['fnf_curStep'] = {
    init: function () {
      this.appendDummyInput().appendField('curStep');
      this.setOutput(true, 'Number');
      this.setColour(230);
      this.setTooltip('Step atual da música (número inteiro). 1 beat = 4 steps.');
    }
  };

  Blockly.Blocks['fnf_curBeat'] = {
    init: function () {
      this.appendDummyInput().appendField('curBeat');
      this.setOutput(true, 'Number');
      this.setColour(230);
      this.setTooltip('Beat atual da música (número inteiro). Use para eventos rítmicos.');
    }
  };
}