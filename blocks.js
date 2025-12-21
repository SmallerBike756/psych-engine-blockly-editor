// Definição dos blocos customizados FNF Psych
export function registerFnfBlocks(Blockly) {
  // Eventos
  const events = [
    { 
      type: 'fnf_onCreate', 
      name: 'Quando a cena começar',
      tooltip: 'Executado UMA vez quando o script inicia, antes da contagem. Use para criar sprites e configurar seu mod.'
    },
    { 
      type: 'fnf_onBeatHit', 
      name: 'A cada beat (batida da música)',
      tooltip: 'Executado a cada beat da música (4 steps = 1 beat). Ideal para animações e efeitos rítmicos.'
    },
    { 
      type: 'fnf_onStepHit', 
      name: 'A cada step da música',
      tooltip: 'Executado a cada step (1/4 de beat). Mais preciso que onBeatHit para timing.'
    },
    { 
      type: 'fnf_onUpdate', 
      name: 'A cada frame (Update)', 
      args: [['elapsed', 'Number']],
      tooltip: 'Executado TODOS os frames (60x por segundo). Use para movimento constante. CUIDADO: pode causar lag se mal usado!'
    },
    { 
      type: 'fnf_onTimerCompleted', 
      name: 'onTimerCompleted', 
      args: [['tag', 'String']],
      tooltip: 'Executado quando um timer criado com runTimer() termina. Use o argumento "tag" para identificar qual timer.'
    },
    { 
      type: 'fnf_onCountdownStarted', 
      name: 'Quando a contagem regressiva começar',
      tooltip: 'Executado quando a contagem "3, 2, 1, GO!" inicia, antes da música começar.'
    },
    { 
      type: 'fnf_onSongStart', 
      name: 'Quando a música começar',
      tooltip: 'Executado quando a música começa de verdade (após a contagem).'
    },
    { 
      type: 'fnf_onEndSong', 
      name: 'Quando a música terminar',
      tooltip: 'Executado quando a música termina. Retorne false para cancelar o fim da música.'
    },
    { 
      type: 'fnf_onMoveCamera', 
      name: 'Quando o foco da câmera mudar', 
      args: [['focus', 'String']],
      tooltip: 'Executado quando a câmera muda de foco. O argumento "focus" pode ser "boyfriend" ou "dad".'
    },
    { 
      type: 'fnf_onTweenCompleted', 
      name: 'Quando um Tween terminar', 
      args: [['tag', 'String']],
      tooltip: 'Executado quando um tween criado com doTween termina. Use "tag" para identificar qual tween.'
    },
    { 
      type: 'fnf_onSoundFinished', 
      name: 'Quando um Som terminar', 
      args: [['tag', 'String']],
      tooltip: 'Executado quando um som tocado com playSound() termina. Use "tag" para identificar qual som.'
    },
    { 
      type: 'fnf_goodNoteHit', 
      name: 'goodNoteHit', 
      args: [
        ['id', 'Number'],
        ['noteData', 'Number'],
        ['noteType', 'String'],
        ['isSustainNote', 'Boolean']
      ],
      tooltip: 'Executado quando o PLAYER acerta uma nota (após os cálculos). Use os argumentos para identificar a nota.'
    },
    { 
      type: 'fnf_opponentNoteHit', 
      name: 'opponentNoteHit', 
      args: [
        ['id', 'Number'],
        ['noteData', 'Number'],
        ['noteType', 'String'],
        ['isSustainNote', 'Boolean']
      ],
      tooltip: 'Executado quando o OPONENTE acerta uma nota (após os cálculos). Use os argumentos para identificar a nota.'
    },
    { 
      type: 'fnf_noteMissPress', 
      name: 'noteMissPress', 
      args: [['direction', 'Number']],
      tooltip: 'Executado quando o player aperta uma tecla mas não há nota para acertar (ghost miss). direction: 0=Left, 1=Down, 2=Up, 3=Right'
    },
    { 
      type: 'fnf_noteMiss', 
      name: 'noteMiss', 
      args: [
        ['id', 'Number'],
        ['direction', 'Number'],
        ['noteType', 'String'],
        ['isSustainNote', 'Boolean']
      ],
      tooltip: 'Executado quando o player erra uma nota por deixá-la passar. Use os argumentos para identificar a nota.'
    },
    { 
      type: 'fnf_onCreatePost', 
      name: 'Quando a cena terminar de ser criada',
      tooltip: 'Executado no FINAL do onCreate, após tudo estar carregado. Use para ajustes finais.'
    },
    { 
      type: 'fnf_onStartCountdown', 
      name: 'Quando a contagem começar',
      tooltip: 'Executado quando a contagem regressiva inicia. Retorne Function_Stop para cancelar.'
    },
    { 
      type: 'fnf_onUpdatePost', 
      name: 'onUpdatePost', 
      args: [['elapsed', 'Number']],
      tooltip: 'Executado no FINAL do onUpdate, após todos os cálculos. Também é chamado durante game over.'
    }
  ];

  events.forEach(evt => {
    Blockly.Blocks[evt.type] = {
      init: function () {
        this.appendDummyInput().appendField(evt.name);
        if (evt.args) {
          evt.args.forEach(arg => {
            this.appendDummyInput().appendField(`(${arg[0]})`);
          });
        }
        this.appendStatementInput('DO').setCheck(null);
        this.setColour(290);
        this.setTooltip(evt.tooltip);
        this.setDeletable(true);
      }
    };
  });

// Adicione esta definição junto com os outros blocos de argumentos
Blockly.Blocks['fnf_arg_strumTime'] = {
  init: function () {
    this.appendDummyInput().appendField('⏰ strumTime');
    this.setOutput(true, 'Number');
    this.setColour(290);
    this.setTooltip('Tempo da nota que disparou o evento (em milissegundos). Use dentro de onEvent.');
  }
};

  Blockly.Blocks['fnf_onEvent'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("Quando ocorrer um Evento do Chart");
        
        this.appendStatementInput("DO")
          .setCheck(null);
        
        this.setColour(290);
        this.setTooltip('Executado quando um evento do chart é disparado. Use os blocos de argumentos (eventName, value1, value2, strumTime) para acessar os valores.');
        this.setDeletable(true);
      }
    };

  // ==========================================================
  // FUNÇÕES CUSTOMIZADAS
  // ==========================================================
  
  Blockly.Blocks['fnf_custom_function_def'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('🔧 Função')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendDummyInput()
        .appendField('Parâmetros (separados por vírgula):')
        .appendField(new Blockly.FieldTextInput('param1, param2'), 'PARAMS');
      this.appendStatementInput('BODY')
        .setCheck(null)
        .appendField('Fazer:');
      this.appendValueInput('RETURN')
        .setCheck(null)
        .appendField('Retornar (opcional):');
      this.setColour(290);
      this.setTooltip('Define uma função reutilizável. Ex: function calcularDano(vida, ataque) ... end');
      this.setDeletable(true);
    }
  };

  Blockly.Blocks['fnf_custom_function_call'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Chamar')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendValueInput('ARGS')
        .setCheck(null)
        .appendField('Argumentos:');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(290);
      this.setTooltip('Executa uma função que você definiu. Use o bloco "Juntar Args" para passar múltiplos argumentos.');
    }
  };

  Blockly.Blocks['fnf_custom_function_call_return'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Resultado de')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendValueInput('ARGS')
        .setCheck(null)
        .appendField('com args:');
      this.setOutput(true, null);
      this.setColour(290);
      this.setTooltip('Chama função e retorna o valor. Use quando a função tem "return".');
    }
  };

  // ==========================================================
  // HELPERS PARA MÚLTIPLOS ARGUMENTOS
  // ==========================================================
  
  Blockly.Blocks['fnf_args_join'] = {
    init: function () {
      this.appendValueInput('ARG1')
        .setCheck(null)
        .appendField('Arg 1:');
      this.appendValueInput('ARG2')
        .setCheck(null)
        .appendField('Arg 2:');
      this.appendValueInput('ARG3')
        .setCheck(null)
        .appendField('Arg 3:');
      this.setOutput(true, 'Array');
      this.setColour(210);
      this.setTooltip('Junta até 3 argumentos para passar a uma função. Ex: chamarFuncao(arg1, arg2, arg3)');
      this.setInputsInline(false);
    }
  };
  
  Blockly.Blocks['fnf_args_mutator'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('📦 Argumentos');
      this.appendValueInput('ARG0')
        .setCheck(null)
        .appendField('1:');
      this.setOutput(true, 'Array');
      this.setColour(210);
      this.setTooltip('Argumentos múltiplos para funções. Clique no ícone de engrenagem para adicionar mais.');
      this.itemCount_ = 1;
      
      // Usar extensão de mutator moderna
      this.setMutator(new Blockly.icons.MutatorIcon(['arg_item'], this));
    },
    
    mutationToDom: function() {
      const container = Blockly.utils.xml.createElement('mutation');
      container.setAttribute('items', this.itemCount_);
      return container;
    },
    
    domToMutation: function(xmlElement) {
      this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10) || 1;
      this.updateShape_();
    },
    
    decompose: function(workspace) {
      const containerBlock = workspace.newBlock('args_container');
      containerBlock.initSvg();
      let connection = containerBlock.getInput('STACK').connection;
      
      for (let i = 0; i < this.itemCount_; i++) {
        const itemBlock = workspace.newBlock('arg_item');
        itemBlock.initSvg();
        connection.connect(itemBlock.previousConnection);
        connection = itemBlock.nextConnection;
      }
      return containerBlock;
    },
    
    compose: function(containerBlock) {
      let itemBlock = containerBlock.getInputTargetBlock('STACK');
      const connections = [];
      
      // Salvar conexões existentes
      for (let i = 0; i < this.itemCount_; i++) {
        const input = this.getInput('ARG' + i);
        if (input && input.connection && input.connection.targetConnection) {
          connections[i] = input.connection.targetConnection;
        }
      }
      
      // Contar novos itens
      let newCount = 0;
      while (itemBlock && itemBlock.type === 'arg_item') {
        newCount++;
        itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
      }
      
      this.itemCount_ = newCount || 1;
      this.updateShape_();
      
      // Reconectar blocos
      for (let i = 0; i < connections.length && i < this.itemCount_; i++) {
        if (connections[i]) {
          const input = this.getInput('ARG' + i);
          if (input) {
            Blockly.Mutator.reconnect(connections[i], this, 'ARG' + i);
          }
        }
      }
    },
    
    saveConnections: function(containerBlock) {
      let itemBlock = containerBlock.getInputTargetBlock('STACK');
      let i = 0;
      while (itemBlock) {
        const input = this.getInput('ARG' + i);
        itemBlock.valueConnection_ = input && input.connection.targetConnection;
        itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
        i++;
      }
    },
    
    updateShape_: function() {
      // Remover inputs antigos
      let i = 0;
      while (this.getInput('ARG' + i)) {
        this.removeInput('ARG' + i);
        i++;
      }
      
      // Adicionar novos inputs
      for (let i = 0; i < this.itemCount_; i++) {
        this.appendValueInput('ARG' + i)
          .setCheck(null)
          .appendField((i + 1) + ':');
      }
    }
  };

  // Blocos auxiliares para o mutator
  Blockly.Blocks['args_container'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('Configurar argumentos');
      this.appendStatementInput('STACK');
      this.setColour(210);
    }
  };
  
  Blockly.Blocks['arg_item'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('argumento');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(210);
    }
  };

  // Bloco de retorno (para eventos e funções)
  Blockly.Blocks['fnf_return'] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck(null)
        .appendField('return');
      this.setPreviousStatement(true);
      this.setColour(290);
      this.setTooltip('Retorna um valor da função/evento atual. Ex: use em onEndSong para retornar false e cancelar o fim da música.');
    }
  };

    // Blocos de argumentos de eventos (legado)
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

  // Sprites
  Blockly.Blocks["fnf_makeLuaSprite"] = {
    init: function () {
  
      this.appendDummyInput()
        .appendField("Criar Sprite");
  
      this.appendValueInput("TAG")
        .setCheck("String")
        .appendField("tag:");
  
      this.appendValueInput("IMAGE")
        .setCheck("String")
        .appendField("imagem(Opcional):");
  
      this.appendValueInput("X")
        .setCheck("Number")
        .appendField("X(Opcional):");
  
      this.appendValueInput("Y")
        .setCheck("Number")
        .appendField("Y(Opcional):");
  
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
  
      this.setColour(160);
  
      this.setTooltip("Cria sprite estático na memória (ainda invisível). Posição em pixels.");
      this.setHelpUrl("https://shadowmario.github.io/psychengine.lua/pages/spritesheet.html#makeLuaSprite");
    }
  };

  Blockly.Blocks['fnf_makeGraphic'] = {
      init: function () {
        this.appendDummyInput()
          .appendField("Criar Gráfico Sólido");
    
        this.appendValueInput("TAG")
          .setCheck("String")
          .appendField("tag:");
    
        this.appendValueInput("WIDTH")
          .setCheck("Number")
          .appendField("Largura:");
    
        this.appendValueInput("HEIGHT")
          .setCheck("Number")
          .appendField("Altura:");
    
        this.appendValueInput("COLOR")
          .setCheck("String")
          .appendField("Cor (hex):");
    
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
    
        this.setColour(160);
    
        this.setTooltip("Transforma um sprite em um retângulo de cor sólida. Útil para fundos simples ou barras de UI.");
        this.setHelpUrl("https://shadowmario.github.io/psychengine.lua/pages/reflection.html#makeGraphic");
      }
    };

  Blockly.Blocks['fnf_makeAnimatedLuaSprite'] = {
    init: function () {
  
      this.appendDummyInput()
        .appendField("Criar Sprite Animado");
  
      this.appendValueInput("TAG")
        .setCheck("String")
        .appendField("tag");
  
      this.appendValueInput("IMAGE")
        .setCheck("String")
        .appendField("image (opcional)");
  
      this.appendValueInput("X")
        .setCheck("Number")
        .appendField("x (opcional)");
  
      this.appendValueInput("Y")
        .setCheck("Number")
        .appendField("y (opcional)");
  
      this.appendDummyInput()
        .appendField("tipo (XML/JSON/TXT)")
        .appendField(
          new Blockly.FieldDropdown([
            ["auto", "auto"],
            ["sparrow (.XML)", "sparrow"],
            ["packer (.TXT)",   "packer"],
            ["aseprite (.JSON)", "aseprite"]
          ]),
          "SPR_TYPE"
        );
  
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setInputsInline(false);
      this.setHelpUrl("https://shadowmario.github.io/psychengine.lua/pages/spritesheet.html#makeAnimatedLuaSprite");
    }
  };

  Blockly.Blocks['fnf_addLuaSprite'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('Adicionar Sprite à Cena');
      this.appendDummyInput()
        .appendField('Na frente dos chars?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FOREGROUND');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Adiciona sprite à cena, tornando-o VISÍVEL. Frente=true coloca na frente dos personagens.');
    }
  };

  Blockly.Blocks['fnf_scaleObject'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('Escalar (Tamanho)');
      this.appendValueInput('X').setCheck('Number').appendField('Escala X');
      this.appendValueInput('Y').setCheck('Number').appendField('Escala Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Muda tamanho do sprite. 1 = normal, 2 = dobro, 0.5 = metade. Ex: scaleObject("logo", 1.5, 1.5)');
    }
  };

  Blockly.Blocks['fnf_screenCenter'] = {
    init: function () {
      const axes = [
        ['Ambos (XY)', 'xy'],
        ['Horizontal (X)', 'x'],
        ['Vertical (Y)', 'y']
      ];
      this.appendValueInput('TAG').setCheck('String').appendField('Centralizar na Tela');
      this.appendDummyInput()
        .appendField('Eixo')
        .appendField(new Blockly.FieldDropdown(axes), 'AXIS');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Centraliza sprite na tela. xy=ambos eixos, x=só horizontal, y=só vertical.');
      this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/reflection.html#screenCenter');
    }
  };

  Blockly.Blocks['fnf_setScrollFactor'] = {
    init: function() {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Definir scroll factor de');
      
      this.appendValueInput('X')
        .setCheck('Number')
        .appendField('X:');
      
      this.appendValueInput('Y')
        .setCheck('Number')
        .appendField('Y:');
      
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Define multiplicador de movimento com câmera (1 = normal, 0 = parado)');
    }
  };
  
  Blockly.Blocks['fnf_setObjectCamera'] = {
  init: function() {
    const cameras = [
      ['Game', 'game'],
      ['HUD', 'hud'],
      ['Outra', 'other']
    ];
    
    this.appendValueInput('TAG')
      .setCheck('String')
      .appendField('Definir câmera do objeto');
    
    this.appendDummyInput()
      .appendField('Câmera:')
      .appendField(new Blockly.FieldDropdown(cameras), 'CAMERA');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(160);
    this.setTooltip('Move o objeto para uma câmera diferente. game=jogo, hud=interface, other=outra');
    this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/reflection.html#setObjectCamera');
  }
};

