const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.aliases', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  it('should return undefined when no aliases are set', function() {
    assert.strictEqual(command.aliases(), undefined);
  });

  it('should set multiple aliases and chain the command', function() {
    const result = command.aliases(['a', 'b', 'c']);
    assert.deepStrictEqual(command.aliases(), ['a', 'b', 'c']);
    assert.strictEqual(result, command);
  });

  it('should add aliases to existing ones', function() {
    command.alias('x');
    command.aliases(['y', 'z']);
    assert.deepStrictEqual(command.aliases(), ['x', 'y', 'z']);
  });

  it('should handle empty alias array', function() {
    command.alias('existing');
    const result = command.aliases([]);
    assert.deepStrictEqual(command.aliases(), ['existing']);
    assert.strictEqual(result, command);
  });

  it('should ignore duplicate aliases', function() {
    command.aliases(['dup', 'dup', 'unique']);
    assert.deepStrictEqual(command.aliases(), ['dup', 'unique']);
  });

  it('should work with alias() and aliases() together', function() {
    command.alias('first');
    command.aliases(['second', 'third']);
    command.alias('fourth');
    assert.deepStrictEqual(command.aliases(), ['first', 'second', 'third', 'fourth']);
  });
});
