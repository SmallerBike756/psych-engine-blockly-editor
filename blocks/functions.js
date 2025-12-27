// ===========================
// 11. functions.js (COMPLETO)
// ===========================
export function registerFunctionBlocks(Blockly) {
  // Função customizada
  Blockly.Blocks['fnf_custom_function_def'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('🔧 Função')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendDummyInput()
        .appendField('Parâmetros:')
        .appendField(new Blockly.FieldTextInput('param1, param2'), 'PARAMS');
      this.appendStatementInput('BODY').setCheck(null).appendField('Fazer:');
      this.appendValueInput('RETURN').setCheck(null).appendField('Retornar (opcional):');
      this.setColour(290);
      this.setTooltip('Define função reutilizável.');
      this.setDeletable(true);
    }
  };

  // Chamar função
  Blockly.Blocks['fnf_custom_function_call'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('Chamar')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendValueInput('ARGS').setCheck(null).appendField('Argumentos:');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(290);
      this.setTooltip('Executa função definida.');
    }
  };

  Blockly.Blocks['fnf_custom_function_call_return'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('Resultado de')
        .appendField(new Blockly.FieldTextInput('minhaFuncao'), 'FUNC_NAME');
      this.appendValueInput('ARGS').setCheck(null).appendField('com args:');
      this.setOutput(true, null);
      this.setColour(290);
      this.setTooltip('Chama função e retorna valor.');
    }
  };

  // Juntar argumentos
  Blockly.Blocks['fnf_args_join'] = {
    init: function() {
      this.appendValueInput('ARG1').setCheck(null).appendField('Arg 1:');
      this.appendValueInput('ARG2').setCheck(null).appendField('Arg 2:');
      this.appendValueInput('ARG3').setCheck(null).appendField('Arg 3:');
      this.setOutput(true, 'Array');
      this.setColour(210);
      this.setTooltip('Junta argumentos para passar a uma função.');
    }
  };
  
// ==========================================================
// BLOCO DE ARGUMENTOS COM MUTATOR (fnf_args_mutator)
// ==========================================================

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
}