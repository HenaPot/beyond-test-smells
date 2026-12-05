const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.storeOptionsAsProperties', function() {
  beforeEach(function() {
    this.command = new commander.Command();
  });

  it('should set _storeOptionsAsProperties to true when called with no argument', function() {
    this.command.storeOptionsAsProperties();
    assert.strictEqual(this.command._storeOptionsAsProperties, true);
  });

  it('should set _storeOptionsAsProperties to true when called with true', function() {
    this.command.storeOptionsAsProperties(true);
    assert.strictEqual(this.command._storeOptionsAsProperties, true);
  });

  it('should set _storeOptionsAsProperties to false when called with false', function() {
    this.command.storeOptionsAsProperties(false);
    assert.strictEqual(this.command._storeOptionsAsProperties, false);
  });

  it('should return the command instance for chaining', function() {
    const result = this.command.storeOptionsAsProperties();
    assert.strictEqual(result, this.command);
  });

  it('should throw when called after adding options', function() {
    this.command.option('-f, --foo');
    assert.throws(
      () => this.command.storeOptionsAsProperties(),
      /call .storeOptionsAsProperties\(\) before adding options/
    );
  });

  it('should throw when called after setting option values', function() {
    this.command._optionValues = { foo: 'bar' };
    assert.throws(
      () => this.command.storeOptionsAsProperties(),
      /call .storeOptionsAsProperties\(\) before setting option values/
    );
  });

  it('should handle falsy values correctly', function() {
    this.command.storeOptionsAsProperties(0);
    assert.strictEqual(this.command._storeOptionsAsProperties, false);
    this.command.storeOptionsAsProperties('');
    assert.strictEqual(this.command._storeOptionsAsProperties, false);
    this.command.storeOptionsAsProperties(null);
    assert.strictEqual(this.command._storeOptionsAsProperties, false);
  });
});
