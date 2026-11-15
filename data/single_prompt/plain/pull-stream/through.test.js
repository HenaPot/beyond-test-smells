const pull_stream = require('pull-stream');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('pull-stream through function', () => {
  it('should pass data through without modification when no op is provided', (done) => {
    const values = [1, 2, 3];
    const throughStream = pull_stream.through();

    pull_stream(
      pull_stream.values(values),
      throughStream,
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, values);
        done();
      })
    );
  });

  it('should call the operation function for each data item', (done) => {
    const values = ['a', 'b', 'c'];
    const processed = [];
    const operation = (data) => processed.push(data.toUpperCase());

    const throughStream = pull_stream.through(operation);

    pull_stream(
      pull_stream.values(values),
      throughStream,
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, values); // original data unchanged
        assert.deepStrictEqual(processed, ['A', 'B', 'C']); // processed data
        done();
      })
    );
  });

  it('should call onEnd when the stream ends normally', (done) => {
    let endCalled = false;
    const onEnd = (err) => {
      assert.strictEqual(err, null);
      endCalled = true;
    };

    const throughStream = pull_stream.through(null, onEnd);

    pull_stream(
      pull_stream.values([1]),
      throughStream,
      pull_stream.collect((err) => {
        assert.ifError(err);
        assert.strictEqual(endCalled, true);
        done();
      })
    );
  });

  it('should call onEnd with error when the stream aborts', (done) => {
    const testError = new Error('test error');
    let endCalled = false;
    const onEnd = (err) => {
      assert.strictEqual(err, testError);
      endCalled = true;
    };

    const throughStream = pull_stream.through(null, onEnd);

    pull_stream(
      pull_stream.values([1]),
      throughStream,
      pull_stream.collect((err) => {
        assert.strictEqual(err, testError);
        assert.strictEqual(endCalled, true);
        done();
      })
    )();
  });

  it('should only call onEnd once even if stream ends multiple times', (done) => {
    let callCount = 0;
    const onEnd = () => callCount++;

    const throughStream = pull_stream.through(null, onEnd);

    const read = throughStream((end, cb) => {
      if (end) return cb(end);
      cb(true); // first end (abort)
      cb(true); // second end
    });

    read(true, () => {
      read(true, () => {
        assert.strictEqual(callCount, 1);
        done();
      });
    });
  });

  it('should handle empty streams', (done) => {
    const values = [];
    const processed = [];
    const operation = (data) => processed.push(data);

    const throughStream = pull_stream.through(operation);

    pull_stream(
      pull_stream.values(values),
      throughStream,
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, values);
        assert.deepStrictEqual(processed, []);
        done();
      })
    );
  });
});
