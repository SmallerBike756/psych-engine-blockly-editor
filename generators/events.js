export function registerEvents(Blockly) {

// 1. Gerador de eventos antigos
const eventGenerator = function (block) {
    const statement = Blockly.Lua.statementToCode(block, 'DO');
    const type = block.type.replace('fnf_', '');

    const argsMap = {
      onUpdate: 'elapsed',
      onTimerCompleted: 'tag, loops, loopsLeft',
      onMoveCamera: 'focus',
      onTweenCompleted: 'tag',
      onSoundFinished: 'tag'
    };

    const args = argsMap[type] || '';
    return `function ${type}(${args})\n${statement}end\n\n`;
  };

// 2. Gerador de eventos novos  
const newEventGenerator = function (block) {
    const statement = Blockly.Lua.statementToCode(block, 'DO');
    const type = block.type.replace('fnf_', '');
  
    const argsMap = {
      goodNoteHit: 'id, noteData, noteType, isSustainNote',
      opponentNoteHit: 'id, noteData, noteType, isSustainNote',
      noteMissPress: 'direction',
      noteMiss: 'id, direction, noteType, isSustainNote',
      onCreatePost: '',
      onStartCountdown: '',
      onUpdatePost: 'elapsed'
    };
  
    const args = argsMap[type] || '';
    return `function ${type}(${args})\n${statement}end\n\n`;
  };

// 3. Registro dos eventos antigos
['fnf_onCreate', 'fnf_onBeatHit', 'fnf_onStepHit', 'fnf_onUpdate',
    'fnf_onTimerCompleted', 'fnf_onCountdownStarted', 'fnf_onSongStart',
    'fnf_onEndSong', 'fnf_onMoveCamera',
    'fnf_onTweenCompleted', 'fnf_onSoundFinished'
].forEach(t => {
    Blockly.Lua.forBlock[t] = eventGenerator;
});

// 4. Registro dos eventos novos
['fnf_goodNoteHit', 'fnf_opponentNoteHit', 'fnf_noteMissPress', 
   'fnf_noteMiss', 'fnf_onCreatePost', 'fnf_onStartCountdown', 'fnf_onUpdatePost'
].forEach(t => {
    Blockly.Lua.forBlock[t] = newEventGenerator;
  });

// 5. Evento onEvent
Blockly.Lua.forBlock['fnf_onEvent'] = function (block) {
      const statement = Blockly.Lua.statementToCode(block, 'DO');
      return `function onEvent(name, value1, value2, strumTime)\n${statement}end\n\n`;
    };

// 6. TODOS os blocos de argumentos:
Blockly.Lua.forBlock['fnf_event_arg_elapsed'] = function () {
    return ['elapsed', Blockly.Lua.ORDER_ATOMIC];
  };
Blockly.Lua.forBlock['fnf_event_arg_tag'] = function () {
    return ['tag', Blockly.Lua.ORDER_ATOMIC];
  };
Blockly.Lua.forBlock['fnf_arg_elapsed'] = () => ['elapsed', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_strumTime'] = () => ['strumTime', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_timerTag'] = () => ['tag', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_loops'] = () => ['loops', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_loopsLeft'] = () => ['loopsLeft', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_eventName'] = () => ['name', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_value1'] = () => ['value1', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_value2'] = () => ['value2', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_noteId'] = () => ['id', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_noteData'] = () => ['noteData', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_noteType'] = () => ['noteType', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_isSustainNote'] = () => ['isSustainNote', Blockly.Lua.ORDER_ATOMIC];
Blockly.Lua.forBlock['fnf_arg_direction'] = () => ['direction', Blockly.Lua.ORDER_ATOMIC];

}