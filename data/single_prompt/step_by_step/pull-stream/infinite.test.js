const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.infinite', function() {
  it('should use Math.random as default generator', function(done) {
    const source = pull_stream.infinite();
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert.strictEqual(typeof value, 'number');
      assert(value >= 0 && value < 1); // Math.random range
      done();
    });
  });

  it('should use provided generator function', function(done) {
    const mockValue = 42;
    const mockGenerator = () => mockValue;
    const source = pull_stream.infinite(mockGenerator);
    
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert.strictEqual(value, mockValue);
      done();
    });
  });

  it('should terminate when end is truthy', function(done) {
    const source = pull_stream.infinite();
    source(true, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should generate multiple values when called repeatedly', function(done) {
    let counter = 0;
    const generator = () => counter++;
    const source = pull_stream.infinite(generator);
    
    source(null, function(end, value1) {
      assert.strictEqual(value1, 0);
      
      source(null, function(end, value2) {
        assert.strictEqual(value2, 1);
        done();
      });
    });
  });

  it('should handle null end value correctly', function(done) {
    const source = pull_stream.infinite();
    source(null, function(end, value) {
      assert.strictEqual(end, null);
      assert(value !== undefined);
      done();
    });
  });
});
