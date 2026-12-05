const assert = require('assert');
const pull_stream = require('pull-stream');
const pull = require('pull-stream/pull');
const values = require('pull-stream/sources/values');
const collect = require('pull-stream/sinks/collect');

describe('pull_stream.nonUnique', () => {
  it('should return non-unique values from simple array', (done) => {
    const source = values([1, 2, 2, 3, 4, 4, 5]);
    const nonUnique = pull_stream.nonUnique();
    
    pull(
      source,
      nonUnique,
      collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [2, 4]);
        done();
      })
    );
  });

  it('should return non-unique objects by field', (done) => {
    const source = values([
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 2, name: 'Charlie' },
      { id: 3, name: 'David' },
      { id: 4, name: 'Eve' },
      { id: 4, name: 'Frank' }
    ]);
    const nonUnique = pull_stream.nonUnique('id');
    
    pull(
      source,
      nonUnique,
      collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [
          { id: 2, name: 'Charlie' },
          { id: 4, name: 'Frank' }
        ]);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    const source = values([]);
    const nonUnique = pull_stream.nonUnique();
    
    pull(
      source,
      nonUnique,
      collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle stream with all unique values', (done) => {
    const source = values([1, 2, 3, 4, 5]);
    const nonUnique = pull_stream.nonUnique();
    
    pull(
      source,
      nonUnique,
      collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });
});
