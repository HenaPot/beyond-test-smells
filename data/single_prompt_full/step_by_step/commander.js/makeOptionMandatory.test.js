const assert = require('node:assert');
const commander = require('commander');

describe('Option.prototype.makeOptionMandatory', function() {
  let option;

  beforeEach(function() {
    option = new commander.Option('-t, --test');
  });

  it('should make option mandatory when called with no arguments', function() {
    const result = option.makeOptionMandatory();
    assert.strictEqual(option.mandatory, true);
    assert.strictEqual(result, option);
  });

  it('should make option mandatory when called with true', function() {
    const result = option.makeOptionMandatory(true);
    assert.strictEqual(option.mandatory, true);
    assert.strictEqual(result, option);
  });

  it('should make option optional when called with false', function() {
    const result = option.makeOptionMandatory(false);
    assert.strictEqual(option.mandatory, false);
    assert.strictEqual(result, option);
  });

  it('should coerce truthy values to true', function() {
    option.makeOptionMandatory('truthy');
    assert.strictEqual(option.mandatory, true);

    option.makeOptionMandatory(1);
    assert.strictEqual(option.mandatory, true);

    option.makeOptionMandatory({});
    assert.strictEqual(option.mandatory, true);
  });

  it('should coerce falsy values to false', function() {
    option.makeOptionMandatory('');
    assert.strictEqual(option.mandatory, false);

    option.makeOptionMandatory(0);
    assert.strictEqual(option.mandatory, false);

    option.makeOptionMandatory(null);
    assert.strictEqual(option.mandatory, false);

    option.makeOptionMandatory(undefined);
    assert.strictEqual(option.mandatory, true); // default when undefined
  });

  it('should always return the option instance', function() {
    assert.strictEqual(option.makeOptionMandatory(), option);
    assert.strictEqual(option.makeOptionMandatory(true), option);
    assert.strictEqual(option.makeOptionMandatory(false), option);
    assert.strictEqual(option.makeOptionMandatory('test'), option);
  });
});
