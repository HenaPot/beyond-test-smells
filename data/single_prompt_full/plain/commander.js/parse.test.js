const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.parse', function() {
  let cmd;

  beforeEach(function() {
    // Create a fresh command instance before each test
    cmd = new commander.Command();
  });

  it('should return the command instance for chaining', function() {
    const result = cmd.parse([]);
    assert.strictEqual(result, cmd);
  });

  it('should parse empty arguments array', function() {
    cmd.parse([]);
    assert.deepStrictEqual(cmd.args, []);
    assert.deepStrictEqual(cmd.processedArgs, []);
  });

  it('should parse simple arguments', function() {
    cmd.parse(['node', 'script.js', 'arg1', 'arg2']);
    assert.deepStrictEqual(cmd.args, ['arg1', 'arg2']);
  });

  it('should accept parseOptions argument', function() {
    cmd.parse(['node', 'script.js', '--option'], { from: 'user' });
    assert.deepStrictEqual(cmd.args, ['--option']);
  });

  it('should handle command with options', function() {
    cmd.option('--verbose');
    cmd.parse(['node', 'script.js', '--verbose']);
    assert.strictEqual(cmd.opts().verbose, true);
  });

  it('should handle command with arguments', function() {
    cmd.argument('<file>');
    cmd.parse(['node', 'script.js', 'test.txt']);
    assert.strictEqual(cmd.processedArgs[0], 'test.txt');
  });

  it('should handle combined options and arguments', function() {
    cmd.option('--output <dir>');
    cmd.argument('<file>');
    cmd.parse(['node', 'script.js', '--output', 'dist', 'input.txt']);
    assert.strictEqual(cmd.opts().output, 'dist');
    assert.strictEqual(cmd.processedArgs[0], 'input.txt');
  });

  it('should parse from process.argv when no arguments provided', function() {
    // Mock process.argv for this test
    const originalArgv = process.argv;
    process.argv = ['node', 'script.js', 'defaultArg'];

    try {
      cmd.parse();
      assert.deepStrictEqual(cmd.args, ['defaultArg']);
    } finally {
      // Restore original process.argv
      process.argv = originalArgv;
    }
  });
});
