const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.hook', function() {
  beforeEach(function() {
    // Create a fresh command instance for each test
    this.command = new commander.Command();
  });

  it('should add a listener for a valid event', function() {
    const listener = () => {};
    this.command.hook('preAction', listener);

    assert.strictEqual(this.command._lifeCycleHooks.preAction.length, 1);
    assert.strictEqual(this.command._lifeCycleHooks.preAction[0], listener);
  });

  it('should allow multiple listeners for same event', function() {
    const listener1 = () => {};
    const listener2 = () => {};
    
    this.command.hook('postAction', listener1);
    this.command.hook('postAction', listener2);

    assert.strictEqual(this.command._lifeCycleHooks.postAction.length, 2);
    assert.strictEqual(this.command._lifeCycleHooks.postAction[0], listener1);
    assert.strictEqual(this.command._lifeCycleHooks.postAction[1], listener2);
  });

  it('should return the command instance for chaining', function() {
    const listener = () => {};
    const returnValue = this.command.hook('preSubcommand', listener);

    assert.strictEqual(returnValue, this.command);
  });

  it('should throw error for invalid event type', function() {
    const invalidEvent = 'invalidEvent';
    const listener = () => {};
    
    assert.throws(
      () => this.command.hook(invalidEvent, listener),
      {
        name: 'Error',
        message: `Unexpected value for event passed to hook : '${invalidEvent}'.\nExpecting one of 'preSubcommand', 'preAction', 'postAction'`
      }
    );
  });

  it('should initialize hook array when first listener is added', function() {
    assert.strictEqual(this.command._lifeCycleHooks.preAction, undefined);
    
    const listener = () => {};
    this.command.hook('preAction', listener);
    
    assert(Array.isArray(this.command._lifeCycleHooks.preAction));
  });

  it('should support all allowed event types', function() {
    const listener = () => {};
    
    this.command.hook('preSubcommand', listener);
    this.command.hook('preAction', listener);
    this.command.hook('postAction', listener);
    
    assert.strictEqual(this.command._lifeCycleHooks.preSubcommand.length, 1);
    assert.strictEqual(this.command._lifeCycleHooks.preAction.length, 1);
    assert.strictEqual(this.command._lifeCycleHooks.postAction.length, 1);
  });
});
