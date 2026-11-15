const assert = require('assert');
const pull = require('pull-stream');
const pull_stream = require('pull-stream');

describe('pull_stream.keys', () => {
  it('should return a stream of object keys', (done) => {
    const obj = { a: 1, b: 2, c: 3 };
    pull(
      pull_stream.keys(obj),
      pull.collect((err, keys) => {
        assert.ifError(err);
        assert.deepStrictEqual(keys, ['a', 'b', 'c']);
        done();
      })
    );
  });

  it('should return empty stream for empty object', (done) => {
    pull(
      pull_stream.keys({}),
      pull.collect((err, keys) => {
        assert.ifError(err);
        assert.deepStrictEqual(keys, []);
        done();
      })
    );
  });

  it('should only include own properties', (done) => {
    const parent = { a: 1 };
    const child = Object.create(parent);
    child.b = 2;
    
    pull(
      pull_stream.keys(child),
      pull.collect((err, keys) => {
        assert.ifError(err);
        assert.deepStrictEqual(keys, ['b']);
        done();
      })
    );
  });

  it('should throw error for non-object input', () => {
    assert.throws(() => pull_stream.keys(42), TypeError);
    assert.throws(() => pull_stream.keys('string'), TypeError);
    assert.throws(() => pull_stream.keys(null), TypeError);
    assert.throws(() => pull_stream.keys(undefined), TypeError);
  });
});
