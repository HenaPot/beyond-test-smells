const assert = require('assert');
const pull_stream = require('pull-stream');
const pull = require('pull-stream');

describe('pull_stream.concat', () => {
  it('should concatenate an empty stream', (done) => {
    pull(
      pull.values([]),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '');
        done();
      })
    );
  });

  it('should concatenate a single string', (done) => {
    pull(
      pull.values(['hello']),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'hello');
        done();
      })
    );
  });

  it('should concatenate multiple strings', (done) => {
    pull(
      pull.values(['hello', ' ', 'world', '!']),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'hello world!');
        done();
      })
    );
  });

  it('should handle error in the stream', (done) => {
    const testError = new Error('test error');
    pull(
      pull.values(['hello', testError, 'world']),
      pull_stream.concat((err, result) => {
        assert.strictEqual(err, testError);
        assert.strictEqual(result, undefined);
        done();
      })
    );
  });

  it('should work with non-string values by converting them to strings', (done) => {
    pull(
      pull.values([1, 2, 3]),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '123');
        done();
      })
    );
  });

  it('should handle mixed string and non-string values', (done) => {
    pull(
      pull.values(['value:', 42, true, null]),
      pull_stream.concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'value:42true');
        done();
      })
    );
  });
});
