const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.infinite', function() {
  it('should generate values using Math.random by default', function(done) {
    const source = pull_stream.infinite();
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert.strictEqual(typeof value, 'number');
      assert.ok(value >= 0 && value < 1); // Math.random range
      done();
    });
  });

  it('should use provided generator function', function(done) {
    const stubValue = 42;
    const source = pull_stream.infinite(() => stubValue);
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert.strictEqual(value, stubValue);
      done();
    });
  });

  it('should handle stream termination with end=true', function(done) {
    const source = pull_stream.infinite();
    source(true, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should handle undefined generator output', function(done) {
    const source = pull_stream.infinite(() => undefined);
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should not call callback when none provided', function() {
    const source = pull_stream.infinite();
    // This should not throw
    source(true, null);
    source(null, null);
  });

  it('should work with non-boolean end signal', function(done) {
    const source = pull_stream.infinite();
    // pull-stream convention is truthy values act as end signals
    source('end', function(end, value) {
      assert.strictEqual(end, 'end');
      assert.strictEqual(value, undefined);
      done();
    });
  });
});