// ========== NOVOS BLOCO DE TWEEN - FORMATO LIMPO ==========

// Lista de easings (mantida)
const easings = [
  ['Linear', 'linear'],
  ['SineIn', 'sineIn'],
  ['SineOut', 'sineOut'],
  ['SineInOut', 'sineInOut'],
  ['QuadIn', 'quadIn'],
  ['QuadOut', 'quadOut'],
  ['QuadInOut', 'quadInOut'],
  ['CubeIn', 'cubeIn'],
  ['CubeOut', 'cubeOut'],
  ['CubeInOut', 'cubeInOut'],
  ['QuartIn', 'quartIn'],
  ['QuartOut', 'quartOut'],
  ['QuartInOut', 'quartInOut'],
  ['QuintIn', 'quintIn'],
  ['QuintOut', 'quintOut'],
  ['QuintInOut', 'quintInOut'],
  ['ExpoIn', 'expoIn'],
  ['ExpoOut', 'expoOut'],
  ['ExpoInOut', 'expoInOut'],
  ['CircIn', 'circIn'],
  ['CircOut', 'circOut'],
  ['CircInOut', 'circInOut'],
  ['BackIn', 'backIn'],
  ['BackOut', 'backOut'],
  ['BackInOut', 'backInOut'],
  ['ElasticIn', 'elasticIn'],
  ['ElasticOut', 'elasticOut'],
  ['ElasticInOut', 'elasticInOut'],
  ['BounceIn', 'bounceIn'],
  ['BounceOut', 'bounceOut'],
  ['BounceInOut', 'bounceInOut']
];

