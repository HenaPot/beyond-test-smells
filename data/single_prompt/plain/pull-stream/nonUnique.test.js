const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.nonUnique', () => {
  it('should return non-unique items when no field is specified', (done) => {
    pull_stream(
      pull_stream.values([1, 2, 2, 3, 4, 4, 5]),
      pull_stream.nonUnique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [2, 4]);
        done();
      })
    );
  });

  it('should return non-unique items based on object field', (done) => {
    pull_stream(
      pull_stream.values([
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
        { id: 2, name: 'Charlie' },
        { id: 3, name: 'David' },
        { id: 3, name: 'Eve' },
      ]),
      pull_stream.nonUnique('id'),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [
          { id: 2, name: 'Bob' },
          { id: 2, name: 'Charlie' },
          { id: 3, name: 'David' },
          { id: 3, name: 'Eve' }
        ]);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    pull_stream(
      pull_stream.values([]),
      pull_stream.nonUnique('anyField'),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle stream with all unique items', (done) => {
    pull_stream(
      pull_stream.values([1, 2, 3, 4, 5]),
      pull_stream.nonUnique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle stream with all non-unique items', (done) => {
    pull_stream(
      pull_stream.values(['a', 'a', 'a']),
      pull_stream.nonUnique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, ['a', 'a']);
        done();
      })
    );
  });
});
