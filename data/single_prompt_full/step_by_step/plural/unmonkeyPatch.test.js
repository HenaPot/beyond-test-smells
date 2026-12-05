const assert = require('assert');
const plural = require('plural');

describe('plural.unmonkeyPatch', function() {
  beforeEach(function() {
    // Ensure the patch is applied before each test
    if (typeof String.prototype.plural !== 'function') {
      plural.monkeyPatch();
    }
  });

  it('should remove the plural method from String prototype', function() {
    plural.unmonkeyPatch();
    assert.strictEqual(String.prototype.plural, null);
  });

  it('should not throw when called multiple times', function() {
    plural.unmonkeyPatch();
    assert.doesNotThrow(() => plural.unmonkeyPatch());
    assert.strictEqual(String.prototype.plural, null);
  });

  it('should not affect other String prototype methods', function() {
    const originalToString = String.prototype.toString;
    plural.unmonkeyPatch();
    assert.strictEqual(String.prototype.toString, originalToString);
  });

  it('should work even if plural was modified', function() {
    String.prototype.plural = 'not a function';
    plural.unmonkeyPatch();
    assert.strictEqual(String.prototype.plural, null);
  });

  it('should make plural calls fail after unmonkeyPatch', function() {
    plural.unmonkeyPatch();
    assert.throws(() => 'test'.plural(), {
      message: /plural is not a function/
    });
  });
});
