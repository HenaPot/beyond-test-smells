const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.infinite', () => {
  it('should generate infinite values using default Math.random', (done) => {
    const stream = pull_stream.infinite();
    let count = 0;
    
    const read = function() {
      stream(null, (end, value) => {
        if (end) return done(new Error('Stream ended unexpectedly'));
        
        assert.strictEqual(typeof value, 'number');
        assert.ok(value >= 0 && value < 1, 'Value should be between 0 and 1');
        
        count++;
        if (count >= 5) {
          return done();
        }
        read();
      });
    };
    
    read();
  });

  it('should use custom generator function when provided', (done) => {
    const customValue = 42;
    const customGenerator = () => customValue;
    const stream = pull_stream.infinite(customGenerator);
    
    stream(null, (end, value) => {
      if (end) return done(new Error('Stream ended unexpectedly'));
      
      assert.strictEqual(value, customValue);
      done();
    });
  });

  it('should handle stream end signal', (done) => {
    const stream = pull_stream.infinite();
    
    stream(true, (end, value) => {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should not call callback when no cb provided and stream ends', () => {
    const stream = pull_stream.infinite();
    
    // This should not throw
    stream(true);
    
    // Test passes if we get here
    assert.ok(true);
  });

  it('should generate different values on each call', (done) => {
    const stream = pull_stream.infinite();
    const values = new Set();
    
    const read = function() {
      stream(null, (end, value) => {
        if (end) return done(new Error('Stream ended unexpectedly'));
        
        values.add(value);
        
        if (values.size < 3) {
          return read();
        }
        
        assert.strictEqual(values.size, 3, 'Should get 3 different values');
        done();
      });
    };
    
    read();
  });
});
