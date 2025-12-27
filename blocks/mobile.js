// mobileBlocks.js - Definições dos blocos móveis
export function registerMobileBlocks(Blockly) {
  
  // ========== BOTÕES EXTRAS ==========
  Blockly.Blocks['mobile_extraButtonPressed'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("botão extra pressionado?")
          .appendField(new Blockly.FieldDropdown([["primeiro","first"], ["segundo","second"]]), "BUTTON");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o botão extra está pressionado");
    }
  };

  Blockly.Blocks['mobile_extraButtonJustPressed'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("botão extra foi pressionado?")
          .appendField(new Blockly.FieldDropdown([["primeiro","first"], ["segundo","second"]]), "BUTTON");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o botão extra foi pressionado uma vez");
    }
  };

  Blockly.Blocks['mobile_extraButtonJustReleased'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("botão extra foi solto?")
          .appendField(new Blockly.FieldDropdown([["primeiro","first"], ["segundo","second"]]), "BUTTON");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o botão extra foi solto");
    }
  };

  // ========== TOQUE ==========
  Blockly.Blocks['mobile_touchPressed'] = {
    init: function() {
      this.appendDummyInput().appendField("toque na tela?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se a tela está sendo tocada");
    }
  };

  Blockly.Blocks['mobile_touchJustPressed'] = {
    init: function() {
      this.appendDummyInput().appendField("toque na tela foi pressionado?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se a tela foi tocada uma vez");
    }
  };

  // ========== NOVOS BLOCOS DE TOQUE ==========
  Blockly.Blocks['mobile_touchPressedObject'] = {
    init: function() {
      this.appendValueInput("OBJECT")
          .setCheck("String")
          .appendField("objeto está sendo tocado? tag:");
      this.appendValueInput("CAMERA")
          .setCheck("String")
          .appendField("câmera (opcional):");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o objeto está sendo tocado. A câmera é opcional.");
    }
  };

  Blockly.Blocks['mobile_touchJustPressedObject'] = {
    init: function() {
      this.appendValueInput("OBJECT")
          .setCheck("String")
          .appendField("objeto foi tocado? tag:");
      this.appendValueInput("CAMERA")
          .setCheck("String")
          .appendField("câmera (opcional):");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o objeto foi tocado uma vez. A câmera é opcional.");
    }
  };

  Blockly.Blocks['mobile_touchJustReleasedObject'] = {
    init: function() {
      this.appendValueInput("OBJECT")
          .setCheck("String")
          .appendField("objeto foi solto? tag:");
      this.appendValueInput("CAMERA")
          .setCheck("String")
          .appendField("câmera (opcional):");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o objeto foi solto após toque. A câmera é opcional.");
    }
  };

  Blockly.Blocks['mobile_touchReleasedObject'] = {
    init: function() {
      this.appendValueInput("OBJECT")
          .setCheck("String")
          .appendField("objeto está liberado? tag:");
      this.appendValueInput("CAMERA")
          .setCheck("String")
          .appendField("câmera (opcional):");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o objeto está liberado (não está sendo tocado). A câmera é opcional.");
    }
  };

  Blockly.Blocks['mobile_touchJustReleased'] = {
    init: function() {
      this.appendDummyInput().appendField("tela foi solta?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se a tela foi solta após toque.");
    }
  };

  // ========== ANDROID FUNCTIONS ==========
  Blockly.Blocks['mobile_backPressed'] = {
    init: function() {
      this.appendDummyInput().appendField("botão voltar pressionado?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Checa se o botão voltar foi pressionado");
    }
  };

  Blockly.Blocks['mobile_isAndroid'] = {
    init: function() {
      this.appendDummyInput().appendField("é Android?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Variável: true se o dispositivo for Android");
    }
  };

  Blockly.Blocks['mobile_isTablet'] = {
    init: function() {
      this.appendDummyInput().appendField("é tablet?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Variável: true se o dispositivo for um tablet");
    }
  };

  Blockly.Blocks['mobile_isCharging'] = {
    init: function() {
      this.appendDummyInput().appendField("está carregando?");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Variável: true se o dispositivo está carregando");
    }
  };

  Blockly.Blocks['mobile_vibrate'] = {
    init: function() {
      this.appendValueInput("DURATION")
          .setCheck("Number")
          .appendField("vibrar por");
      this.appendDummyInput().appendField("ms");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(330);
      this.setTooltip("Faz o dispositivo vibrar");
    }
  };

  Blockly.Blocks['mobile_setOrientation'] = {
    init: function() {
      const orientations = [
        ["Retrato", "Portrait"],
        ["Retrato Invertido", "PortraitUpsideDown"],
        ["Paisagem Esquerda", "LandscapeLeft"],
        ["Paisagem Direita", "LandscapeRight"]
      ];
      this.appendDummyInput()
          .appendField("definir orientação para")
          .appendField(new Blockly.FieldDropdown(orientations), "ORIENTATION");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(330);
      this.setTooltip("Define a orientação da tela");
    }
  };
  
  // Variáveis do sistema
  Blockly.Blocks['mobileC'] = {
    init: function() {
      this.appendDummyInput().appendField("mobileC (controles visíveis)");
      this.setOutput(true, "Boolean");
      this.setColour(330);
      this.setTooltip("Retorna true se os controles móveis estão visíveis");
    }
  };
  
  Blockly.Blocks['mobileControlsMode'] = {
    init: function() {
      this.appendDummyInput().appendField("mobileControlsMode");
      this.setOutput(true, "String");
      this.setColour(330);
      this.setTooltip("Modo dos controles: left, right, custom, hitbox, none");
    }
  };
}