const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.action', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command('test');
  });

  it('should call action callback with correct arguments', () => {
    let receivedArgs;
    command
      .argument('<arg1>')
      .argument('[arg2]')
      .action(function(arg1, arg2, options, cmd) {
        receivedArgs = [...arguments];
        return 'result';
      });

    const actionArgs = ['value1', 'value2', 'extra'];
    command._actionHandler(actionArgs);

    assert.deepStrictEqual(receivedArgs, [
      'value1', 
      'value2',
      command.opts(),
      command
    ]);
  });

  it('should handle storeOptionsAsProperties mode', () => {
    command._storeOptionsAsProperties = true;
    let receivedOptions;
    command.action((arg, options) => {
      receivedOptions = options;
    });

    command._actionHandler(['arg']);
    assert.strictEqual(receivedOptions, command);
  });

  it('should slice arguments to match registered count', () => {
    const receivedArgs = [];
    command
      .argument('<arg1>')
      .action(function(arg1, options, cmd) {
        receivedArgs.push(...arguments);
      });

    command._actionHandler(['value1', 'extra1', 'extra2']);
    assert.strictEqual(receivedArgs.length, 3); // arg1 + options + cmd
    assert.strictEqual(receivedArgs[0], 'value1');
  });

  it('should handle no registered arguments', () => {
    let receivedArgs;
    command.action(function(options, cmd) {
      receivedArgs = [...arguments];
    });

    command._actionHandler(['extra1', 'extra2']);
    assert.strictEqual(receivedArgs.length, 2); // only options + cmd
  });

  it('should maintain correct this binding', () => {
    let actionThis;
    command.action(function() {
      actionThis = this;
    });

    command._actionHandler([]);
    assert.strictEqual(actionThis, command);
  });

  it('should return the command for chaining', () => {
    const returnValue = command.action(() => {});
    assert.strictEqual(returnValue, command);
  });

  it('should propagate return value from action callback', () => {
    command.action(() => 'test result');
    const result = command._actionHandler([]);
    assert.strictEqual(result, 'test result');
  });
});
