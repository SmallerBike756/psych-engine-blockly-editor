import { validateWorkspace } from '../main.js';

function createTestWorkspace() {
  const blocks = [];
  return {
    _blocks: blocks,
    getAllBlocks() {
      return this._blocks;
    }
  };
}

function addBlock(workspace, type, { tag } = {}) {
  const block = {
    type,
    getInputTargetBlock(inputName) {
      if (inputName === 'TAG' && tag) {
        return {
          type: 'text',
          getFieldValue(field) {
            if (field === 'TEXT') return tag;
            return '';
          }
        };
      }
      return null;
    }
  };
  workspace._blocks.push(block);
}

describe('Validação de Workspace', () => {
  it('Detecta sprites órfãos', () => {
    const workspace = createTestWorkspace();
    addBlock(workspace, 'fnf_makeLuaSprite', { tag: 'teste' });

    const { warnings } = validateWorkspace(workspace);
    expect(warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          msg: expect.stringContaining('teste'),
          icon: '🖼️'
        })
      ])
    );
  });
});
