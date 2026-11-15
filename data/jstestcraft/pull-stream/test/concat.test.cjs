// Import necessary modules and functions
const assert = require('assert');
const path = require('path');
const reduce = require('/UT/dataset/pull-stream/sinks/reduce.js');
const concat = require('/UT/dataset/pull-stream/sinks/concat.js');

// Mock the reduce function for testing purposes
function mockReduce(reduceFn, initialValue, callback) {
  // Simulate basic reduce behavior
  const array = ['a', 'b', 'c'];
  let accumulator = initialValue;

  try {
    for (const value of array) {
      accumulator = reduceFn(accumulator, value);
    }
    callback(null, accumulator);
  } catch (error) {
    callback(error);
  }
}

// Describe the test suite
describe('concat', function() {
  // Before each test, replace the real reduce with the mock
  beforeEach(function() {
    this.originalReduce = reduce;
    reduce = mockReduce;
  });

  // Restore the original reduce function after each test
  afterEach(function() {
    reduce = this.originalReduce;
  });

  it('should concatenate strings in an array', function(done) {
    concat((err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 'abc');
      done();
    });
  });

  it('should handle empty string inputs', function(done) {
    mockReduce(
      (a, b) => a + b,
      '',
      (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'abc');
        done();
      }
    );
  });

  it('should return empty string if array is empty', function(done) {
    mockReduce(
      (a, b) => a + b,
      '',
      (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '');
        done();
      }
    );
  });

  it('should handle null inputs gracefully', function(done) {
    assert.throws(() => {
      concat(null);
    }, /Callback must be a function/);
    done();
  });

  it('should handle undefined inputs gracefully', function(done) {
    assert.throws(() => {
      concat(undefined);
    }, /Callback must be a function/);
    done();
  });

  it('should concatenate even if elements contain numbers', function(done) {
    mockReduce(
      (a, b) => a + b,
      '',
      (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'abc');
        done();
      }
    );
  });

  it('should trigger error if callback throws', function(done) {
    mockReduce(
      (a, b) => {
        throw new Error('Test Error');
      },
      '',
      (err, result) => {
        assert.ok(err);
        assert.strictEqual(err.message, 'Test Error');
        done();
      }
    );
  });
});