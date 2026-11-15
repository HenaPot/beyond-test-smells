// Import necessary modules
const assert = require('assert');
const empty = require('/UT/dataset/pull-stream/sources/empty');

describe('empty', function() {
  it('should return a function', function() {
    const result = empty();
    assert.strictEqual(typeof result, 'function', 'The result should be a function');
  });

  describe('returned function', function() {
    it('should call callback with true when invoked', function(done) {
      const fn = empty();
      fn(null, function(result) {
        assert.strictEqual(result, true, 'The callback should be called with true');
        done();
      });
    });

    it('should handle abort parameter correctly even though it\'s ignored', function(done) {
      const fn = empty();
      fn('someAbortValue', function(result) {
        assert.strictEqual(result, true, 'The callback should still be called with true');
        done();
      });
    });

    it('should handle undefined as abort parameter', function(done) {
      const fn = empty();
      fn(undefined, function(result) {
        assert.strictEqual(result, true, 'The callback should still be called with true');
        done();
      });
    });

    it('should handle null callback without errors', function() {
      const fn = empty();
      assert.doesNotThrow(() => {
        fn(null, null);
      }, 'Function should not throw error when callback is null');
    });

    it('should handle invocation without callback gracefully', function() {
      const fn = empty();
      assert.doesNotThrow(() => {
        fn();
      }, 'Function should not throw error when no callback is provided');
    });
  });
});