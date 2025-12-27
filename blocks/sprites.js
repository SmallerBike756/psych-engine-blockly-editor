// =========================
// 3. sprites.js (COMPLETO)
// =========================
export function registerSpriteBlocks(Blockly) {
  // Criar sprites
  Blockly.Blocks['fnf_makeLuaSprite'] = {
    init: function() {
      this.appendDummyInput().appendField("Criar Sprite");
      this.appendValueInput("TAG").setCheck("String").appendField("tag:");
      this.appendValueInput("IMAGE").setCheck("String").appendField("imagem:");
      this.appendValueInput("X").setCheck("Number").appendField("X:");
      this.appendValueInput("Y").setCheck("Number").appendField("Y:");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip("Cria um sprite com imagem.");
    }
  };

  Blockly.Blocks['fnf_makeGraphic'] = {
    init: function() {
      this.appendDummyInput().appendField("Criar Gráfico Sólido");
      this.appendValueInput("TAG").setCheck("String").appendField("tag:");
      this.appendValueInput("WIDTH").setCheck("Number").appendField("Largura:");
      this.appendValueInput("HEIGHT").setCheck("Number").appendField("Altura:");
      this.appendValueInput("COLOR").setCheck("String").appendField("Cor:");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip("Transforma sprite em quadrado colorido.");
    }
  };

  Blockly.Blocks['fnf_makeAnimatedLuaSprite'] = {
    init: function() {
      this.appendDummyInput().appendField("Criar Sprite Animado");
      this.appendValueInput("TAG").setCheck("String").appendField("tag:");
      this.appendValueInput("IMAGE").setCheck("String").appendField("imagem:");
      this.appendValueInput("X").setCheck("Number").appendField("X:");
      this.appendValueInput("Y").setCheck("Number").appendField("Y:");
      this.appendDummyInput()
        .appendField("tipo:")
        .appendField(new Blockly.FieldDropdown([
          ["Auto", "auto"], ["Sparrow (.XML)", "sparrow"],
          ["Packer (.TXT)", "packer"], ["Aseprite (.JSON)", "aseprite"]
        ]), "SPR_TYPE");
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip("Cria sprite animado com .XML/.JSON/.TXT.");
    }
  };

  // Manipular sprites
  Blockly.Blocks['fnf_addLuaSprite'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Adicionar Sprite à Cena');
      this.appendDummyInput()
        .appendField('Na frente dos chars?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FOREGROUND');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Torna sprite visível. Frente=true coloca na frente.');
    }
  };

  Blockly.Blocks['fnf_scaleObject'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Escalar');
      this.appendValueInput('X').setCheck('Number').appendField('Escala X');
      this.appendValueInput('Y').setCheck('Number').appendField('Escala Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Muda tamanho. 1 = normal, 2 = dobro.');
    }
  };

  Blockly.Blocks['fnf_screenCenter'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Centralizar na Tela');
      this.appendDummyInput()
        .appendField('Eixo')
        .appendField(new Blockly.FieldDropdown([
          ['Ambos (XY)', 'xy'], ['Horizontal (X)', 'x'], ['Vertical (Y)', 'y']
        ]), 'AXIS');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Centraliza sprite na tela.');
    }
  };

  Blockly.Blocks['fnf_setScrollFactor'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Definir scroll factor de');
      this.appendValueInput('X').setCheck('Number').appendField('X:');
      this.appendValueInput('Y').setCheck('Number').appendField('Y:');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Multiplicador de movimento com câmera.');
    }
  };

  Blockly.Blocks['fnf_setObjectCamera'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Definir câmera do objeto');
      this.appendDummyInput()
        .appendField('Câmera:')
        .appendField(new Blockly.FieldDropdown([
          ['Game', 'game'], ['HUD', 'hud'], ['Outra', 'other']
        ]), 'CAMERA');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Move objeto para câmera diferente.');
    }
  };

  // Propriedades simplificadas
  const props = [
    ['fnf_prop_setX', 'Definir posição X de', 'para', 'Number', 'Muda posição horizontal.'],
    ['fnf_prop_setY', 'Definir posição Y de', 'para', 'Number', 'Muda posição vertical.'],
    ['fnf_prop_setAlpha', 'Definir transparência de', 'para (0 a 1)', 'Number', '0 = invisível, 1 = visível.'],
    ['fnf_prop_setColor', 'Definir cor de', 'para Hex', 'String', 'Ex: FF0000 para vermelho.'],
    ['fnf_prop_show', 'Mostrar sprite', '', null, 'Torna sprite visível.'],
    ['fnf_prop_hide', 'Esconder sprite', '', null, 'Torna sprite invisível.']
  ];

  props.forEach(([type, label1, label2, check, tooltip]) => {
    Blockly.Blocks[type] = {
      init: function() {
        this.appendValueInput('TAG').setCheck('String').appendField(label1);
        if (label2) this.appendValueInput('VAL').setCheck(check).appendField(label2);
        this.setPreviousStatement(true);
        this.setNextStatement(true);
        this.setColour(180);
        this.setTooltip(tooltip);
      }
    };
  });
}