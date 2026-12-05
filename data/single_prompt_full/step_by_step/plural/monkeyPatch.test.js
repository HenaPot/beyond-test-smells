const assert = require('assert');
const plural = require('plural');

describe('plural.monkeyPatch', function() {
  let originalPrototype;

  beforeEach(function() {
    // Store original state before each test
    originalPrototype = String.prototype.plural;
  });

  afterEach(function() {
    // Restore original state after each test
    String.prototype.plural = originalPrototype;
  });

  it('should add plural method to String.prototype when not present', function() {
    // Ensure it's not present initially
    assert.strictEqual(String.prototype.plural, undefined);

    // Apply monkey patch
    plural.monkeyPatch();

    // Check method was added
    assert.strictEqual(typeof String.prototype.plural, 'function');
  });

  it('added plural method should delegate to plural() correctly', function() {
    plural.monkeyPatch();
    
    // Test basic pluralization
    assert.strictEqual('apple'.plural(1), 'apple');
    assert.strictEqual('apple'.plural(2), 'apples');
    
    // Test edge cases
    assert.strictEqual(''.plural(1), '');
    assert.strictEqual(''.plural(2), '');
  });

  it('should throw error when String.prototype.plural already exists', function() {
    // Manually add the method
    String.prototype.plural = function() { return 'test'; };
    
    // Attempt to monkey patch should throw
    assert.throws(
      () => plural.monkeyPatch(),
      Error,
      'Unable to add plural function to String object'
    );
  });

  it('should not modify original string value', function() {
    plural.monkeyPatch();
    const str = 'test';
    str.plural(2);
    assert.strictEqual(str, 'test');
  });

  it('should handle various number inputs correctly', function() {
    plural.monkeyPatch();
    
    assert.strictEqual('box'.plural(0), 'boxes');
    assert.strictEqual('box'.plural(1), 'box');
    assert.strictEqual('box'.plural(2), 'boxes');
    assert.strictEqual('box'.plural(100), 'boxes');
  });
});
