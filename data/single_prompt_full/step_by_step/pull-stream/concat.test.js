const assert = require('assert');
const pull_stream = require('pull-stream');
const concat = pull_stream.concat;

describe('pull-stream.concat', () => {
  it('should return empty string for empty stream', (done) => {
    pull_stream(
      pull_stream.values([]),
      concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, '');
        done();
      })
    );
  });

  it('should return single string unchanged', (done) => {
    const input = ['hello'];
    pull_stream(
      pull_stream.values(input),
      concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'hello');
        done();
      })
    );
  });

  it('should concatenate multiple strings', (done) => {
    const input = ['hello', ' ', 'world', '!'];
    pull_stream(
      pull_stream.values(input),
      concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'hello world!');
        done();
      })
    );
  });

  it('should coerce non-string values to strings', (done) => {
    const input = ['num:', 42, ' bool:', true, ' obj:', {key: 'value'}];
    pull_stream(
      pull_stream.values(input),
      concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 'num:42 bool:true obj:[object Object]');
        done();
      })
    );
  });

  it('should handle large amount of data', (done) => {
    const bigStr = 'a'.repeat(10000);
    const input = [bigStr, bigStr];
    pull_stream(
      pull_stream.values(input),
      concat((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result.length, bigStr.length * 2);
        assert.strictEqual(result, bigStr + bigStr);
        done();
      })
    );
  });
});
