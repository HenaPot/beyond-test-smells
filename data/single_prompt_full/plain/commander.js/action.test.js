const assert = require('assert');
const commander = require('commander');
const { Command } = commander;

describe('Command.prototype.action', () => {
  it('should call the action callback with correct arguments', () => {
    const cmd = new Command('test');
    const expectedArg = 'testArg';
    const expectedOptionValue = 'testOptionValue';
    
    cmd.argument('<arg>')
      .option('--option <value>')
      .action((arg, options, command) => {
        assert.strictEqual(arg, expectedArg);
        assert.strictEqual(options.option, expectedOptionValue);
        assert.strictEqual(command, cmd);
      });
    
    cmd.parse(['node', 'test', expectedArg, '--option', expectedOptionValue], { from: 'user' });
  });

  it('should handle action with storeOptionsAsProperties=true', () => {
    const cmd = new Command('test');
    cmd.storeOptionsAsProperties(true);
    
    const expectedArg = 'testArg';
    const expectedOptionValue = 'testOptionValue';
    
    cmd.argument('<arg>')
      .option('--option <value>')
      .action((arg, command) => {
        assert.strictEqual(arg, expectedArg);
        assert.strictEqual(command.option, expectedOptionValue);
        assert.strictEqual(command, cmd);
      });
    
    cmd.parse(['node', 'test', expectedArg, '--option', expectedOptionValue], { from: 'user' });
  });

  it('should pass correct number of arguments to action callback', () => {
    const cmd = new Command('test');
    const args = [];
    
    cmd.argument('<arg1>')
      .argument('[arg2]')
      .action((arg1, arg2, options, command) => {
        args.push(arg1, arg2);
        assert.strictEqual(typeof options, 'object');
        assert.strictEqual(command, cmd);
      });
    
    cmd.parse(['node', 'test', 'value1', 'value2'], { from: 'user' });
    assert.deepStrictEqual(args, ['value1', 'value2']);
  });

  it('should handle action callback with only command parameter', () => {
    const cmd = new Command('test');
    let called = false;
    
    cmd.action((command) => {
      called = true;
      assert.strictEqual(command, cmd);
    });
    
    cmd.parse(['node', 'test'], { from: 'user' });
    assert.strictEqual(called, true);
  });

  it('should return the command instance for chaining', () => {
    const cmd = new Command('test');
    const returned = cmd.action(() => {});
    assert.strictEqual(returned, cmd);
  });
});
