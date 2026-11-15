const assert = require('assert');
const pull_stream = require('pull-stream');
const { read, collect, values } = pull_stream;

describe('pull-stream.unique', () => {
  it('filters duplicate primitive values', (done) => {
    pull_stream(
      values([1, 2, 2, 3, 1, 4]),
      pull_stream.unique(),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('handles null and undefined values', (done) => {
    pull_stream(
      values([null, undefined, null, 'a', undefined]),
      pull_stream.unique(),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [null, undefined, 'a']);
        done();
      })
    );
  });

  it('uses property for uniqueness when field specified', (done) => {
    const data = [
      {id: 1, name: 'a'},
      {id: 2, name: 'b'},
      {id: 1, name: 'c'},
      {id: 3, name: 'd'}
    ];
    pull_stream(
      values(data),
      pull_stream.unique('id'),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, data.slice(0, 3).filter((_, i) => i !== 2));
        done();
      })
    );
  });

  it('returns duplicates when invert=true', (done) => {
    pull_stream(
      values(['a', 'b', 'a', 'c', 'b', 'd']),
      pull_stream.unique(null, true),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['a', 'b']);
        done();
      })
    );
  });

  it('returns empty for all unique when inverted', (done) => {
    pull_stream(
      values([1, 2, 3, 4]),
      pull_stream.unique(null, true),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('handles mixed data types properly', (done) => {
    pull_stream(
      values([1, '1', 1, true, 'true', true]),
      pull_stream.unique(),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, '1', true, 'true']);
        done();
      })
    );
  });

  it('works with empty stream', (done) => {
    pull_stream(
      values([]),
      pull_stream.unique(),
      collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });
});
