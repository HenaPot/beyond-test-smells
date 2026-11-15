const assert = require('assert');
const drain = require('/UT/dataset/pull-stream/sinks/drain.js'); // assuming drain is another module to import
const reduce = require('/UT/dataset/pull-stream/sinks/reduce.js');

describe('reduce', function () {
  
  it('should handle no initial accumulator with callback', function (done) {
    const reducer = (acc, data) => acc + data;
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, 1);
      cb(true);
    };

    reduce(reducer, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 1);
      done();
    })(source);
  });

  it('should handle initial accumulator with callback', function (done) {
    const reducer = (acc, data) => acc + data;
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, 1);
      cb(true);
    };

    reduce(reducer, 5, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 6);
      done();
    })(source);
  });

  it('should return a sink when only the reducer and accumulator are provided', function () {
    const reducer = (acc, data) => acc + data;
    const sink = reduce(reducer, 0);
    assert.strictEqual(typeof sink, 'function');
  });

  it('should handle errors correctly', function (done) {
    const reducer = (acc, data) => {
      throw new Error('Reducer error');
    };
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, 1);
      cb(true);
    };

    reduce(reducer, 5, (err) => {
      assert.ok(err instanceof Error);
      assert.strictEqual(err.message, 'Reducer error');
      done();
    })(source);
  });

  it('should handle being ended immediately', function (done) {
    const reducer = (acc, data) => acc + data;
    const source = (end, cb) => {
      cb(true);
    };

    reduce(reducer, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, null);
      done();
    })(source);
  });

  it('should maintain the correct accumulator when processing multiple items', function (done) {
    const reducer = (acc, data) => acc + data;
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, 1);
      cb(null, 2);
      cb(true);
    };

    reduce(reducer, 0, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 3);
      done();
    })(source);
  });

  it('should support async operations in the reducer', function (done) {
    const reducer = (acc, data) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(acc + data), 10);
      });
    };
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, 1);
      cb(null, 2);
      cb(true);
    };

    reduce(async (acc, data) => await reducer(acc, data), 0, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 3);
      done();
    })(source);
  });

  it('should handle null or undefined inputs gracefully', function (done) {
    const reducer = (acc, data) => acc + (data || 0);
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(null, null);
      cb(null, undefined);
      cb(true);
    };

    reduce(reducer, 0, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 0);
      done();
    })(source);
  });

  it('should not break with empty source', function (done) {
    const reducer = (acc, data) => acc + data;
    const source = (end, cb) => {
      cb(true);
    };

    reduce(reducer, 0, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 0);
      done();
    })(source);
  });
});