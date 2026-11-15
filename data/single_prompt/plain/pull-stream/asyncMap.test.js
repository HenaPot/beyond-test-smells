const pull_stream = require('pull-stream');
const assert = require('assert');

describe('asyncMap', () => {
  it('should pass through values when no map function is provided', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapped = pull_stream.asyncMap()(source);

    pull_stream.collect(mapped, (err, results) => {
      assert.ifError(err);
      assert.deepStrictEqual(results, [1, 2, 3]);
      done();
    });
  });

  it('should apply async transformation to values', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapped = pull_stream.asyncMap((num, cb) => {
      process.nextTick(() => cb(null, num * 2));
    })(source);

    pull_stream.collect(mapped, (err, results) => {
      assert.ifError(err);
      assert.deepStrictEqual(results, [2, 4, 6]);
      done();
    });
  });

  it('should handle async errors from mapper', (done) => {
    const error = new Error('mapper error');
    const source = pull_stream.values([1, 2, 3]);
    const mapped = pull_stream.asyncMap((num, cb) => {
      process.nextTick(() => cb(num === 2 ? error : null, num));
    })(source);

    pull_stream.collect(mapped, (err, results) => {
      assert.strictEqual(err, error);
      done();
    });
  });

  it('should handle immediate abort', (done) => {
    const error = new Error('aborted');
    const source = pull_stream.values([1, 2, 3]);
    const mapped = pull_stream.asyncMap((num, cb) => {
      process.nextTick(() => cb(null, num));
    })(source);

    const read = mapped(error, (err) => {
      assert.strictEqual(err, error);
      done();
    });
  });

  it('should handle abort during async processing', (done) => {
    const error = new Error('aborted');
    const source = pull_stream.values([1, 2, 3]);
    const mapped = pull_stream.asyncMap((num, cb) => {
      process.nextTick(() => cb(null, num));
    })(source);

    let count = 0;
    const read = mapped(null, (end, data) => {
      if (count === 1) {
        // Abort after first value is returned
        mapped(error, (err) => {
          assert.strictEqual(err, error);
          done();
        });
      } else {
        count++;
        read(null, () => {}); // request next value
      }
    });
  });

  it('should handle source errors', (done) => {
    const error = new Error('source error');
    const source = (abort, cb) => {
      cb(error);
    };
    const mapped = pull_stream.asyncMap((num, cb) => {
      process.nextTick(() => cb(null, num));
    })(source);

    pull_stream.collect(mapped, (err) => {
      assert.strictEqual(err, error);
      done();
    });
  });

  it('should process values in sequence (not parallel)', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const order = [];
    const mapped = pull_stream.asyncMap((num, cb) => {
      const delay = num === 2 ? 50 : 10;
      setTimeout(() => {
        order.push(num);
        cb(null, num * 2);
      }, delay);
    })(source);

    pull_stream.collect(mapped, (err, results) => {
      assert.ifError(err);
      assert.deepStrictEqual(order, [1, 2, 3]); // Should process in order
      assert.deepStrictEqual(results, [2, 4, 6]);
      done();
    });
  });
});
