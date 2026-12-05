const assert = require('assert');
const commander = require('commander');
const { Command } = commander;

describe('Command.prototype.parseAsync', function() {
  let command;

  beforeEach(function() {
    command = new Command();
  });

  it('should return the command instance', async function() {
    const result = await command.parseAsync([]);
    assert.strictEqual(result, command);
  });

  it('should handle empty argv array', async function() {
    await command.parseAsync([]);
    // Verify no errors and command is in expected state
    assert.deepStrictEqual(command.args, []);
  });

  it('should handle non-empty argv array', async function() {
    command.argument('<file>');
    await command.parseAsync(['test.txt']);
    assert.strictEqual(command.args[0], 'test.txt');
  });

  it('should handle undefined parseOptions', async function() {
    await command.parseAsync([], undefined);
    assert.deepStrictEqual(command.args, []);
  });

  it('should handle parseOptions', async function() {
    // This test depends on what options commander actually supports
    await command.parseAsync([], { from: 'user' });
    assert.deepStrictEqual(command.args, []);
  });

  it('should reject with error for invalid argv (non-array)', async function() {
    try {
      await command.parseAsync('not-an-array');
      assert.fail('Should have thrown error');
    } catch (err) {
      assert(err instanceof Error);
    }
  });

  it('should propagate errors from _parseCommand', async function() {
    // Setup a command that will fail during parsing
    command.action(() => {
      throw new Error('Test error');
    });

    try {
      await command.parseAsync(['fail']);
      assert.fail('Should have thrown error');
    } catch (err) {
      assert.strictEqual(err.message, 'Test error');
    }
  });

  it('should properly await async command handlers', async function() {
    let handlerCompleted = false;
    
    command.action(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
      handlerCompleted = true;
    });

    await command.parseAsync(['async-test']);
    assert.strictEqual(handlerCompleted, true);
  });

  it('should maintain command chainability', async function() {
    const result = await command
      .option('--test')
      .parseAsync(['--test']);
    assert.strictEqual(result, command);
    assert(command.opts().test);
  });
});
