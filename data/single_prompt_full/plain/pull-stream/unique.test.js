const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.unique', () => {
  it('should filter out duplicate values by default', (done) => {
    const source = pull_stream.values([1, 2, 2, 3, 1, 4]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [1, 2, 3, 4]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should work with custom field selector', (done) => {
    const source = pull_stream.values([
      {id: 1, name: 'Alice'},
      {id: 2, name: 'Bob'},
      {id: 1, name: 'Alice2'},
      {id: 3, name: 'Charlie'}
    ]);
    const uniqueStream = pull_stream.unique('id');
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [
        {id: 1, name: 'Alice'},
        {id: 2, name: 'Bob'},
        {id: 3, name: 'Charlie'}
      ]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should work with custom field function', (done) => {
    const source = pull_stream.values([
      {x: 1, y: 1},
      {x: 2, y: 2},
      {x: 1, y: 3},
      {x: 3, y: 4}
    ]);
    const uniqueStream = pull_stream.unique(item => item.x);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [
        {x: 1, y: 1},
        {x: 2, y: 2},
        {x: 3, y: 4}
      ]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should include only duplicates when invert is true', (done) => {
    const source = pull_stream.values([1, 2, 2, 3, 1, 4]);
    const uniqueStream = pull_stream.unique(null, true);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [2, 1]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should handle empty stream', (done) => {
    const source = pull_stream.values([]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, []);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should handle single-item stream', (done) => {
    const source = pull_stream.values([42]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [42]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });
});
