const assert = require('assert');
const commander = require('commander');

describe('commander.Option.prototype.hideHelp', function() {
  it('should set hidden to true when called with no arguments', function() {
    const option = new commander.Option('-f, --foo');
    option.hideHelp();
    assert.strictEqual(option.hidden, true);
  });

  it('should set hidden to true when called with true', function() {
    const option = new commander.Option('-f, --foo');
    option.hideHelp(true);
    assert.strictEqual(option.hidden, true);
  });

  it('should set hidden to false when called with false', function() {
    const option = new commander.Option('-f, --foo');
    option.hideHelp(false);
    assert.strictEqual(option.hidden, false);
  });

  it('should set hidden to true when called with truthy values', function() {
    const option = new commander.Option('-f, --foo');
    option.hideHelp(1);
    assert.strictEqual(option.hidden, true);
  });

  it('should set hidden to false when called with falsy values', function() {
    const option = new commander.Option('-f, --foo');
    option.hideHelp(0);
    assert.strictEqual(option.hidden, false);
  });

  it('should return the option instance for chaining', function() {
    const option = new commander.Option('-f, --foo');
    const returnValue = option.hideHelp();
    assert.strictEqual(returnValue, option);
  });
});
