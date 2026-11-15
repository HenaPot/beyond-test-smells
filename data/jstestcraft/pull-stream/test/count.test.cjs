// Test file for count.js
const assert = require('assert');
const count = require('/UT/dataset/pull-stream/sources/count.js');

describe('count', function() {

  it('should return a function', function() {
    const result = count();
    assert.strictEqual(typeof result, 'function');
  });

  it('should count from 0 to max when max is provided', function(done) {
    const max = 3;
    const counter = count(max);
    const expectedValues = [0, 1, 2, 3];

    function next(end, value) {
      if (end === true) {
        assert.strictEqual(value, undefined);
        return done();
      }
      assert.strictEqual(value, expectedValues.shift());
      counter(null, next);
    }

    counter(null, next);
  });

  it('should count indefinitely when max is Infinity', function(done) {
    const counter = count();
    let callCount = 0;

    function next(end, value) {
      if (callCount === 10) {
        assert.strictEqual(value, 9);
        return done();
      }
      assert.strictEqual(value, callCount);
      callCount++;
      counter(null, next);
    }

    counter(null, next);
  });

  it('should handle undefined max value', function(done) {
    const counter = count(undefined);
    let callCount = 0;

    function next(end, value) {
      if (callCount === 10) {
        assert.strictEqual(value, 9);
        return done();
      }
      assert.strictEqual(value, callCount);
      callCount++;
      counter(null, next);
    }

    counter(null, next);
  });

  it('should handle negative max value, returning immediately', function(done) {
    const counter = count(-1);

    counter(null, function(end, value) {
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should return an error if end is passed', function(done) {
    const counter = count(3);

    counter('end', function(end, value) {
      assert.strictEqual(end, 'end');
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should not call callback more than once per invocation', function(done) {
    const counter = count(3);
    let callCount = 0;

    counter(null, function(end, value) {
      callCount++;
      assert.strictEqual(callCount, 1);
      done();
    });
  });

});