// Função auxiliar para criar tweens comuns
function createTweenBlock(type, title, fieldConfigs) {
  Blockly.Blocks[type] = {
    init: function () {
      this.appendDummyInput()
          .appendField(title);
      
      fieldConfigs.forEach(config => {
        if (config.type === 'value') {
          this.appendValueInput(config.name)
              .setCheck(config.check || null)
              .appendField(config.label + ':');
        } else if (config.type === 'dropdown') {
          this.appendDummyInput()
              .appendField(config.label + ':')
              .appendField(new Blockly.FieldDropdown(config.options), config.name);
        } else if (config.type === 'checkbox') {
          this.appendDummyInput()
              .appendField(config.label + ':')
              .appendField(new Blockly.FieldCheckbox(config.default || false), config.name);
        }
      });
      
      this.appendValueInput('DUR')
          .setCheck('Number')
          .appendField('Duração:');
      
      this.appendDummyInput()
          .appendField('Ease:')
          .appendField(new Blockly.FieldDropdown(easings), 'EASE');
      
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(120);
      this.setTooltip(this.tooltip || 'Animar propriedade com tween');
      this.setInputsInline(false);
    }
  };
}

// ========== TWEENS DE OBJETOS ==========

// 1. Animar posição X
Blockly.Blocks['fnf_doTweenX_fn'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar posição X para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Valor alvo X:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar posição X de um objeto');
    this.setInputsInline(false);
  }
};

