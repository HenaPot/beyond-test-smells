const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.optsWithGlobals', () => {
  it('should return empty object when no commands have options', () => {
    const program = new commander.Command();
    const cmd = program.command('sub');
    assert.deepStrictEqual(cmd.optsWithGlobals(), {});
  });

  it('should combine options from multiple levels', () => {
    const program = new commander.Command();
    program.option('--global-option <value>');
    program.setOptionValue('globalOption', 'global');

    const cmd = program.command('sub');
    cmd.option('--local-option <value>');
    cmd.setOptionValue('localOption', 'local');

    assert.deepStrictEqual(cmd.optsWithGlobals(), {
      globalOption: 'global',
      localOption: 'local'
    });
  });

  it('should give precedence to parent commands options', () => {
    const program = new commander.Command();
    program.option('--shared <value>');
    program.setOptionValue('shared', 'parent');

    const cmd = program.command('sub');
    cmd.option('--shared <value>');
    cmd.setOptionValue('shared', 'child');

    assert.deepStrictEqual(cmd.optsWithGlobals(), {
      shared: 'parent' // parent overrides child
    });
  });

  it('should work with multiple levels of inheritance', () => {
    const grandparent = new commander.Command();
    grandparent.option('--level <value>');
    grandparent.setOptionValue('level', 'grandparent');

    const parent = grandparent.command('parent');
    parent.option('--level <value>');
    parent.setOptionValue('level', 'parent');

    const child = parent.command('child');
    child.option('--level <value>');
    child.setOptionValue('level', 'child');

    assert.deepStrictEqual(child.optsWithGlobals(), {
      level: 'grandparent' // deepest ancestor wins
    });
  });

  it('should handle falsy option values', () => {
    const program = new commander.Command();
    program.option('--zero');
    program.setOptionValue('zero', 0);

    const cmd = program.command('sub');
    cmd.option('--empty');
    cmd.setOptionValue('empty', '');

    assert.deepStrictEqual(cmd.optsWithGlobals(), {
      zero: 0,
      empty: ''
    });
  });

  it('should combine options from all ancestors', () => {
    const program = new commander.Command();
    program.option('--first <value>');
    program.setOptionValue('first', '1');

    const middle = program.command('middle');
    middle.option('--second <value>');
    middle.setOptionValue('second', '2');

    const leaf = middle.command('leaf');
    leaf.option('--third <value>');
    leaf.setOptionValue('third', '3');

    assert.deepStrictEqual(leaf.optsWithGlobals(), {
      first: '1',
      second: '2',
      third: '3'
    });
  });
});
