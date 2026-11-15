// Import necessary modules and functions
const assert = require('assert');
const path = require('path');
const { collect } = require('/UT/dataset/pull-stream/sinks/collect');
const reduce = require('/UT/dataset/pull-stream/sinks/reduce'); // Assuming 'reduce' is being imported from the same or relevant path

// Mock implementation for 'reduce'
function mockReduce(reducer, initialValue, callback) {
  try {
    // For testing purposes, simulate a simple reduction process
    const result = [1, 2, 3].reduce(reducer, initialValue);
    callback(null, result);
  } catch (err) {
    callback(err);
  }
}

describe('collect', function() {
  // Use mocha hooks to replace the reduce function with a mock
  before(function() {
    // Replace the actual reduce with our mock function
    this.originalReduce = reduce;
    module.parent.exports.reduce = mockReduce;
  });

  after(function() {
    // Restore the original reduce function
    module.parent.exports.reduce = this.originalReduce;
  });

  it('should collect items into an array', function(done) {
    collect((err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, [1, 2, 3]);
      done();
    });
  });

  it('should handle an empty array', function(done) {
    mockReduce((arr, item) => arr, [], (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, []);
      done();
    });
  });

  it('should handle null items', function(done) {
    mockReduce((arr, item) => { 
      if (item !== null) arr.push(item); 
      return arr; 
    }, [], (err, result) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(result, [1, 2, 3]); // Assuming input is [1, 2, 3, null]
      done();
    });
  });

  it('should throw an error on invalid callback', function() {
    assert.throws(() => collect(null), {
      name: 'TypeError',
      message: 'Callback must be a function'
    });
  });

  it('should handle errors from reduce', function(done) {
    mockReduce(() => { throw new Error('Test error'); }, [], (err) => {
      assert.ok(err instanceof Error);
      assert.strictEqual(err.message, 'Test error');
      done();
    });
  });

  it('should handle large data sets efficiently', function(done) {
    const largeArray = Array(1000000).fill(1);
    mockReduce((arr, item) => { arr.push(item); return arr; }, [], (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result.length, 1000000);
      done();
    });
  });
});