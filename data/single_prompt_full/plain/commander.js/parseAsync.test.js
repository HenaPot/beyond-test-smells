const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.parseAsync', () => {
  it('should return the command instance', async () => {
    const cmd = new commander.Command();
    const result = await cmd.parseAsync([]);
    assert.strictEqual(result, cmd);
  });

  it('should parse empty arguments', async () => {
    const cmd = new commander.Command();
    await cmd.parseAsync([]);
    assert.strictEqual(cmd.args.length, 0);
  });

  it('should parse command arguments', async () => {
    const cmd = new commander.Command();
    cmd.argument('<file>', 'file to process');
    await cmd.parseAsync(['test.txt']);
    assert.deepStrictEqual(cmd.args, ['test.txt']);
  });

  it('should handle options', async () => {
    const cmd = new commander.Command();
    cmd.option('-d, --debug', 'enable debug mode');
    await cmd.parseAsync(['--debug']);
    assert.strictEqual(cmd.opts().debug, true);
  });

  it('should handle async action', async () => {
    const cmd = new commander.Command();
    let executed = false;
    cmd.action(async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
      executed = true;
    });
    await cmd.parseAsync([]);
    assert.strictEqual(executed, true);
  });

  it('should handle parseOptions', async () => {
    const cmd = new commander.Command();
    cmd.argument('[arg]');
    await cmd.parseAsync(['test'], { from: 'user' });
    assert.deepStrictEqual(cmd.args, ['test']);
  });

  it('should maintain chainability', async () => {
    const cmd = new commander.Command();
    const result = await cmd.parseAsync([]).option('-v, --verbose', 'verbose output');
    assert.strictEqual(result, cmd);
    assert.notStrictEqual(cmd.options.length, 0);
  });
});