// 2. Animar posição Y
Blockly.Blocks['fnf_doTweenY_fn'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar posição Y para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Valor alvo Y:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar posição Y de um objeto');
    this.setInputsInline(false);
  }
};

// 3. Animar rotação
Blockly.Blocks['fnf_doTweenAngle_fn'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar rotação para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Ângulo alvo:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar rotação de um objeto (em graus)');
    this.setInputsInline(false);
  }
};

// 4. Animar transparência
Blockly.Blocks['fnf_doTweenAlpha_fn'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar transparência para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Alpha alvo (0-1):');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar transparência de um objeto (0 = invisível, 1 = visível)');
    this.setInputsInline(false);
  }
};

// 5. Animar cor
Blockly.Blocks['fnf_doTweenColor_fn'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar cor para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VAL')
        .setCheck('String')
        .appendField('Cor (HEX ou nome):');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar cor de um objeto (ex: "#FF0000" ou "red")');
    this.setInputsInline(false);
  }
};

// 6. Animar zoom da câmera
Blockly.Blocks['fnf_doTweenZoom'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar zoom da câmera para');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendDummyInput()
        .appendField('Câmera:')
        .appendField(new Blockly.FieldDropdown([
          ['Game', 'game'],
          ['HUD', 'hud'],
          ['Outra', 'other']
        ]), 'CAM');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Zoom alvo:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar zoom da câmera selecionada');
    this.setInputsInline(false);
  }
};

Blockly.Blocks['fnf_startTween'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Iniciar Tween Avançado');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('OBJ')
        .setCheck('String')
        .appendField('Objeto:');
    
    this.appendValueInput('VALUES')
        .setCheck('String')
        .appendField('Valores (tabela Lua):');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendValueInput('OPTIONS')
        .setCheck('String')
        .appendField('Opções (opcional):');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Inicia um tween avançado com múltiplas propriedades. Valores devem ser uma tabela Lua, ex: {x = 100, y = 200, alpha = 0.5}. Opções: {ease = \'sineOut\', onComplete = function() end}');
    this.setInputsInline(false);
  }
};

Blockly.Blocks['fnf_cancelTween'] = {
  init: function () {
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Cancelar Tween');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Cancela um tween pela tag.');
  }
};
// ========== TWEENS DE NOTAS ==========

// 7. Animar posição X da nota
Blockly.Blocks['fnf_noteTweenX'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar posição X da nota');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('NOTE')
        .setCheck('Number')
        .appendField('ID da nota (0-7):');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Valor alvo X:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar posição X de uma nota específica (0-3 oponente, 4-7 player)');
    this.setInputsInline(false);
  }
};

// 8. Animar posição Y da nota
Blockly.Blocks['fnf_noteTweenY'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar posição Y da nota');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('NOTE')
        .setCheck('Number')
        .appendField('ID da nota (0-7):');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Valor alvo Y:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar posição Y de uma nota específica');
    this.setInputsInline(false);
  }
};

// 9. Animar ângulo da nota
Blockly.Blocks['fnf_noteTweenAngle'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar ângulo da nota');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('NOTE')
        .setCheck('Number')
        .appendField('ID da nota (0-7):');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Ângulo alvo:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar rotação de uma nota específica');
    this.setInputsInline(false);
  }
};

// 10. Animar transparência da nota
Blockly.Blocks['fnf_noteTweenAlpha'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar transparência da nota');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('NOTE')
        .setCheck('Number')
        .appendField('ID da nota (0-7):');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Alpha alvo (0-1):');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar transparência de uma nota específica (0 = invisível, 1 = visível)');
    this.setInputsInline(false);
  }
};

// 11. Animar direção da nota
Blockly.Blocks['fnf_noteTweenDirection'] = {
  init: function () {
    this.appendDummyInput()
        .appendField('Animar direção da nota');
    
    this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Tag:');
    
    this.appendValueInput('NOTE')
        .setCheck('Number')
        .appendField('ID da nota (0-7):');
    
    this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Direção alvo:');
    
    this.appendValueInput('DUR')
        .setCheck('Number')
        .appendField('Duração:');
    
    this.appendDummyInput()
        .appendField('Ease:')
        .appendField(new Blockly.FieldDropdown(easings), 'EASE');
    
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(120);
    this.setTooltip('Animar direção de uma nota específica');
    this.setInputsInline(false);
  }
};

  // Utilitários
  Blockly.Blocks['fnf_debugPrint'] = {
    init: function () {
      this.appendValueInput('MSG').setCheck(null).appendField('debugPrint');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(0);
      this.setTooltip('Imprime mensagem no console do jogo (útil para debug). Ex: debugPrint("A vida é: " .. getHealth())');
      this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/uncategorized.html#debugPrint');
    }
  };

  Blockly.Blocks['fnf_runTimer'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('runTimer Tag');
      this.appendValueInput('TIME').setCheck('Number').appendField('Tempo');
      this.appendValueInput('LOOPS').setCheck('Number').appendField('Loops (0=inf)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(210);
      this.setTooltip('Inicia timer que chamará onTimerCompleted quando acabar. Loops: 1=uma vez, 0=infinito. Ex: runTimer("check", 5, 0) checa a cada 5s');
      this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/timer.html#runTimer');
    }
  };

  // NOVO: cancelar timer
  Blockly.Blocks['fnf_cancelTimer'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('cancelTimer Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(210);
      this.setTooltip('Cancela um timer criado com runTimer().');
    }
  };
  
  // NOVOS BLOCOS: Áudio
  Blockly.Blocks['fnf_playSound'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('playSound Tag');
      this.appendValueInput('VOLUME').setCheck('Number').appendField('Volume (0-1)');
      this.appendValueInput('PITCH').setCheck('Number').appendField('Pitch (opcional)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(330);
      this.setTooltip('Toca um som. Volume de 0 (mudo) a 1 (máximo). Pitch altera a velocidade/tom.');
    }
  };

  Blockly.Blocks['fnf_stopSound'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('stopSound Tag');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(330);
      this.setTooltip('Para um som que está tocando.');
    }
  };

