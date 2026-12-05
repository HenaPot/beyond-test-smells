const assert = require('assert');
const plural = require('plural');

describe('plural.unmonkeyPatch', function() {
  beforeEach(function() {
    // Ensure the patch is applied before each test
    String.prototype.plural = function() { return 'test'; };
  });

  afterEach(function() {
    // Clean up after each test
    if (String.prototype.plural) {
      plural.unmonkeyPatch();
    }
  });

  it('should remove the plural method from String.prototype', function() {
    // Verify the patch exists before removal
    assert.strictEqual(typeof String.prototype.plural, 'function');
    
    // Call the function under test
    plural.unmonkeyPatch();
    
    // Verify the patch was removed
    assert.strictEqual(String.prototype.plural, null);
  });

  it('should be safe to call multiple times', function() {
    // First call
    plural.unmonkeyPatch();
    assert.strictEqual(String.prototype.plural, null);
    
    // Second call
    plural.unmonkeyPatch();
    assert.strictEqual(String.prototype.plural, null);
  });

  it('should not affect other String.prototype properties', function() {
    // Store original properties count
    const originalPropertyCount = Object.getOwnPropertyNames(String.prototype).length;
    
    plural.unmonkeyPatch();
    
    // Verify no other properties were added or removed
    const newPropertyCount = Object.getOwnPropertyNames(String.prototype).length;
    assert.strictEqual(newPropertyCount, originalPropertyCount);
  });
});
