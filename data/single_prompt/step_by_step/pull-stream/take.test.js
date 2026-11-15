const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable } = require('stream');

describe('pull-stream.take', () => {
  function createSourceArray(arr) {
    return function (end, cb) {
      if (end) return cb(end);
      if (arr.length === 0) return cb(true);
      cb(null, arr.shift());
    };
  }

  it('should take N items when given a number', (done) => {
    const source = [1, 2, 3, 4, 5];
    pull_stream(
      createSourceArray([...source]),
      pull_stream.take(3),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3]);
        done();
      })
    );
  });

  it('should take items until test returns falsy', (done) => {
    const source = [1, 2, 3, 4, 5];
    pull_stream(
      createSourceArray([...source]),
      pull_stream.take(x => x < 4),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3]);
        done();
      })
    );
  });

  it('should include last failing item when last:true', (done) => {
    const source = [1, 2, 3, 4, 5];
    pull_stream(
      createSourceArray([...source]),
      pull_stream.take(x => x < 4, { last: true }),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should work with empty source', (done) => {
    pull_stream(
      createSourceArray([]),
      pull_stream.take(5),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle source shorter than requested count', (done) => {
    pull_stream(
      createSourceArray([1, 2]),
      pull_stream.take(5),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2]);
        done();
      })
    );
  });

  it('should propagate errors', (done) => {
    const error = new Error('test error');
    function errorSource(end, cb) {
      cb(error);
    }

    pull_stream(
      errorSource,
      pull_stream.take(1),
      pull_stream.collect((err, result) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle end signal', (done) => {
    const source = [1, 2, 3];
    let ended = false;
    pull_stream(
      function (end, cb) {
        if (end) {
          ended = true;
          return cb(end);
        }
        if (source.length === 0) return cb(true);
        cb(null, source.shift());
      },
      pull_stream.take(1),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1]);
        assert.strictEqual(ended, false); // termination happens after
        done();
      })
    );
  });
});