// NOVOS BLOCOS: Câmera
  Blockly.Blocks['fnf_cameraShake'] = {
    init: function () {
      const cams = [
        ['Game (camGame)', 'game'],
        ['HUD (camHUD)', 'hud'],
        ['Outra', 'other']
      ];
      this.appendDummyInput()
        .appendField('cameraShake')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('INTENSITY').setCheck('Number').appendField('Intensidade');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Faz a câmera tremer. Intensidade recomendada: 0.01 a 0.05.');
    }
  };

  Blockly.Blocks['fnf_cameraFlash'] = {
    init: function () {
      const cams = [
        ['Game (camGame)', 'game'],
        ['HUD (camHUD)', 'hud'],
        ['Outra', 'other']
      ];
      this.appendDummyInput()
        .appendField('cameraFlash')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Flash de cor na câmera. Ex: "FFFFFF" para branco.');
    }
  };

  Blockly.Blocks['fnf_cameraFade'] = {
    init: function () {
      const cams = [
        ['Game (camGame)', 'game'],
        ['HUD (camHUD)', 'hud'],
        ['Outra', 'other']
      ];
      this.appendDummyInput()
        .appendField('cameraFade')
        .appendField(new Blockly.FieldDropdown(cams), 'CAM');
      this.appendValueInput('COLOR').setCheck('String').appendField('Cor (hex)');
      this.appendValueInput('DURATION').setCheck('Number').appendField('Duração');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Fade de cor na câmera. Ex: "000000" para preto.');
    }
  };

