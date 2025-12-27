// ========================
// 5. tweens.js (COMPLETO)
// ========================
export function registerTweenBlocks(Blockly) {
  const easings = [
    ['Linear', 'linear'], ['SineIn', 'sineIn'], ['SineOut', 'sineOut'], ['SineInOut', 'sineInOut'],
    ['QuadIn', 'quadIn'], ['QuadOut', 'quadOut'], ['QuadInOut', 'quadInOut'],
    ['CubeIn', 'cubeIn'], ['CubeOut', 'cubeOut'], ['CubeInOut', 'cubeInOut'],
    ['QuartIn', 'quartIn'], ['QuartOut', 'quartOut'], ['QuartInOut', 'quartInOut'],
    ['QuintIn', 'quintIn'], ['QuintOut', 'quintOut'], ['QuintInOut', 'quintInOut'],
    ['ExpoIn', 'expoIn'], ['ExpoOut', 'expoOut'], ['ExpoInOut', 'expoInOut'],
    ['CircIn', 'circIn'], ['CircOut', 'circOut'], ['CircInOut', 'circInOut'],
    ['BackIn', 'backIn'], ['BackOut', 'backOut'], ['BackInOut', 'backInOut'],
    ['ElasticIn', 'elasticIn'], ['ElasticOut', 'elasticOut'], ['ElasticInOut', 'elasticInOut'],
    ['BounceIn', 'bounceIn'], ['BounceOut', 'bounceOut'], ['BounceInOut', 'bounceInOut']
  ];

  // Tweens de objetos
  const objectTweens = [
    ['fnf_doTweenX_fn', 'Animar posição X para', 'Valor alvo X:', 'Number', 'Animar posição X de um objeto'],
    ['fnf_doTweenY_fn', 'Animar posição Y para', 'Valor alvo Y:', 'Number', 'Animar posição Y de um objeto'],
    ['fnf_doTweenAngle_fn', 'Animar rotação para', 'Ângulo alvo:', 'Number', 'Animar rotação (graus)'],
    ['fnf_doTweenAlpha_fn', 'Animar transparência para', 'Alpha alvo (0-1):', 'Number', 'Animar transparência'],
    ['fnf_doTweenColor_fn', 'Animar cor para', 'Cor (HEX ou nome):', 'String', 'Animar cor do objeto']
  ];

  objectTweens.forEach(([type, title, valLabel, check, tooltip]) => {
    Blockly.Blocks[type] = {
      init: function() {
        this.appendDummyInput().appendField(title);
        this.appendValueInput('TAG').setCheck('String').appendField('Tag:');
        this.appendValueInput('OBJ').setCheck('String').appendField('Objeto:');
        this.appendValueInput('VAL').setCheck(check).appendField(valLabel);
        this.appendValueInput('DUR').setCheck('Number').appendField('Duração:');
        this.appendDummyInput()
          .appendField('Ease:')
          .appendField(new Blockly.FieldDropdown(easings), 'EASE');
        this.setPreviousStatement(true);
        this.setNextStatement(true);
        this.setColour(120);
        this.setTooltip(tooltip);
        this.setInputsInline(false);
      }
    };
  });

  // Tweens de câmera
  Blockly.Blocks['fnf_doTweenZoom'] = {
    init: function() {
      this.appendDummyInput().appendField('Animar zoom da câmera para');
      this.appendValueInput('TAG').setCheck('String').appendField('Tag:');
      this.appendDummyInput()
        .appendField('Câmera:')
        .appendField(new Blockly.FieldDropdown([
          ['Game', 'game'], ['HUD', 'hud'], ['Outra', 'other']
        ]), 'CAM');
      this.appendValueInput('VAL').setCheck('Number').appendField('Zoom alvo:');
      this.appendValueInput('DUR').setCheck('Number').appendField('Duração:');
      this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(120);
      this.setTooltip('Animar zoom da câmera.');
    }
  };

  // Tweens de notas
  const noteTweens = [
    ['fnf_noteTweenX', 'Animar posição X da nota', 'Valor alvo X:', 'Number', 'Animar posição X da nota (0-7)'],
    ['fnf_noteTweenY', 'Animar posição Y da nota', 'Valor alvo Y:', 'Number', 'Animar posição Y da nota'],
    ['fnf_noteTweenAngle', 'Animar ângulo da nota', 'Ângulo alvo:', 'Number', 'Animar rotação da nota'],
    ['fnf_noteTweenAlpha', 'Animar transparência da nota', 'Alpha alvo (0-1):', 'Number', 'Animar transparência da nota'],
    ['fnf_noteTweenDirection', 'Animar direção da nota', 'Direção alvo:', 'Number', 'Animar direção da nota']
  ];

  noteTweens.forEach(([type, title, valLabel, check, tooltip]) => {
    Blockly.Blocks[type] = {
      init: function() {
        this.appendDummyInput().appendField(title);
        this.appendValueInput('TAG').setCheck('String').appendField('Tag:');
        this.appendValueInput('NOTE').setCheck('Number').appendField('ID da nota (0-7):');
        this.appendValueInput('VAL').setCheck(check).appendField(valLabel);
        this.appendValueInput('DUR').setCheck('Number').appendField('Duração:');
        this.appendDummyInput()
          .appendField('Ease:')
          .appendField(new Blockly.FieldDropdown(easings), 'EASE');
        this.setPreviousStatement(true);
        this.setNextStatement(true);
        this.setColour(120);
        this.setTooltip(tooltip);
        this.setInputsInline(false);
      }
    };
  });

  // Utilitários de tween
  Blockly.Blocks['fnf_startTween'] = {
    init: function() {
      this.appendDummyInput().appendField('Iniciar Tween Avançado');
      this.appendValueInput('TAG').setCheck('String').appendField('Tag:');
      this.appendValueInput('OBJ').setCheck('String').appendField('Objeto:');
      this.appendValueInput('VALUES').setCheck('String').appendField('Valores (tabela Lua):');
      this.appendValueInput('DUR').setCheck('Number').appendField('Duração:');
      this.appendValueInput('OPTIONS').setCheck('String').appendField('Opções (opcional):');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(120);
      this.setTooltip('Inicia tween avançado com múltiplas propriedades.');
    }
  };

  Blockly.Blocks['fnf_cancelTween'] = {
    init: function() {
      this.appendValueInput('TAG').setCheck('String').appendField('Cancelar Tween');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(120);
      this.setTooltip('Cancela um tween pela tag.');
    }
  };
}