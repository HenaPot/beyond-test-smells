const assert = require('assert');
const pull = require('pull-stream');
const pull_stream = require('pull-stream');

describe('pull_stream.nonUnique', () => {
  it('should return non-unique primitive values', (done) => {
    pull(
      pull.values([1, 2, 2, 3, 4, 4, 4, 5]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 2, 4, 4, 4]);
        done();
      })
    );
  });

  it('should return non-unique objects by field', (done) => {
    const data = [
      {id: 1, name: 'Alice'},
      {id: 2, name: 'Bob'},
      {id: 1, name: 'Alice2'},
      {id: 3, name: 'Charlie'},
      {id: 2, name: 'Bob2'}
    ];

    pull(
      pull.values(data),
      pull_stream.nonUnique('id'),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [
          {id: 1, name: 'Alice2'},
          {id: 2, name: 'Bob2'}
        ]);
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

  it('should treat undefined field as whole object/value', (done) => {
    const data = [
      {id: 1},
      {id: 1},
      {id: 2},
      {id: 1, extra: true},
      {id: 2}
    ];

    pull(
      pull.values(data),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [
          {id: 1},
          {id: 2}
        ]);
        done();
      })
    );
  });

  it('should handle mixed types when no field specified', (done) => {
    pull(
      pull.values(['a', 'a', 1, 1, '1', true, true, false]),
      pull_stream.nonUnique(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['a', 1, true]);
        done();
      })
    );
  });
});
