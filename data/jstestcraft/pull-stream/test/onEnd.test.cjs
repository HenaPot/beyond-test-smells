// Import the required modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const onEnd = require('/UT/dataset/pull-stream/sinks/on-end.js');

// Mock implementation of the 'drain' function
function drain(data, done) {
  if (typeof done !== 'function') {
    throw new TypeError('callback must be a function');
  }
  // Simulate a successful asynchronous operation
  setTimeout(() => done(null), 10);
}

describe('onEnd', function() {
  it('should return a function when invoked', function() {
    const result = onEnd(() => {});
    assert.strictEqual(typeof result, 'function');
  });
  
  it('should pass through the "done" callback correctly', function(done) {
    const mockCallback = (err) => {
      assert.strictEqual(err, null);
      done();
    };
    const result = onEnd(mockCallback);
    result();
  });

  it('should throw error if done is not a function', function() {
    assert.throws(() => {
      onEnd(null);
    }, {
      name: 'TypeError',
      message: 'callback must be a function'
    });
  });
  
  it('should correctly handle asynchronous callback', function(done) {
    const result = onEnd((err) => {
      assert.strictEqual(err, null);
      done();
    });
    // Simulate calling the function returned by onEnd
    result();
  });

  it('should handle edge case of empty callback', function() {
    assert.throws(() => {
      onEnd(undefined);
    }, {
      name: 'TypeError',
      message: 'callback must be a function'
    });
  });

  it('should test with a synchronous-like execution', function(done) {
    let called = false;
    const result = onEnd(() => {
      called = true;
      assert.strictEqual(called, true);
      done();
    });
    assert.strictEqual(called, false);
    result();
  });

  // Since onEnd doesn't handle complex data, security vulnerabilities like DoS or injections are not applicable.
});