const assert = require('assert');
const commander = require('commander');

describe('commander.Option.prototype.makeOptionMandatory', function() {
  it('should set mandatory to true when called with true', function() {
    const option = new commander.Option('-t, --test');
    option.makeOptionMandatory(true);
    assert.strictEqual(option.mandatory, true);
  });

  it('should set mandatory to true when called without arguments', function() {
    const option = new commander.Option('-t, --test');
    option.makeOptionMandatory();
    assert.strictEqual(option.mandatory, true);
  });

  it('should set mandatory to true when called with truthy value', function() {
    const option = new commander.Option('-t, --test');
    option.makeOptionMandatory('anything');
    assert.strictEqual(option.mandatory, true);
  });

  it('should set mandatory to false when called with false', function() {
    const option = new commander.Option('-t, --test');
    option.makeOptionMandatory(false);
    assert.strictEqual(option.mandatory, false);
  });

  it('should set mandatory to false when called with falsy value', function() {
    const option = new commander.Option('-t, --test');
    option.makeOptionMandatory(0);
    assert.strictEqual(option.mandatory, false);
  });

  it('should return the option instance for chaining', function() {
    const option = new commander.Option('-t, --test');
    const returned = option.makeOptionMandatory();
    assert.strictEqual(returned, option);
  });
});
