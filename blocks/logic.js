// ======================
// 12. logic.js (COMPLETO)
// ======================
export function registerLogicBlocks(Blockly) {
  // Operador Lua ~=
  Blockly.Blocks['fnf_lua_neq'] = {
    init: function() {
      this.appendValueInput('A').setCheck(null).appendField('A');
      this.appendDummyInput().appendField('~=');
      this.appendValueInput('B').setCheck(null).appendField('B');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(210);
      this.setTooltip('Compara se A é diferente de B (Lua "~=").');
    }
  };

  // Return
  Blockly.Blocks['fnf_return'] = {
    init: function() {
      this.appendValueInput('VALUE').setCheck(null).appendField('return');
      this.setPreviousStatement(true);
      this.setColour(290);
      this.setTooltip('Retorna valor da função/evento.');
    }
  };

  // Juntar texto com mutator
  Blockly.Blocks['fnf_text_join'] = {
    init: function() {
      this.appendDummyInput().appendField('juntar texto');
      this.appendValueInput('ADD0').setCheck(null);
      this.appendValueInput('ADD1').setCheck(null).appendField('com');
      this.setOutput(true, 'String');
      this.setColour(160);
      this.setTooltip('Junta textos. Clique na engrenagem para mais partes.');
      this.itemCount_ = 2;
      this.setMutator(new Blockly.icons.MutatorIcon(['text_join_item'], this));
    },
    mutationToDom: function() {
      const container = Blockly.utils.xml.createElement('mutation');
      container.setAttribute('items', this.itemCount_);
      return container;
    },
    domToMutation: function(xmlElement) {
      this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10) || 2;
      this.updateShape_();
    },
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
    compose: function(containerBlock) {
      let itemBlock = containerBlock.getInputTargetBlock('STACK');
      const connections = [];
      for (let i = 0; i < this.itemCount_; i++) {
        const input = this.getInput('ADD' + i);
        if (input && input.connection && input.connection.targetConnection) {
          connections[i] = input.connection.targetConnection;
        }
      }
      let newCount = 0;
      while (itemBlock && itemBlock.type === 'text_join_item') {
        newCount++;
        itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
      }
      this.itemCount_ = Math.max(newCount, 2);
      this.updateShape_();
      for (let i = 0; i < connections.length && i < this.itemCount_; i++) {
        if (connections[i]) {
          const input = this.getInput('ADD' + i);
          if (input && input.connection) {
            try { input.connection.connect(connections[i]); } catch (e) {}
          }
        }
      }
    },
    updateShape_: function() {
      let i = 0;
      while (this.getInput('ADD' + i)) { this.removeInput('ADD' + i); i++; }
      for (let i = 0; i < this.itemCount_; i++) {
        const input = this.appendValueInput('ADD' + i).setCheck(null);
        if (i > 0) input.appendField('com');
      }
    }
  };

  // Blocos auxiliares do mutator
  Blockly.Blocks['text_join_container'] = {
    init: function() {
      this.appendDummyInput().appendField('Adicionar partes de texto');
      this.appendStatementInput('STACK');
      this.setColour(160);
    }
  };

  Blockly.Blocks['text_join_item'] = {
    init: function() {
      this.appendDummyInput().appendField('parte');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(160);
    }
  };
}