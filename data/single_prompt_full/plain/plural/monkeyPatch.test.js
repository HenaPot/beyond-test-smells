const assert = require('assert');
const plural = require('plural');

describe('plural.monkeyPatch', function() {
  beforeEach(function() {
    // Store original String.prototype.plural if it exists
    this.originalPlural = String.prototype.plural;
  });

  afterEach(function() {
    // Restore String.prototype.plural after each test
    if (this.originalPlural !== undefined) {
      String.prototype.plural = this.originalPlural;
    } else {
      delete String.prototype.plural;
    }
  });

  it('should add plural function to String.prototype when not already defined', function() {
    delete String.prototype.plural;
    assert.strictEqual(String.prototype.plural, undefined);
    
    plural.monkeyPatch();
    
    assert.strictEqual(typeof String.prototype.plural, 'function');
    assert.strictEqual('word'.plural(1), 'word');
    assert.strictEqual('word'.plural(2), 'words');
  });

  it('should throw an error when String.prototype.plural is already defined', function() {
    String.prototype.plural = function() { return 'custom'; };
    
    assert.throws(
      () => plural.monkeyPatch(),
      {
        name: 'Error',
        message: 'Unable to add plural function to String object'
      }
    );
    
    // Verify the original implementation wasn't overwritten
    assert.strictEqual('word'.plural(), 'custom');
  });

  it('should properly delegate to the plural function', function() {
    delete String.prototype.plural;
    plural.monkeyPatch();
    
    assert.strictEqual('apple'.plural(1), 'apple');
    assert.strictEqual('apple'.plural(2), 'apples');
    assert.strictEqual('child'.plural(1), 'child');
    assert.strictEqual('child'.plural(2), 'children');
  });
});
