// Import the necessary modules
const assert = require('assert');
const flatten = require('/UT/dataset/pull-stream/throughs/flatten.js');

// Mock utility functions
function once(value) {
  let called = false;
  return function (abort, cb) {
    if (called) return cb(true);
    called = true;
    cb(null, value);
  };
}

function values(array) {
  let i = 0;
  return function (abort, cb) {
    if (abort) return cb(abort);
    if (i >= array.length) return cb(true);
    cb(null, array[i++]);
  };
}

describe('flatten', function () {
  it('should return a function that processes a stream', function (done) {
    const read = flatten()(values([1, 2, 3]));
    const results = [];
    read(null, function next(err, data) {
      if (err === true) {
        assert.deepStrictEqual(results, [1, 2, 3]);
        return done();
      }
      results.push(data);
      read(null, next);
    });
  });

  it('should handle aborting the stream', function (done) {
    const read = flatten()(values([1, 2, 3]));
    read(true, function (err, data) {
      assert.strictEqual(err, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle empty input stream', function (done) {
    const read = flatten()(values([]));
    read(null, function (err, data) {
      assert.strictEqual(err, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should process nested streams', function (done) {
    const read = flatten()(values([
      values([1, 2]), 
      values([3, 4])
    ]));
    const results = [];
    read(null, function next(err, data) {
      if (err === true) {
        assert.deepStrictEqual(results, [1, 2, 3, 4]);
        return done();
      }
      results.push(data);
      read(null, next);
    });
  });

  it('should handle stream ending mid-flow', function (done) {
    const read = flatten()(once(null));
    read(null, function (err, data) {
      assert.strictEqual(err, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle non-function stream gracefully', function (done) {
    const read = flatten()(once('not a function'));
    read(null, function (err, data) {
      assert.strictEqual(err, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should correctly handle errors in stream', function (done) {
    const errorStream = function (abort, cb) {
      cb(new Error('Stream Error'));
    };
    const read = flatten()(errorStream);
    read(null, function (err, data) {
      assert.strictEqual(err.message, 'Stream Error');
      assert.strictEqual(data, undefined);
      done();
    });
  });
});