// Geradores Lua para os blocos FNF
export function registerLuaGenerators(Blockly) {
  Blockly.Lua.INDENT = '  ';
  
// ============================================
// DECLARAÇÃO AUTOMÁTICA DE VARIÁVEIS NO TOPO
// ============================================
Blockly.Lua.finish = function(code) {
  // Evitar recursão infinita
  if (this._finishing) return code;
  this._finishing = true;
  
  try {
    const workspace = Blockly.getMainWorkspace();
    if (!workspace) return code;
    
    const variables = workspace.getAllVariables();
    
    let definitions = '-- VARIÁVEIS DO PROJETO (Declaradas automaticamente)\n';
    
    if (variables.length > 0) {
      variables.forEach(v => {
        const varName = Blockly.Lua.nameDB_.getName(v.getId(), Blockly.VARIABLE_CATEGORY_NAME);
        definitions += `local ${varName} = 0\n`;
      });
      definitions += '\n';
    }
    
    return definitions + code;
  } finally {
    this._finishing = false;
  }
};

// Sobrescrever geradores padrão de variáveis do Blockly
Blockly.Lua.forBlock['variables_set'] = function(block) {
  const argument0 = Blockly.Lua.valueToCode(block, 'VALUE', Blockly.Lua.ORDER_NONE) || '0';
  const varName = Blockly.Lua.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return varName + ' = ' + argument0 + '\n';
};

Blockly.Lua.forBlock['variables_get'] = function(block) {
  const varName = Blockly.Lua.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return [varName, Blockly.Lua.ORDER_ATOMIC];
};


  // NOVO: gerador de eventos com mapeamento completo de argumentos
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

  ['fnf_onCreate', 'fnf_onBeatHit', 'fnf_onStepHit', 'fnf_onUpdate',
    'fnf_onTimerCompleted', 'fnf_onCountdownStarted', 'fnf_onSongStart',
    'fnf_onEndSong', 'fnf_onMoveCamera',
    'fnf_onTweenCompleted', 'fnf_onSoundFinished'
  ].forEach(t => {
    Blockly.Lua.forBlock[t] = eventGenerator;
  });

  // Adicione aos eventos existentes:
  ['fnf_goodNoteHit', 'fnf_opponentNoteHit', 'fnf_noteMissPress', 
   'fnf_noteMiss', 'fnf_onCreatePost', 'fnf_onStartCountdown', 'fnf_onUpdatePost'
  ].forEach(t => {
    Blockly.Lua.forBlock[t] = newEventGenerator;
  });

  Blockly.Lua.forBlock['fnf_makeLuaSprite'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const img = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
    return `makeLuaSprite(${tag}, ${img}, ${x}, ${y})\n`;
  };

  Blockly.Lua.forBlock['fnf_makeGraphic'] = function (block) {
      const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
      const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '256';
      const height = Blockly.Lua.valueToCode(block, 'HEIGHT', Blockly.Lua.ORDER_NONE) || '256';
      const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
      return `makeGraphic(${tag}, ${width}, ${height}, ${color})\n`;
    };

Blockly.Lua.forBlock['fnf_makeAnimatedLuaSprite'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const img = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';

  // Nome correto do field (igual ao bloco JavaScript)
  const sprType = block.getFieldValue('SPR_TYPE') || 'auto';

  return `fnf_makeAnimatedLuaSprite(${tag}, ${img}, ${x}, ${y}, '${sprType}')\n`;
};

  Blockly.Lua.forBlock['fnf_addLuaSprite'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const front = block.getFieldValue('FOREGROUND') === 'TRUE';
    return `addLuaSprite(${tag}, ${front})\n`;
  };

  Blockly.Lua.forBlock['fnf_scaleObject'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '1';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '1';
    return `scaleObject(${tag}, ${x}, ${y})\n`;
  };

  Blockly.Lua.forBlock['fnf_screenCenter'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const axis = block.getFieldValue('AXIS') || 'xy';
    return `screenCenter(${tag}, '${axis}')\n`;
  };

  Blockly.Lua.forBlock['fnf_setScrollFactor'] = function(block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '1';
    const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '1';
    return `setScrollFactor(${tag}, ${x}, ${y})\n`;
  };

  Blockly.Lua.forBlock['fnf_setObjectCamera'] = function(block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const camera = block.getFieldValue('CAMERA') || 'game';
    return `setObjectCamera(${tag}, '${camera}')\n`;
  };

  // EVENTO: onEvent
    Blockly.Lua.forBlock['fnf_onEvent'] = function (block) {
      const statement = Blockly.Lua.statementToCode(block, 'DO');
      return `function onEvent(name, value1, value2, strumTime)\n${statement}end\n\n`;
    };

  // NOVO: startTween
  Blockly.Lua.forBlock['fnf_startTween'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
    const values = Blockly.Lua.valueToCode(block, 'VALUES', Blockly.Lua.ORDER_NONE) || '{}';
    const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
    const options = Blockly.Lua.valueToCode(block, 'OPTIONS', Blockly.Lua.ORDER_NONE) || 'nil';
    return `startTween(${tag}, ${obj}, ${values}, ${dur}, ${options})\n`;
  };

// ========== GERADORES DE TWEEN - FORMATO LIMPO ==========

// Helper para gerar tags únicas quando não fornecidas
function getTweenTag(block, prefix) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE);
  if (tag && tag !== "''") {
    return tag;
  }
  // Gerar tag automática baseada no objeto
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || 'obj';
  const cleanObj = obj.replace(/['"]/g, '').substr(0, 10);
  return `'${prefix}_${cleanObj}_${Date.now().toString(36)}'`;
}

// 1. doTweenX
Blockly.Lua.forBlock['fnf_doTweenX_fn'] = function (block) {
  const tag = getTweenTag(block, 'x');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenX(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};

// 2. doTweenY
Blockly.Lua.forBlock['fnf_doTweenY_fn'] = function (block) {
  const tag = getTweenTag(block, 'y');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenY(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};

// 3. doTweenAngle
Blockly.Lua.forBlock['fnf_doTweenAngle_fn'] = function (block) {
  const tag = getTweenTag(block, 'angle');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenAngle(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};

// 4. doTweenAlpha
Blockly.Lua.forBlock['fnf_doTweenAlpha_fn'] = function (block) {
  const tag = getTweenTag(block, 'alpha');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenAlpha(${tag}, ${obj}, ${val}, ${dur}, '${ease}')\n`;
};

// 5. doTweenColor
Blockly.Lua.forBlock['fnf_doTweenColor_fn'] = function (block) {
  const tag = getTweenTag(block, 'color');
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  // Validar se é cor HEX ou nome
  let colorCode = val;
  if (!val.includes("'") && !val.includes('"')) {
    // Se não está entre aspas, adicionar
    if (val.startsWith('#')) {
      colorCode = `'${val}'`;
    } else {
      colorCode = `'${val}'`; // Nome da cor
    }
  }
  
  return `doTweenColor(${tag}, ${obj}, ${colorCode}, ${dur}, '${ease}')\n`;
};

// 6. doTweenZoom
Blockly.Lua.forBlock['fnf_doTweenZoom'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "'zoom_tween'";
  const cam = block.getFieldValue('CAM') || 'game';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `doTweenZoom(${tag}, '${cam}', ${val}, ${dur}, '${ease}')\n`;
};

Blockly.Lua.forBlock['fnf_startTween'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const obj = Blockly.Lua.valueToCode(block, 'OBJ', Blockly.Lua.ORDER_NONE) || "''";
  const values = Blockly.Lua.valueToCode(block, 'VALUES', Blockly.Lua.ORDER_NONE) || '{}';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const options = Blockly.Lua.valueToCode(block, 'OPTIONS', Blockly.Lua.ORDER_NONE) || 'nil';
  
  return `startTween(${tag}, ${obj}, ${values}, ${dur}, ${options})\n`;
};

Blockly.Lua.forBlock['fnf_cancelTween'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `cancelTween(${tag})\n`;
};

// Helper para noteTweens
function getNoteTweenTag(block, prefix) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE);
  if (tag && tag !== "''") {
    return tag;
  }
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  return `'note_${prefix}_${note}_${Date.now().toString(36).slice(-5)}'`;
}

// 7. noteTweenX
Blockly.Lua.forBlock['fnf_noteTweenX'] = function (block) {
  const tag = getNoteTweenTag(block, 'x');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenX(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

// 8. noteTweenY
Blockly.Lua.forBlock['fnf_noteTweenY'] = function (block) {
  const tag = getNoteTweenTag(block, 'y');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenY(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

// 9. noteTweenAngle
Blockly.Lua.forBlock['fnf_noteTweenAngle'] = function (block) {
  const tag = getNoteTweenTag(block, 'angle');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenAngle(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

// 10. noteTweenAlpha
Blockly.Lua.forBlock['fnf_noteTweenAlpha'] = function (block) {
  const tag = getNoteTweenTag(block, 'alpha');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenAlpha(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

// 11. noteTweenDirection
Blockly.Lua.forBlock['fnf_noteTweenDirection'] = function (block) {
  const tag = getNoteTweenTag(block, 'dir');
  const note = Blockly.Lua.valueToCode(block, 'NOTE', Blockly.Lua.ORDER_NONE) || '0';
  const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
  const dur = Blockly.Lua.valueToCode(block, 'DUR', Blockly.Lua.ORDER_NONE) || '1';
  const ease = block.getFieldValue('EASE') || 'linear';
  
  return `noteTweenDirection(${tag}, ${note}, ${val}, ${dur}, '${ease}')\n`;
};

  // Score & Health
  Blockly.Lua.forBlock['fnf_setHealth'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setHealth(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_addHealth'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0.1';
    return `addHealth(${val})\n`;
  };


  Blockly.Lua.forBlock['fnf_setHealth'] = function (block) {
    const value = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setHealth(${value})\n`;
  };


  Blockly.Lua.forBlock['fnf_addScore'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '10';
    return `addScore(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setScore'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setScore(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_addMisses'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `addMisses(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setMisses'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setMisses(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_getHealth'] = function () {
    return ['getHealth()', Blockly.Lua.ORDER_ATOMIC];
  };

  // NOVOS: score/rating helpers
  Blockly.Lua.forBlock['fnf_addHits'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `addHits(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setHits'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setHits(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setRatingPercent'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setRatingPercent(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setRatingName'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "''";
    return `setRatingName(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_setRatingFC'] = function (block) {
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "''";
    return `setRatingFC(${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_updateScoreText'] = function () {
    return 'updateScoreText()\n';
  };

  // NOVO: runTimer
  Blockly.Lua.forBlock['fnf_runTimer'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const time = Blockly.Lua.valueToCode(block, 'TIME', Blockly.Lua.ORDER_NONE) || '1';
    const loops = Blockly.Lua.valueToCode(block, 'LOOPS', Blockly.Lua.ORDER_NONE) || '1';
    return `runTimer(${tag}, ${time}, ${loops})\n`;
  };
  
  // NOVO: cancelTimer
  Blockly.Lua.forBlock['fnf_cancelTimer'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `cancelTimer(${tag})\n`;
  };

  // Argumentos de eventos (blocos antigos)
  Blockly.Lua.forBlock['fnf_event_arg_elapsed'] = function () {
    return ['elapsed', Blockly.Lua.ORDER_ATOMIC];
  };

  Blockly.Lua.forBlock['fnf_event_arg_tag'] = function () {
    return ['tag', Blockly.Lua.ORDER_ATOMIC];
  };

  // NOVO: Geradores simples para os novos blocos de argumentos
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

  // ==========================================================
  // GERADORES AUTOMÁTICOS DE VARIÁVEIS
  // ==========================================================
  const psychVarsList = [
    // Song Info
    'songName', 'bpm', 'songLength', 'scrollSpeed',
    
    // Timing
    'curStep', 'curDecBeat', 'curDecStep', 'crochet', 'stepCrochet',
    
    // Section Info
    'curSection', 'mustHitSection', 'altAnim', 'gfSection',
    
    // Score & Stats
    'score', 'misses', 'hits', 'combo', 'rating', 'ratingName', 'ratingFC', 'deaths',
    
    // Characters
    'boyfriendName', 'dadName', 'gfName', 
    'defaultBoyfriendX', 'defaultBoyfriendY', 'defaultOpponentX', 'defaultOpponentY', 'defaultGirlfriendX', 'defaultGirlfriendY',
    
    // Gameplay Modifiers
    'playbackRate', 'healthGainMult', 'healthLossMult', 'instakillOnMiss', 'practice', 'botPlay',
    
    // Chart Info
    'curStage', 'difficulty', 'difficultyName', 'isStoryMode', 'weekRaw', 'week',
    
    // Game State
    'startedCountdown', 'seenCutscene', 'inGameOver',
    
    // Screen
    'screenWidth', 'screenHeight',
    
    // Settings (ClientPrefs)
    'downscroll', 'middlescroll', 'ghostTapping', 'hideHud', 'flashingLights', 'cameraZoomOnBeat', 'healthBarAlpha', 'lowQuality', 'framerate'
  ];

  psychVarsList.forEach(varName => {
    const key = `fnf_var_${varName}`;
    Blockly.Lua.forBlock[key] = function () {
      return [varName, Blockly.Lua.ORDER_ATOMIC];
    };
  });

  // ==========================================================
  // OPERADORES LUA ESPECÍFICOS
  // ==========================================================

// Gerador para juntar texto
Blockly.Lua.forBlock['fnf_text_join'] = function(block) {
  const parts = [];
  
  // Coletar todos os inputs
  for (let i = 0; i < block.itemCount_; i++) {
    const value = Blockly.Lua.valueToCode(block, 'ADD' + i, Blockly.Lua.ORDER_RELATIONAL) || "''";
    parts.push(value);
  }
  
  // Juntar com ..
  const code = parts.join(' .. ');
  return [code, Blockly.Lua.ORDER_RELATIONAL];
};

  Blockly.Lua.forBlock['fnf_lua_neq'] = function (block) {
    const a = Blockly.Lua.valueToCode(block, 'A', Blockly.Lua.ORDER_RELATIONAL) || '0';
    const b = Blockly.Lua.valueToCode(block, 'B', Blockly.Lua.ORDER_RELATIONAL) || '0';
    const code = `${a} ~= ${b}`;
    return [code, Blockly.Lua.ORDER_RELATIONAL];
  };

  // ==========================================================
  // GERADORES DE FUNÇÕES CUSTOMIZADAS
  // ==========================================================
  
  Blockly.Lua.forBlock['fnf_custom_function_def'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const params = block.getFieldValue('PARAMS') || '';
    const body = Blockly.Lua.statementToCode(block, 'BODY');
    const returnValue = Blockly.Lua.valueToCode(block, 'RETURN', Blockly.Lua.ORDER_NONE);
    
    let code = `function ${funcName}(${params})\n`;
    code += body;
    
    if (returnValue) {
      code += `  return ${returnValue}\n`;
    }
    
    code += 'end\n\n';
    return code;
  };

  Blockly.Lua.forBlock['fnf_custom_function_call'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const args = Blockly.Lua.valueToCode(block, 'ARGS', Blockly.Lua.ORDER_NONE) || '';
    return `${funcName}(${args})\n`;
  };

  Blockly.Lua.forBlock['fnf_custom_function_call_return'] = function (block) {
    const funcName = block.getFieldValue('FUNC_NAME') || 'myFunction';
    const args = Blockly.Lua.valueToCode(block, 'ARGS', Blockly.Lua.ORDER_NONE) || '';
    return [`${funcName}(${args})`, Blockly.Lua.ORDER_ATOMIC];
  };

  // ==========================================================
  // GERADOR DE ARGUMENTOS MÚLTIPLOS
  // ==========================================================
  
  Blockly.Lua.forBlock['fnf_args_join'] = function (block) {
    const arg1 = Blockly.Lua.valueToCode(block, 'ARG1', Blockly.Lua.ORDER_NONE) || '';
    const arg2 = Blockly.Lua.valueToCode(block, 'ARG2', Blockly.Lua.ORDER_NONE) || '';
    const arg3 = Blockly.Lua.valueToCode(block, 'ARG3', Blockly.Lua.ORDER_NONE) || '';
    
    const args = [arg1, arg2, arg3].filter(a => a !== '').join(', ');
    return [args, Blockly.Lua.ORDER_ATOMIC];
  };
  
  Blockly.Lua.forBlock['fnf_args_mutator'] = function(block) {
  const args = [];
  for (let i = 0; i < block.itemCount_; i++) {
    const arg = Blockly.Lua.valueToCode(block, 'ARG' + i, Blockly.Lua.ORDER_NONE);
    if (arg) args.push(arg);
  }
  return [args.join(', '), Blockly.Lua.ORDER_ATOMIC];
};

// ==========================================================
// ÁUDIO
// ==========================================================
Blockly.Lua.forBlock['fnf_playSound'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const vol = Blockly.Lua.valueToCode(block, 'VOLUME', Blockly.Lua.ORDER_NONE) || '1';
  const pitch = Blockly.Lua.valueToCode(block, 'PITCH', Blockly.Lua.ORDER_NONE) || 'nil';
  return `playSound(${tag}, ${vol}, ${pitch})\n`;
};

Blockly.Lua.forBlock['fnf_stopSound'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `stopSound(${tag})\n`;
};

// ==========================================================
// CÂMERA
// ==========================================================
Blockly.Lua.forBlock['fnf_cameraShake'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const intensity = Blockly.Lua.valueToCode(block, 'INTENSITY', Blockly.Lua.ORDER_NONE) || '0.05';
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  return `cameraShake('${cam}', ${intensity}, ${duration})\n`;
};

Blockly.Lua.forBlock['fnf_cameraFlash'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `cameraFlash('${cam}', ${color}, ${duration}, ${forced})\n`;
};

Blockly.Lua.forBlock['fnf_cameraFade'] = function (block) {
  const cam = block.getFieldValue('CAM') || 'game';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'000000'";
  const duration = Blockly.Lua.valueToCode(block, 'DURATION', Blockly.Lua.ORDER_NONE) || '1';
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `cameraFade('${cam}', ${color}, ${duration}, ${forced})\n`;
};

// ==========================================================
// ANIMAÇÕES
// ==========================================================
Blockly.Lua.forBlock['fnf_addAnimationByPrefix'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const prefix = Blockly.Lua.valueToCode(block, 'PREFIX', Blockly.Lua.ORDER_NONE) || "''";
  const framerate = Blockly.Lua.valueToCode(block, 'FRAMERATE', Blockly.Lua.ORDER_NONE) || '24';
  const loop = block.getFieldValue('LOOP') === 'TRUE';
  return `addAnimationByPrefix(${tag}, ${name}, ${prefix}, ${framerate}, ${loop})\n`;
};

Blockly.Lua.forBlock['fnf_playAnim'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const forced = block.getFieldValue('FORCED') === 'TRUE';
  return `playAnim(${tag}, ${name}, ${forced})\n`;
};

Blockly.Lua.forBlock['fnf_addOffset'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const anim = Blockly.Lua.valueToCode(block, 'ANIM', Blockly.Lua.ORDER_NONE) || "''";
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `addOffset(${tag}, ${anim}, ${x}, ${y})\n`;
};

Blockly.Lua.forBlock['fnf_loadFrames'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const image = Blockly.Lua.valueToCode(block, 'IMAGE', Blockly.Lua.ORDER_NONE) || "''";
  const type = block.getFieldValue('TYPE') || 'auto';
  return `loadFrames(${tag}, ${image}, '${type}')\n`;
};

// ==========================================================
// PERSONAGENS
// ==========================================================
Blockly.Lua.forBlock['fnf_characterDance'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return `characterDance('${char}')\n`;
};

Blockly.Lua.forBlock['fnf_setCharacterX'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  return `setCharacterX('${char}', ${x})\n`;
};

Blockly.Lua.forBlock['fnf_setCharacterY'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `setCharacterY('${char}', ${y})\n`;
};

Blockly.Lua.forBlock['fnf_getCharacterX'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return [`getCharacterX('${char}')`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_getCharacterY'] = function (block) {
  const char = block.getFieldValue('CHAR') || 'boyfriend';
  return [`getCharacterY('${char}')`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_character_id'] = function (block) {
  const char = block.getFieldValue('CHAR');
  return [`"${char}"`, Blockly.Lua.ORDER_ATOMIC];
};

// ==========================================================
// GAMEPLAY
// ==========================================================
Blockly.Lua.forBlock['fnf_triggerEvent'] = function (block) {
  const name = Blockly.Lua.valueToCode(block, 'NAME', Blockly.Lua.ORDER_NONE) || "''";
  const val1 = Blockly.Lua.valueToCode(block, 'VALUE1', Blockly.Lua.ORDER_NONE) || "''";
  const val2 = Blockly.Lua.valueToCode(block, 'VALUE2', Blockly.Lua.ORDER_NONE) || "''";
  return `triggerEvent(${name}, ${val1}, ${val2})\n`;
};

// ==========================================================
// TEXTO (HUD)
// ==========================================================
Blockly.Lua.forBlock['fnf_makeLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const text = Blockly.Lua.valueToCode(block, 'TEXT', Blockly.Lua.ORDER_NONE) || "''";
  const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '0';
  const x = Blockly.Lua.valueToCode(block, 'X', Blockly.Lua.ORDER_NONE) || '0';
  const y = Blockly.Lua.valueToCode(block, 'Y', Blockly.Lua.ORDER_NONE) || '0';
  return `makeLuaText(${tag}, ${text}, ${width}, ${x}, ${y})\n`;
};

Blockly.Lua.forBlock['fnf_addLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `addLuaText(${tag})\n`;
};

Blockly.Lua.forBlock['fnf_removeLuaText'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return `removeLuaText(${tag})\n`;
};

Blockly.Lua.forBlock['fnf_setTextString'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const text = Blockly.Lua.valueToCode(block, 'TEXT', Blockly.Lua.ORDER_NONE) || "''";
  return `setTextString(${tag}, ${text})\n`;
};

Blockly.Lua.forBlock['fnf_setTextSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const size = Blockly.Lua.valueToCode(block, 'SIZE', Blockly.Lua.ORDER_NONE) || '20';
  return `setTextSize(${tag}, ${size})\n`;
};

Blockly.Lua.forBlock['fnf_setTextWidth'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const width = Blockly.Lua.valueToCode(block, 'WIDTH', Blockly.Lua.ORDER_NONE) || '0';
  return `setTextWidth(${tag}, ${width})\n`;
};

Blockly.Lua.forBlock['fnf_setTextHeight'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const height = Blockly.Lua.valueToCode(block, 'HEIGHT', Blockly.Lua.ORDER_NONE) || '0';
  return `setTextHeight(${tag}, ${height})\n`;
};

Blockly.Lua.forBlock['fnf_setTextAutoSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const auto = block.getFieldValue('AUTO') === 'TRUE';
  return `setTextAutoSize(${tag}, ${auto})\n`;
};

Blockly.Lua.forBlock['fnf_setTextBorder'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const size = Blockly.Lua.valueToCode(block, 'SIZE', Blockly.Lua.ORDER_NONE) || '1';
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'000000'";
  return `setTextBorder(${tag}, ${size}, ${color})\n`;
};

Blockly.Lua.forBlock['fnf_setTextColor'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const color = Blockly.Lua.valueToCode(block, 'COLOR', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
  return `setTextColor(${tag}, ${color})\n`;
};

Blockly.Lua.forBlock['fnf_setTextFont'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const font = Blockly.Lua.valueToCode(block, 'FONT', Blockly.Lua.ORDER_NONE) || "''";
  return `setTextFont(${tag}, ${font})\n`;
};

Blockly.Lua.forBlock['fnf_setTextItalic'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const italic = block.getFieldValue('ITALIC') === 'TRUE';
  return `setTextItalic(${tag}, ${italic})\n`;
};

Blockly.Lua.forBlock['fnf_setTextAlignment'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  const align = block.getFieldValue('ALIGN') || 'left';
  return `setTextAlignment(${tag}, '${align}')\n`;
};

Blockly.Lua.forBlock['fnf_getTextString'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextString(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_getTextSize'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextSize(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_getTextFont'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextFont(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_getTextWidth'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`getTextWidth(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

Blockly.Lua.forBlock['fnf_luaTextExists'] = function (block) {
  const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
  return [`luaTextExists(${tag})`, Blockly.Lua.ORDER_ATOMIC];
};

// ==========================================================
// UTILITÁRIOS E HELPERS (FALTANDO)
// ==========================================================

// debugPrint
Blockly.Lua.forBlock['fnf_debugPrint'] = function (block) {
  const msg = Blockly.Lua.valueToCode(block, 'MSG', Blockly.Lua.ORDER_NONE) || "''";
  return `debugPrint(${msg})\n`;
};

// curStep (já existe como variável, mas também pode ser usado como bloco individual)
Blockly.Lua.forBlock['fnf_curStep'] = function () {
  return ['curStep', Blockly.Lua.ORDER_ATOMIC];
};

// curBeat (já existe como variável, mas também pode ser usado como bloco individual)
Blockly.Lua.forBlock['fnf_curBeat'] = function () {
  return ['curBeat', Blockly.Lua.ORDER_ATOMIC];
};

// return (para eventos e funções)
Blockly.Lua.forBlock['fnf_return'] = function (block) {
  const value = Blockly.Lua.valueToCode(block, 'VALUE', Blockly.Lua.ORDER_NONE) || 'nil';
  return `return ${value}\n`;
};

  // ==========================================================
  // GERADORES DE PROPRIEDADES SIMPLIFICADOS (NOVO)
  // ==========================================================

  Blockly.Lua.forBlock['fnf_prop_setX'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    // Gera: setProperty(tag .. '.x', valor)
    return `setProperty(${tag} .. '.x', ${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_prop_setY'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '0';
    return `setProperty(${tag} .. '.y', ${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_prop_setAlpha'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || '1';
    return `setProperty(${tag} .. '.alpha', ${val})\n`;
  };

  Blockly.Lua.forBlock['fnf_prop_setColor'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    const val = Blockly.Lua.valueToCode(block, 'VAL', Blockly.Lua.ORDER_NONE) || "'FFFFFF'";
    // Gera: setProperty(tag .. '.color', getColorFromHex(hex))
    return `setProperty(${tag} .. '.color', getColorFromHex(${val}))\n`;
  };

  Blockly.Lua.forBlock['fnf_prop_show'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `setProperty(${tag} .. '.visible', true)\n`;
  };

  Blockly.Lua.forBlock['fnf_prop_hide'] = function (block) {
    const tag = Blockly.Lua.valueToCode(block, 'TAG', Blockly.Lua.ORDER_NONE) || "''";
    return `setProperty(${tag} .. '.visible', false)\n`;
  };

}