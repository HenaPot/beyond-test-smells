const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.infinite', function() {
  it('should generate infinite values using default Math.random', function(done) {
    const source = pull_stream.infinite();
    let count = 0;
    
    function read() {
      source(null, function(end, value) {
        assert(!end, 'Should not end');
        assert.strictEqual(typeof value, 'number', 'Value should be a number');
        assert(value >= 0 && value < 1, 'Value should be between 0 and 1 (Math.random)');
        
        if (++count < 5) {
          read(); // Read more values
        } else {
          done(); // Test complete
        }
      });
    }
    
    read();
  });

  it('should use custom generator function when provided', function(done) {
    let counter = 0;
    const customGenerator = () => counter++;
    const source = pull_stream.infinite(customGenerator);
    
    source(null, function(end, value) {
      assert(!end, 'Should not end');
      assert.strictEqual(value, 0, 'First value should be 0');
      
      source(null, function(end, value) {
        assert(!end, 'Should not end');
        assert.strictEqual(value, 1, 'Second value should be 1');
        done();
      });
    });
  });

  it('should handle end signal', function(done) {
    const source = pull_stream.infinite();
    const endSignal = new Error('test end');
    
    source(endSignal, function(end, value) {
      assert.strictEqual(end, endSignal, 'Should propagate end signal');
      assert.strictEqual(value, undefined, 'No value should be returned on end');
      done();
    });
  });

  it('should not call callback when cb is not provided on end', function() {
    const source = pull_stream.infinite();
    // This test passes if it doesn't throw when called without callback
    source(true);
  });
});