// NOVOS BLOCOS: Animações
  Blockly.Blocks['fnf_addAnimationByPrefix'] = {
    init: function () {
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
      this.setTooltip('Define animação a partir do prefixo no XML. Ex: "BF idle" busca frames com esse nome.');
    }
  };

  Blockly.Blocks['fnf_playAnim'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('playAnim Tag');
      this.appendValueInput('NAME').setCheck('String').appendField('Nome da Anim');
      this.appendDummyInput()
        .appendField('Forçado?')
        .appendField(new Blockly.FieldCheckbox('FALSE'), 'FORCED');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Toca uma animação definida. Forçado=true reinicia mesmo se já estiver tocando.');
    }
  };

  Blockly.Blocks['fnf_addOffset'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('addOffset Tag');
      this.appendValueInput('ANIM').setCheck('String').appendField('Nome da Anim');
      this.appendValueInput('X').setCheck('Number').appendField('Offset X');
      this.appendValueInput('Y').setCheck('Number').appendField('Offset Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Define offset (deslocamento) de uma animação específica.');
    }
  };

  Blockly.Blocks['fnf_loadFrames'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('loadFrames Tag');
      this.appendValueInput('IMAGE').setCheck('String').appendField('Spritesheet');
      const types = [
        ['Auto', 'auto'],
        ['Sparrow (XML)', 'sparrow'],
        ['Packer (TXT)', 'packer']
      ];
      this.appendDummyInput()
        .appendField('Tipo')
        .appendField(new Blockly.FieldDropdown(types), 'TYPE');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
      this.setTooltip('Carrega frames de spritesheet em sprite já existente.');
    }
  };
  
  // NOVOS BLOCOS: Personagens
  Blockly.Blocks['fnf_characterDance'] = {
    init: function () {
      const chars = [
        ['Boyfriend', 'boyfriend'],
        ['Dad/Oponente', 'dad'],
        ['Girlfriend', 'gf']
      ];
      this.appendDummyInput()
        .appendField('characterDance')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(190);
      this.setTooltip('Faz o personagem fazer a animação de idle/dança.');
    }
  };

  Blockly.Blocks['fnf_setCharacterX'] = {
    init: function () {
      const chars = [
        ['Boyfriend', 'boyfriend'],
        ['Dad/Oponente', 'dad'],
        ['Girlfriend', 'gf']
      ];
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
    init: function () {
      const chars = [
        ['Boyfriend', 'boyfriend'],
        ['Dad/Oponente', 'dad'],
        ['Girlfriend', 'gf']
      ];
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

  Blockly.Blocks['fnf_getCharacterX'] = {
    init: function () {
      const chars = [
        ['Boyfriend', 'boyfriend'],
        ['Dad/Oponente', 'dad'],
        ['Girlfriend', 'gf']
      ];
      this.appendDummyInput()
        .appendField('getCharacterX')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setOutput(true, 'Number');
      this.setColour(190);
      this.setTooltip('Retorna posição X do personagem.');
    }
  };

  Blockly.Blocks['fnf_getCharacterY'] = {
    init: function () {
      const chars = [
        ['Boyfriend', 'boyfriend'],
        ['Dad/Oponente', 'dad'],
        ['Girlfriend', 'gf']
      ];
      this.appendDummyInput()
        .appendField('getCharacterY')
        .appendField(new Blockly.FieldDropdown(chars), 'CHAR');
      this.setOutput(true, 'Number');
      this.setColour(190);
      this.setTooltip('Retorna posição Y do personagem.');
    }
  };
  
  Blockly.Blocks['fnf_character_id'] = {
  init: function () {
    const characters = [
      ['Boyfriend', 'boyfriend'],
      ['Dad', 'dad'],
      ['GF', 'gf']
    ];
    this.appendDummyInput()
      .appendField('🎤 Personagem:')
      .appendField(new Blockly.FieldDropdown(characters), 'CHAR');
    this.setOutput(true, 'String');
    this.setColour(190);
    this.setTooltip('ID fixo do personagem no Psych Engine. Use em getProperty, setProperty, etc.');
  }
};
  
  // NOVOS BLOCOS: Gameplay
  Blockly.Blocks['fnf_triggerEvent'] = {
    init: function () {
      this.appendValueInput('NAME').setCheck('String').appendField('triggerEvent Nome');
      this.appendValueInput('VALUE1').setCheck('String').appendField('Value1');
      this.appendValueInput('VALUE2').setCheck('String').appendField('Value2');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(0);
      this.setTooltip('Dispara um evento do chart manualmente.');
    }
  };

  // NOVOS BLOCOS: Texto (HUD)
  Blockly.Blocks['fnf_makeLuaText'] = {
    init: function () {
      this.appendValueInput('TAG').setCheck('String').appendField('makeLuaText Tag');
      this.appendValueInput('TEXT').setCheck('String').appendField('Texto');
      this.appendValueInput('WIDTH').setCheck('Number').appendField('Largura');
      this.appendValueInput('X').setCheck('Number').appendField('X');
      this.appendValueInput('Y').setCheck('Number').appendField('Y');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(260);
      this.setTooltip('Cria um texto na tela (ainda invisível).');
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

  // NOVOS: Argumentos de eventos com nomenclatura mais clara

  // Argumentos de onUpdate
  Blockly.Blocks['fnf_arg_elapsed'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('⏱ elapsed')
        .appendField(new Blockly.FieldLabel('(tempo desde último frame)', 'arg-label'));
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Tempo decorrido desde o último frame em segundos (geralmente ~0.016s a 60fps). Use APENAS dentro de onUpdate para movimento suave.');
    }
  };

  // Argumentos de onTimerCompleted
  Blockly.Blocks['fnf_arg_timerTag'] = {
    init: function () {
      this.appendDummyInput().appendField('🏷 tag (timer)');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Tag do timer que terminou. Use dentro de onTimerCompleted para identificar qual timer chamou o evento. Ex: if tag == "meuTimer" then...');
    }
  };

  Blockly.Blocks['fnf_arg_loops'] = {
    init: function () {
      this.appendDummyInput().appendField('🔁 loops');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Número total de loops configurados no timer. Use dentro de onTimerCompleted.');
    }
  };

  Blockly.Blocks['fnf_arg_loopsLeft'] = {
    init: function () {
      this.appendDummyInput().appendField('⏳ loopsLeft');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Quantos loops ainda faltam. Use dentro de onTimerCompleted. 0 = último loop.');
    }
  };

  // Argumentos de onEvent
  Blockly.Blocks['fnf_arg_eventName'] = {
    init: function () {
      this.appendDummyInput().appendField('📢 eventName');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Nome do evento disparado. Use dentro de onEvent. Ex: if eventName == "Camera Flash" then...');
    }
  };

  Blockly.Blocks['fnf_arg_value1'] = {
    init: function () {
      this.appendDummyInput().appendField('1️⃣ value1');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Primeiro valor do evento do chart. Use dentro de onEvent. Significado varia por evento.');
    }
  };

  Blockly.Blocks['fnf_arg_value2'] = {
    init: function () {
      this.appendDummyInput().appendField('2️⃣ value2');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Segundo valor do evento do chart. Use dentro de onEvent. Significado varia por evento.');
    }
  };
  
  // Argumentos de goodNoteHit / opponentNoteHit / noteMiss
  Blockly.Blocks['fnf_arg_noteId'] = {
    init: function () {
      this.appendDummyInput().appendField('🎵 id (da nota)');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('ID da nota que disparou o evento. Use getPropertyFromGroup("notes", id, "propriedade") para ler dados dela.');
    }
  };
  
  Blockly.Blocks['fnf_arg_noteData'] = {
    init: function () {
      this.appendDummyInput().appendField('⬅️ noteData (direção)');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Direção da nota: 0=Left, 1=Down, 2=Up, 3=Right. Use dentro de goodNoteHit/opponentNoteHit/noteMiss.');
    }
  };
  
  Blockly.Blocks['fnf_arg_noteType'] = {
    init: function () {
      this.appendDummyInput().appendField('🏷️ noteType (tipo)');
      this.setOutput(true, 'String');
      this.setColour(290);
      this.setTooltip('Tipo da nota (ex: "Hurt Note", "Alt Animation"). Vazio = nota normal.');
    }
  };
  
  Blockly.Blocks['fnf_arg_isSustainNote'] = {
    init: function () {
      this.appendDummyInput().appendField('⏸️ isSustainNote');
      this.setOutput(true, 'Boolean');
      this.setColour(290);
      this.setTooltip('true = nota hold/sustain, false = nota normal.');
    }
  };
  
  Blockly.Blocks['fnf_arg_direction'] = {
    init: function () {
      this.appendDummyInput().appendField('➡️ direction');
      this.setOutput(true, 'Number');
      this.setColour(290);
      this.setTooltip('Direção da tecla apertada: 0=Left, 1=Down, 2=Up, 3=Right. Use em noteMissPress.');
    }
  };

  // ==========================================================
  // OPERADORES LUA ESPECÍFICOS
  // ==========================================================

// ========== BLOCO DE JUNTAR TEXTO COM + ==========
Blockly.Blocks['fnf_text_join'] = {
  init: function() {
    this.appendDummyInput()
      .appendField('juntar texto');
    this.appendValueInput('ADD0')
      .setCheck(null);
    this.appendValueInput('ADD1')
      .setCheck(null)
      .appendField('com');
    this.setOutput(true, 'String');
    this.setColour(160);
    this.setTooltip('Junta vários textos em um só. Clique no ícone de engrenagem para adicionar mais partes.');
    this.itemCount_ = 2; // Começa com 2 inputs
    
    // Configurar mutator
    this.setMutator(new Blockly.icons.MutatorIcon(['text_join_item'], this));
  },
  
  // Salvar quantos itens tem
  mutationToDom: function() {
    const container = Blockly.utils.xml.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  
  // Carregar quantos itens tem ao abrir projeto
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10) || 2;
    this.updateShape_();
  },
  
  // Criar a janela de configuração (engrenagem)
  decompose: function(workspace) {
    const containerBlock = workspace.newBlock('text_join_container');
    containerBlock.initSvg();
    let connection = containerBlock.getInput('STACK').connection;
    
    for (let i = 0; i < this.itemCount_; i++) {
      const itemBlock = workspace.newBlock('text_join_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  
  // Aplicar mudanças da janela de configuração
  compose: function(containerBlock) {
    let itemBlock = containerBlock.getInputTargetBlock('STACK');
    const connections = [];
    
    // Salvar conexões existentes
    for (let i = 0; i < this.itemCount_; i++) {
      const input = this.getInput('ADD' + i);
      if (input && input.connection && input.connection.targetConnection) {
        connections[i] = input.connection.targetConnection;
      }
    }
    
    // Contar novos itens
    let newCount = 0;
    while (itemBlock && itemBlock.type === 'text_join_item') {
      newCount++;
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
    
    this.itemCount_ = Math.max(newCount, 2); // Mínimo 2 itens
    this.updateShape_();
    
    // Reconectar blocos salvos
    for (let i = 0; i < connections.length && i < this.itemCount_; i++) {
      if (connections[i]) {
        const input = this.getInput('ADD' + i);
        if (input && input.connection) {
          // ✅ CORREÇÃO: Conectar diretamente
          try {
            input.connection.connect(connections[i]);
          } catch (e) {
            // Ignorar erros de conexão inválida
          }
        }
      }
    }
  },
  
  // Atualizar aparência do bloco
  updateShape_: function() {
    // Remover inputs antigos
    let i = 0;
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
    
    // Adicionar novos inputs
    for (let i = 0; i < this.itemCount_; i++) {
      const input = this.appendValueInput('ADD' + i).setCheck(null);
      if (i > 0) {
        input.appendField('com');
      }
    }
  }
};

// Blocos auxiliares do mutator
Blockly.Blocks['text_join_container'] = {
  init: function() {
    this.appendDummyInput()
      .appendField('Adicionar partes de texto');
    this.appendStatementInput('STACK');
    this.setColour(160);
  }
};

Blockly.Blocks['text_join_item'] = {
  init: function() {
    this.appendDummyInput()
      .appendField('parte');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(160);
  }
};

  Blockly.Blocks['fnf_lua_neq'] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(null)
        .appendField('A');
      this.appendDummyInput()
        .appendField('~=');
      this.appendValueInput('B')
        .setCheck(null)
        .appendField('B');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(210);
      this.setTooltip('Compara se A é diferente de B usando o operador Lua "~=".');
    }
  };

Blockly.Blocks['fnf_setHealth'] = {
  init: function () {
    this.appendValueInput('VAL')
      .setCheck('Number')
      .appendField('Definir vida para');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(30); // Cor dos blocos de Gameplay
    this.setTooltip('Define o valor atual de vida do jogador (health).');
    this.setHelpUrl('');
  },
};

// Definição do bloco 'fnf_addHealth' para blocks.js

Blockly.Blocks['fnf_addHealth'] = {
  init: function () {
    this.appendValueInput('VAL')
      .setCheck('Number')
      .appendField('Adicionar');
    this.appendDummyInput()
      .appendField('à vida');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(30); // Cor dos blocos de Gameplay
    this.setTooltip('Adiciona ou subtrai um valor da vida atual do jogador.');
    this.setHelpUrl('');
  },
};
  
// Definição do bloco 'fnf_getHealth' para blocks.js

  Blockly.Blocks['fnf_getHealth'] = {
    init: function () {
      this.appendDummyInput().appendField('Vida atual');
      this.setOutput(true, 'Number'); // Define que o bloco retorna um 'Number'
      this.setColour(30); // Cor dos blocos de Gameplay
      this.setTooltip('Retorna o valor atual de vida do jogador (health).');
      this.setHelpUrl('');
    },
  };
  
  // Definição do bloco 'fnf_addScore' para blocks.js

  Blockly.Blocks['fnf_addScore'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Adicionar');
      this.appendDummyInput()
        .appendField('Pontos ao placar');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Cor dos blocos de Gameplay/Ação
      this.setTooltip('Adiciona ou subtrai pontos do placar (score) atual.');
      this.setHelpUrl('');
    },
  };

  // Adicionar esta definição logo abaixo de fnf_setHealth ou fnf_addScore
  Blockly.Blocks['fnf_setScore'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Definir placar para'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Usar a mesma cor dos blocos de Gameplay
      this.setTooltip('Define o valor atual do placar (score) do jogador.');
      this.setHelpUrl('');
    },
  };
  
  // Definição do bloco 'fnf_addMisses'
  Blockly.Blocks['fnf_addMisses'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Adicionar');
      this.appendDummyInput()
        .appendField('erros (misses)');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Usar a cor de Gameplay (marrom/laranja)
      this.setTooltip('Adiciona ou subtrai um valor da contagem total de erros (misses).');
      this.setHelpUrl('');
    },
  };
  
  // Definição do bloco 'fnf_setMisses'
  Blockly.Blocks['fnf_setMisses'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Definir erros (misses) para'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Usar a cor de Gameplay (marrom/laranja)
      this.setTooltip('Define o valor total de erros (misses) do jogador.');
      this.setHelpUrl('');
    },
  };

  // Definição do bloco 'fnf_addHits'
  Blockly.Blocks['fnf_addHits'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Adicionar');
      this.appendDummyInput()
        .appendField('acertos (hits)');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Usar a cor de Gameplay (marrom/laranja)
      this.setTooltip('Adiciona ou subtrai um valor da contagem total de acertos (hits).');
      this.setHelpUrl('');
    },
  };


  // Definição do bloco 'fnf_setHits'
  Blockly.Blocks['fnf_setHits'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Definir acertos (hits) para'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Usar a cor de Gameplay (marrom/laranja)
      this.setTooltip('Define o valor total de acertos (hits) do jogador.');
      this.setHelpUrl('');
    },
  };

  // Definição do bloco 'fnf_setRatingPercent'
  Blockly.Blocks['fnf_setRatingPercent'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('Definir precisão (rating) para'); // Texto do bloco
      this.appendDummyInput()
        .appendField('%'); // Adiciona o símbolo de porcentagem para clareza
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Cor de Gameplay
      this.setTooltip('Define o valor de precisão (rating) do jogador. Use um valor de 0 a 100 (porcentagem).');
      this.setHelpUrl('');
    },
  };

  // Definição do bloco 'fnf_setRatingName'
  Blockly.Blocks['fnf_setRatingName'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('String') // Deve receber um TEXTO (String)
        .appendField('Definir nome do rating para'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Cor de Gameplay (marrom/laranja)
      this.setTooltip('Define o texto da sua precisão atual (ex: "SICK!", "G00D", "BAD").');
      this.setHelpUrl('');
    },
  };

  // Definição do bloco 'fnf_setRatingFC'
  Blockly.Blocks['fnf_setRatingFC'] = {
    init: function () {
      this.appendValueInput('VAL')
        .setCheck('String') // Deve receber um TEXTO (String)
        .appendField('Definir tipo de Full Combo para'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Cor de Gameplay (marrom/laranja)
      this.setTooltip('Define o tipo de Full Combo que aparecerá ao terminar a música (ex: "FC", "GFC", "MFC", etc.).');
      this.setHelpUrl('');
    },
  };

  // Definição do bloco 'fnf_updateScoreText'
  Blockly.Blocks['fnf_updateScoreText'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('atualizar texto do placar (score/hits/misses)'); // Texto do bloco
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30); // Cor de Gameplay (marrom/laranja)
      this.setTooltip('Força o texto do placar, hits e misses a serem atualizados imediatamente na tela.');
      this.setHelpUrl('');
    },
  };


  // ==========================================================
  // BLOCOS DE PROPRIEDADES SIMPLIFICADOS (NOVO)
  // ==========================================================

  // 1. Definir Posição X
  Blockly.Blocks['fnf_prop_setX'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Definir posição X de');
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('para');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('Muda a posição horizontal do objeto.');
    }
  };

  // 2. Definir Posição Y
  Blockly.Blocks['fnf_prop_setY'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Definir posição Y de');
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('para');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('Muda a posição vertical do objeto.');
    }
  };

  // 3. Definir Transparência (Alpha)
  Blockly.Blocks['fnf_prop_setAlpha'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Definir transparência de');
      this.appendValueInput('VAL')
        .setCheck('Number')
        .appendField('para (0 a 1)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('0 = invisível, 1 = totalmente visível.');
    }
  };

  // 4. Definir Cor
  Blockly.Blocks['fnf_prop_setColor'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Definir cor de');
      this.appendValueInput('VAL')
        .setCheck('String')
        .appendField('para Hex (sem #)');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('Exemplo: FF0000 para vermelho. Não use #.');
    }
  };

  // 5. Mostrar Sprite
  Blockly.Blocks['fnf_prop_show'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Mostrar sprite');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('Torna o sprite visível.');
    }
  };

  // 6. Esconder Sprite
  Blockly.Blocks['fnf_prop_hide'] = {
    init: function () {
      this.appendValueInput('TAG')
        .setCheck('String')
        .appendField('Esconder sprite');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(180);
      this.setTooltip('Torna o sprite invisível.');
    }
  };


  // ==========================================================
  // [CORREÇÃO FASE 3] INICIALIZAÇÃO DE VARIÁVEIS GLOBAIS
  // ==========================================================
  initPsychVariables(Blockly);
}

