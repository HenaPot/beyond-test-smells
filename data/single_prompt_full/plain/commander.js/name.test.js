const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.name', function() {
  it('should return undefined when no name is set', function() {
    const cmd = new commander.Command();
    assert.strictEqual(cmd.name(), undefined);
  });

  it('should return the current name when called without arguments', function() {
    const cmd = new commander.Command();
    cmd._name = 'test-command';
    assert.strictEqual(cmd.name(), 'test-command');
  });

  it('should set the name when called with a string argument', function() {
    const cmd = new commander.Command();
    const result = cmd.name('new-command');
    assert.strictEqual(cmd._name, 'new-command');
    assert.strictEqual(result, cmd); // should return the command instance for chaining
  });

  it('should allow chaining of name() calls', function() {
    const cmd = new commander.Command();
    cmd
      .name('first-name')
      .name('second-name');
    assert.strictEqual(cmd._name, 'second-name');
  });

  it('should handle empty string as a valid name', function() {
    const cmd = new commander.Command();
    cmd.name('');
    assert.strictEqual(cmd._name, '');
  });
});
