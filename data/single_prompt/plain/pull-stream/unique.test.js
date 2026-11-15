const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.unique', function() {
  it('should filter out duplicate values by default', function(done) {
    const source = pull_stream.values([1, 2, 2, 3, 1, 4]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, [1, 2, 3, 4]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should work with object fields', function(done) {
    const source = pull_stream.values([
      {id: 1, name: 'Alice'},
      {id: 2, name: 'Bob'},
      {id: 1, name: 'Alice'},
      {id: 3, name: 'Charlie'}
    ]);
    const uniqueStream = pull_stream.unique('id');
    const sink = pull_stream.collect(function(err, result) {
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

  it('should work with custom field function', function(done) {
    const source = pull_stream.values([
      {name: 'Alice'},
      {name: 'Bob'},
      {name: 'Alice'},
      {name: 'Charlie'}
    ]);
    const uniqueStream = pull_stream.unique(function(item) {
      return item.name.toLowerCase();
    });
    const sink = pull_stream.collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, [
        {name: 'Alice'},
        {name: 'Bob'},
        {name: 'Charlie'}
      ]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should invert behavior when invert is true', function(done) {
    const source = pull_stream.values([1, 2, 2, 3, 1, 4]);
    const uniqueStream = pull_stream.unique(null, true);
    const sink = pull_stream.collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, [2, 1]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should handle empty stream', function(done) {
    const source = pull_stream.values([]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, []);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });

  it('should handle single item stream', function(done) {
    const source = pull_stream.values([42]);
    const uniqueStream = pull_stream.unique();
    const sink = pull_stream.collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, [42]);
      done();
    });

    pull_stream(source, uniqueStream, sink);
  });
});
