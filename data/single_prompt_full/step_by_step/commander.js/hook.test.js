const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.hook', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Reset internal state for each test
    command._lifeCycleHooks = {};
  });

  it('should add listener for valid event', function() {
    const listener = () => {};
    command.hook('preAction', listener);
    assert.deepStrictEqual(command._lifeCycleHooks.preAction, [listener]);
  });

  it('should initialize array on first listener for event', function() {
    const listener1 = () => {};
    command.hook('postAction', listener1);
    assert.strictEqual(command._lifeCycleHooks.postAction.length, 1);
  });

  it('should append listener to existing array for event', function() {
    const listener1 = () => {};
    const listener2 = () => {};
    command.hook('preSubcommand', listener1);
    command.hook('preSubcommand', listener2);
    assert.strictEqual(command._lifeCycleHooks.preSubcommand.length, 2);
    assert.strictEqual(command._lifeCycleHooks.preSubcommand[1], listener2);
  });

  it('should throw for invalid event', function() {
    assert.throws(() => {
      command.hook('invalidEvent', () => {});
    }, /Unexpected value for event passed to hook/);
  });

  it('should throw for empty event', function() {
    assert.throws(() => {
      command.hook('', () => {});
    }, /Unexpected value for event passed to hook/);
  });

  it('should throw for non-string event', function() {
    assert.throws(() => {
      command.hook(123, () => {});
    }, /Unexpected value for event passed to hook/);
  });

  it('should return command instance for chaining', function() {
    const result = command.hook('preAction', () => {});
    assert.strictEqual(result, command);
  });

  it('should handle undefined listener without error', function() {
    // Not ideal behavior, but testing current implementation
    command.hook('postAction', undefined);
    assert.strictEqual(command._lifeCycleHooks.postAction[0], undefined);
  });
});
