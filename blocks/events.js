// ========================
// 2. events.js (COMPLETO)
// ========================
export function registerEventBlocks(Blockly) {
  const events = [
    { type: 'fnf_onCreate', name: 'Quando a cena começar', tooltip: 'Executado UMA vez quando o script inicia, antes da contagem.' },
    { type: 'fnf_onBeatHit', name: 'A cada beat', tooltip: 'Executado a cada beat da música.' },
    { type: 'fnf_onStepHit', name: 'A cada step', tooltip: 'Executado a cada step (1/4 de beat).' },
    { type: 'fnf_onUpdate', name: 'A cada frame', args: [['elapsed', 'Number']], tooltip: 'Executado TODOS os frames (60x por segundo).' },
    { type: 'fnf_onTimerCompleted', name: 'onTimerCompleted', args: [['tag', 'String']], tooltip: 'Executado quando um timer termina.' },
    { type: 'fnf_onCountdownStarted', name: 'Quando a contagem começar', tooltip: 'Antes da música começar.' },
    { type: 'fnf_onSongStart', name: 'Quando a música começar', tooltip: 'Executado quando a música começa.' },
    { type: 'fnf_onEndSong', name: 'Quando a música terminar', tooltip: 'Retorne false para cancelar o fim.' },
    { type: 'fnf_onMoveCamera', name: 'Quando o foco da câmera mudar', args: [['focus', 'String']], tooltip: 'Câmera muda foco.' },
    { type: 'fnf_onTweenCompleted', name: 'Quando um Tween terminar', args: [['tag', 'String']], tooltip: 'Tween terminado.' },
    { type: 'fnf_onSoundFinished', name: 'Quando um Som terminar', args: [['tag', 'String']], tooltip: 'Som terminado.' },
    { type: 'fnf_goodNoteHit', name: 'goodNoteHit', args: [['id','Number'],['noteData','Number'],['noteType','String'],['isSustainNote','Boolean']], tooltip: 'Player acerta nota.' },
    { type: 'fnf_opponentNoteHit', name: 'opponentNoteHit', args: [['id','Number'],['noteData','Number'],['noteType','String'],['isSustainNote','Boolean']], tooltip: 'Oponente acerta nota.' },
    { type: 'fnf_noteMissPress', name: 'noteMissPress', args: [['direction','Number']], tooltip: 'Ghost miss.' },
    { type: 'fnf_noteMiss', name: 'noteMiss', args: [['id','Number'],['direction','Number'],['noteType','String'],['isSustainNote','Boolean']], tooltip: 'Player erra nota.' },
    { type: 'fnf_onCreatePost', name: 'Quando a cena terminar de ser criada', tooltip: 'Após tudo carregado.' },
    { type: 'fnf_onStartCountdown', name: 'Quando a contagem começar', tooltip: 'Contagem regressiva inicia.' },
    { type: 'fnf_onUpdatePost', name: 'onUpdatePost', args: [['elapsed','Number']], tooltip: 'Após todos os cálculos.' }
  ];

  events.forEach(evt => {
    Blockly.Blocks[evt.type] = {
      init: function() {
        this.appendDummyInput().appendField(evt.name);
        if (evt.args) evt.args.forEach(arg => this.appendDummyInput().appendField(`(${arg[0]})`));
        this.appendStatementInput('DO').setCheck(null);
        this.setColour(290);
        this.setTooltip(evt.tooltip);
        this.setDeletable(true);
      }
    };
  });

  // Bloco de evento do chart
  Blockly.Blocks['fnf_onEvent'] = {
    init: function() {
      this.appendDummyInput().appendField("Quando ocorrer um Evento do Chart");
      this.appendStatementInput("DO").setCheck(null);
      this.setColour(290);
      this.setTooltip('Executado quando um evento do chart é disparado.');
      this.setDeletable(true);
    }
  };

  // Argumentos de eventos
  const args = [
    ['fnf_arg_elapsed', '⏱ elapsed', 'Number', 'Tempo desde último frame.'],
    ['fnf_arg_timerTag', '🏷 tag (Timer)', 'String', 'Nome do timer que terminou.'],
    ['fnf_arg_focus', '📷 focus', 'String', '"boyfriend" ou "dad".'],
    ['fnf_arg_tweenTag', '🏷 tag (Tween)', 'String', 'Nome do tween.'],
    ['fnf_arg_soundTag', '🏷 tag (Som)', 'String', 'Nome do som.'],
    ['fnf_arg_noteId', '🎵 id (Nota)', 'Number', 'ID único da nota.'],
    ['fnf_arg_noteData', '🎵 noteData', 'Number', 'Direção da nota.'],
    ['fnf_arg_noteType', '🎵 noteType', 'String', 'Tipo da nota.'],
    ['fnf_arg_isSustainNote', '🎵 isSustainNote', 'Boolean', 'true se for nota hold.'],
    ['fnf_arg_direction', '⬅️ direction', 'Number', 'Direção da tecla.'],
    ['fnf_arg_eventName', '📝 eventName', 'String', 'Nome do evento do chart.'],
    ['fnf_arg_value1', '1️⃣ value1', 'String', 'Primeiro valor do evento.'],
    ['fnf_arg_value2', '2️⃣ value2', 'String', 'Segundo valor do evento.'],
    ['fnf_arg_strumTime', '⏰ strumTime', 'Number', 'Tempo da nota em ms.']
  ];

  args.forEach(([type, name, output, tooltip]) => {
    Blockly.Blocks[type] = {
      init: function() {
        this.appendDummyInput().appendField(name);
        this.setOutput(true, output);
        this.setColour(290);
        this.setTooltip(tooltip);
      }
    };
  });
  
  Blockly.Blocks['fnf_arg_loops'] = {
    init: function() {
      this.appendDummyInput().appendField('🔁 loops');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Número total de loops do timer.');
    }
  };
  
  Blockly.Blocks['fnf_arg_loopsLeft'] = {
    init: function() {
      this.appendDummyInput().appendField('⏳ loopsLeft');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Quantos loops faltam (0 = último).');
    }
  };
  
  Blockly.Blocks['fnf_event_arg_elapsed'] = {
    init: function () {
      this.appendDummyInput().appendField('elapsed (onUpdate)');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Tempo decorrido desde o último frame. Use apenas dentro de onUpdate.');
    }
  };
  
  Blockly.Blocks['fnf_event_arg_tag'] = {
    init: function () {
      this.appendDummyInput().appendField('tag (onTimerCompleted)');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Tag do timer. Use apenas dentro de onTimerCompleted.');
    }
  };
}