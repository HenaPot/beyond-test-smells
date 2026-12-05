const assert = require('assert');
const pull_stream = require('pull-stream');
const { unique } = pull_stream;

describe('pull-stream.unique', () => {
  it('should filter out duplicate values by default', (done) => {
    pull_stream(
      pull_stream.values([1, 2, 2, 3, 1, 4]),
      unique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should handle object properties for uniqueness', (done) => {
    const data = [
      { id: 1, name: 'a' },
      { id: 2, name: 'b' },
      { id: 1, name: 'c' },
      { id: 3, name: 'd' }
    ];
    
    pull_stream(
      pull_stream.values(data),
      unique('id'),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [data[0], data[1], data[3]]);
        done();
      })
    );
  });

  it('should return only duplicates when invert=true', (done) => {
    pull_stream(
      pull_stream.values(['a', 'b', 'a', 'c', 'b', 'd']),
      unique(null, true),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, ['a', 'b']);
        done();
      })
    );
  });

  it('should handle null/undefined values', (done) => {
    pull_stream(
      pull_stream.values([null, undefined, 1, null, undefined, 2]),
      unique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [null, undefined, 1, 2]);
        done();
      })
    );
  });

  it('should work with custom field function', (done) => {
    const data = [
      { val: 'a' },
      { val: 'b' },
      { val: 'a' }
    ];
    
    pull_stream(
      pull_stream.values(data),
      unique(item => item.val.toUpperCase()),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [data[0], data[1]]);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    pull_stream(
      pull_stream.values([]),
      unique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle mixed types in same stream', (done) => {
    // Note: '1' (string) and 1 (number) are different keys
    pull_stream(
      pull_stream.values(['1', 1, '1', 1, '2']),
      unique(),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, ['1', 1, '2']);
        done();
      })
    );
  });
});
