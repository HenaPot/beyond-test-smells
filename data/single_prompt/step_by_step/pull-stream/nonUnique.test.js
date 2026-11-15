const assert = require('assert');
const pull = require('pull-stream');
const pull_stream = require('pull-stream');

describe('nonUnique', () => {
  it('should filter simple array to only duplicates', (done) => {
    pull(
      pull.values([1, 2, 2, 3, 4, 4, 5]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 2, 4, 4]);
        done();
      })
    );
  });

  it('should handle object stream with field', (done) => {
    const data = [
      {id: 1, name: 'a'},
      {id: 2, name: 'b'},
      {id: 1, name: 'c'},
      {id: 3, name: 'd'},
      {id: 2, name: 'e'}
    ];
    
    pull(
      pull.values(data),
      pull_stream.nonUnique('id'),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [
          {id: 1, name: 'c'},
          {id: 2, name: 'e'}
        ]);
        done();
      })
    );
  });

  it('should return empty for no duplicates', (done) => {
    pull(
      pull.values([1, 2, 3]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    pull(
      pull.values([]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should handle multiple duplicates', (done) => {
    pull(
      pull.values([1, 1, 1, 2, 2, 3]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 1, 1, 2, 2]);
        done();
      })
    );
  });

  it('should handle null/undefined values', (done) => {
    pull(
      pull.values([null, undefined, null, 1, undefined]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [null, null, undefined, undefined]);
        done();
      })
    );
  });

  it('should work with mixed types', (done) => {
    pull(
      pull.values(['a', 1, 'a', true, 1, false]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['a', 'a', 1, 1]);
        done();
      })
    );
  });
});
