const assert = require('assert');
const pull_stream = require('pull-stream');
const { keys } = pull_stream;

describe('pull-stream.keys', () => {
  it('should return a stream of object keys', (done) => {
    const obj = { a: 1, b: 2, c: 3 };
    const expected = ['a', 'b', 'c'];
    const result = [];

    pull_stream(
      keys(obj),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, expected);
        done();
      })
    );
  });

  it('should return empty stream for empty object', (done) => {
    pull_stream(
      keys({}),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should only return own properties', (done) => {
    function Test() {
      this.own = 1;
    }
    Test.prototype.inherited = 2;

    const obj = new Test();
    pull_stream(
      keys(obj),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, ['own']);
        done();
      })
    );
  });

  it('should throw for non-object input', () => {
    assert.throws(() => keys(123), TypeError);
    assert.throws(() => keys('string'), TypeError);
    assert.throws(() => keys(null), TypeError);
    assert.throws(() => keys(undefined), TypeError);
  });

  it('should not include symbol keys', (done) => {
    const sym = Symbol('test');
    const obj = { [sym]: 1, a: 2 };
    pull_stream(
      keys(obj),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, ['a']);
        done();
      })
    );
  });
});
