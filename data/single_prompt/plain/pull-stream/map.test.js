const assert = require('assert');
const pull_stream = require('pull-stream');
const { map } = pull_stream;

describe('pull-stream.map', () => {
  it('should work with an empty source', (done) => {
    const source = (abort, cb) => cb(true);
    const mapper = map(x => x * 2);
    const stream = mapper(source);

    stream(null, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, null);
      done();
    });
  });

  it('should map values using the provided function', (done) => {
    const values = [1, 2, 3];
    const source = (abort, cb) => {
      if (values.length === 0) return cb(true);
      cb(null, values.shift());
    };

    const mapper = map(x => x * 2);
    const stream = mapper(source);
    const results = [];

    function next() {
      stream(null, (end, data) => {
        if (end) {
          assert.deepStrictEqual(results, [2, 4, 6]);
          done();
        } else {
          results.push(data);
          next();
        }
      });
    }

    next();
  });

  it('should handle property name as mapper', (done) => {
    const objects = [{x: 1}, {x: 2}, {x: 3}];
    const source = (abort, cb) => {
      if (objects.length === 0) return cb(true);
      cb(null, objects.shift());
    };

    const mapper = map('x');
    const stream = mapper(source);
    const results = [];

    function next() {
      stream(null, (end, data) => {
        if (end) {
          assert.deepStrictEqual(results, [1, 2, 3]);
          done();
        } else {
          results.push(data);
          next();
        }
      });
    }

    next();
  });

  it('should propagate errors from the mapper function', (done) => {
    const values = [1, 2, 3];
    const source = (abort, cb) => {
      if (values.length === 0) return cb(true);
      cb(null, values.shift());
    };

    const error = new Error('Mapper failed');
    const mapper = map(x => {
      if (x === 2) throw error;
      return x;
    });
    const stream = mapper(source);
    const results = [];

    function next() {
      stream(null, (end, data) => {
        if (data === 1) {
          results.push(data);
          return next();
        }
        assert.strictEqual(end, error);
        assert.deepStrictEqual(results, [1]);
        done();
      });
    }

    next();
  });

  it('should return identity function when no mapper provided', () => {
    const identity = map();
    assert.strictEqual(identity, pull_stream.id);
  });

  it('should handle abort signal', (done) => {
    const values = [1, 2, 3];
    const source = (abort, cb) => {
      if (abort) return cb(abort);
      if (values.length === 0) return cb(true);
      cb(null, values.shift());
    };

    const mapper = map(x => x * 2);
    const stream = mapper(source);
    const abortError = new Error('Aborted');

    stream(abortError, (end, data) => {
      assert.strictEqual(end, abortError);
      assert.strictEqual(data, undefined);
      done();
    });
  });
});
