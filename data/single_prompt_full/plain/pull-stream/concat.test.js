const assert = require('assert');
const pull_stream = require('pull-stream');
const { describe, it } = require('mocha');

describe('pull_stream.concat', () => {
  it('should concatenate an empty stream into an empty string', (done) => {
    pull_stream(
      pull_stream.values([]),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '');
        done();
      })
    );
  });

  it('should concatenate a single string', (done) => {
    pull_stream(
      pull_stream.values(['hello']),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'hello');
        done();
      })
    );
  });

  it('should concatenate multiple strings in order', (done) => {
    pull_stream(
      pull_stream.values(['a', 'b', 'c']),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'abc');
        done();
      })
    );
  });

  it('should handle non-string values by converting them to strings', (done) => {
    pull_stream(
      pull_stream.values([1, 2, 3]),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '123');
        done();
      })
    );
  });

  it('should handle mixed string and non-string values', (done) => {
    pull_stream(
      pull_stream.values(['num:', 42, ' is answer']),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'num:42 is answer');
        done();
      })
    );
  });

  it('should propagate errors from the source stream', (done) => {
    const error = new Error('test error');
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(error);
    };

    pull_stream(
      source,
      pull_stream.concat((err, result) => {
        assert.strictEqual(err, error);
        assert.strictEqual(result, undefined);
        done();
      })
    );
  });
});