// CONFIGURAÇÃO RICA DAS VARIÁVEIS (FASE 3)
const psychVarsConfig = {
  // Song Info
  songName: ['String', 230, 'Nome da música atual (ex: "Bopeebo")'],
  bpm: ['Number', 230, 'BPM inicial da música'],
  songLength: ['Number', 230, 'Duração total da música em milissegundos'],
  scrollSpeed: ['Number', 230, 'Velocidade de scroll das notas'],

  // Timing
  curStep: ['Number', 230, 'Step atual (número inteiro). 1 beat = 4 steps'],
  curDecBeat: ['Number', 230, 'Beat atual com decimais (ex: 4.5 = meio do beat 4)'],
  curDecStep: ['Number', 230, 'Step atual com decimais'],
  crochet: ['Number', 230, 'Duração de 1 beat em milissegundos'],
  stepCrochet: ['Number', 230, 'Duração de 1 step em milissegundos'],

  // Section Info
  curSection: ['Number', 230, 'Número da seção atual do chart'],
  mustHitSection: ['Boolean', 230, 'true = vez do player cantar, false = vez do oponente'],
  altAnim: ['Boolean', 230, 'true = seção usa animação alternativa (-alt)'],
  gfSection: ['Boolean', 230, 'true = seção foca na Girlfriend'],

  // Score & Stats
  score: ['Number', 0, 'Pontuação atual do jogador'],
  misses: ['Number', 0, 'Número total de misses'],
  hits: ['Number', 0, 'Número total de acertos'],
  combo: ['Number', 0, 'Combo atual (quebra ao errar)'],
  rating: ['Number', 0, 'Rating de 0 a 1 (1 = 100% accuracy)'],
  ratingName: ['String', 0, 'Nome do rating: "Sick!", "Good", "Bad", "Shit"'],
  ratingFC: ['String', 0, 'Tipo de FC: "SFC" (Sick FC), "GFC" (Good FC), "FC", "SDCB", etc.'],
  deaths: ['Number', 0, 'Quantas vezes morreu nesta música'],

  // Characters
  boyfriendName: ['String', 190, 'Nome do char do player (ex: "bf", "pico")'],
  dadName: ['String', 190, 'Nome do char do oponente'],
  gfName: ['String', 190, 'Nome do char da girlfriend'],
  defaultBoyfriendX: ['Number', 190, 'Posição X inicial do Boyfriend'],
  defaultBoyfriendY: ['Number', 190, 'Posição Y inicial do Boyfriend'],
  defaultOpponentX: ['Number', 190, 'Posição X inicial do Dad/Oponente'],
  defaultOpponentY: ['Number', 190, 'Posição Y inicial do Dad/Oponente'],
  defaultGirlfriendX: ['Number', 190, 'Posição X inicial da Girlfriend'],
  defaultGirlfriendY: ['Number', 190, 'Posição Y inicial da Girlfriend'],

  // Gameplay Modifiers
  playbackRate: ['Number', 210, 'Velocidade da música (1 = normal, 1.5 = 50% mais rápido)'],
  healthGainMult: ['Number', 210, 'Multiplicador de ganho de vida ao acertar'],
  healthLossMult: ['Number', 210, 'Multiplicador de perda de vida ao errar'],
  instakillOnMiss: ['Boolean', 210, 'true = morte instantânea ao errar nota'],
  practice: ['Boolean', 210, 'true = modo prática ativo (não salva score)'],
  botPlay: ['Boolean', 210, 'true = bot jogando automaticamente'],

  // Chart Info
  curStage: ['String', 230, 'Nome do stage atual (ex: "stage", "philly")'],
  difficulty: ['Number', 230, 'Dificuldade: 0=Easy, 1=Normal, 2=Hard'],
  difficultyName: ['String', 230, 'Nome da dificuldade (ex: "Hard", "Easy")'],
  isStoryMode: ['Boolean', 230, 'true = Story Mode, false = Freeplay'],
  weekRaw: ['Number', 230, 'ID numérico da week (week 1 = 0)'],
  week: ['String', 230, 'Nome da week (ex: "week1", "tutorial")'],

  // Game State
  startedCountdown: ['Boolean', 230, 'true = countdown (3, 2, 1, GO) já iniciou'],
  seenCutscene: ['Boolean', 230, 'true = já assistiu a cutscene desta música'],
  inGameOver: ['Boolean', 230, 'true = está na tela de game over'],

  // Screen
  screenWidth: ['Number', 230, 'Largura da tela em pixels (padrão: 1280)'],
  screenHeight: ['Number', 230, 'Altura da tela em pixels (padrão: 720)'],

  // Settings (ClientPrefs)
  downscroll: ['Boolean', 210, 'true = notas descem (downscroll), false = sobem'],
  middlescroll: ['Boolean', 210, 'true = notas do player centralizadas'],
  ghostTapping: ['Boolean', 210, 'true = não perde vida ao apertar tecla errada'],
  hideHud: ['Boolean', 210, 'true = HUD (vida, score) oculta'],
  flashingLights: ['Boolean', 210, 'true = luzes piscantes ativas'],
  cameraZoomOnBeat: ['Boolean', 210, 'true = câmera dá zoom nos beats'],
  healthBarAlpha: ['Number', 210, 'Opacidade da barra de vida (0 a 1)'],
  lowQuality: ['Boolean', 210, 'true = modo low quality (menos efeitos)'],
  framerate: ['Number', 210, 'FPS limite configurado (padrão: 60)']
};

export const initPsychVariables = (Blockly) => {
  Object.entries(psychVarsConfig).forEach(([varName, [type, color, tooltip]]) => {
    const outputType =
      type === 'Boolean' ? 'Boolean' : type === 'String' ? 'String' : 'Number';

    Blockly.Blocks[`fnf_var_${varName}`] = {
      init: function () {
        this.appendDummyInput().appendField(`📊 ${varName}`);
        this.setOutput(true, outputType);
        this.setColour(color);
        this.setTooltip(tooltip);
        this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/variables.html');
      }
    };
  });
};

// Torna o config acessível para o toolbox
export { psychVarsConfig };