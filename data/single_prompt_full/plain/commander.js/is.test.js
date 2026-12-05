const assert = require('assert');
const commander = require('commander');

describe('commander.Option.prototype.is', function() {
  it('should return true when arg matches short option', function() {
    const option = new commander.Option('-s, --long');
    assert.strictEqual(option.is('-s'), true);
  });

  it('should return true when arg matches long option', function() {
    const option = new commander.Option('-s, --long');
    assert.strictEqual(option.is('--long'), true);
  });

  it('should return false when arg does not match either short or long option', function() {
    const option = new commander.Option('-s, --long');
    assert.strictEqual(option.is('-x'), false);
    assert.strictEqual(option.is('--other'), false);
  });

  it('should handle options with only short form', function() {
    const option = new commander.Option('-s');
    assert.strictEqual(option.is('-s'), true);
    assert.strictEqual(option.is('--long'), false);
  });

  it('should handle options with only long form', function() {
    const option = new commander.Option('--long');
    assert.strictEqual(option.is('--long'), true);
    assert.strictEqual(option.is('-s'), false);
  });

  it('should be case sensitive for option matching', function() {
    const option = new commander.Option('-s, --long');
    assert.strictEqual(option.is('-S'), false);
    assert.strictEqual(option.is('--LONG'), false);
  });
});
