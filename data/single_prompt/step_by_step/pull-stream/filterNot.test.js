const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable, drain } = require('pull-stream/sources');
const filterNot = pull_stream.filterNot;

describe('pull-stream.filterNot', () => {
  it('should filter out matching values (function test)', (done) => {
    const input = [1, 2, 3, 4, 5];
    const isEven = x => x % 2 === 0;
    
    pull_stream(
      pull_stream.values(input),
      filterNot(isEven),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 3, 5]);
        done();
      })
    );
  });

  it('should filter out matching values (value test)', (done) => {
    const input = ['a', 'b', 'a', 'c', 'a'];
    
    pull_stream(
      pull_stream.values(input),
      filterNot('a'),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, ['b', 'c']);
        done();
      })
    );
  });

  it('should pass all through if nothing matches', (done) => {
    const input = [1, 3, 5];
    const isEven = x => x % 2 === 0;
    
    pull_stream(
      pull_stream.values(input),
      filterNot(isEven),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, input);
        done();
      })
    );
  });

  it('should output nothing if everything matches', (done) => {
    const input = [2, 4, 6];
    const isEven = x => x % 2 === 0;
    
    pull_stream(
      pull_stream.values(input),
      filterNot(isEven),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    pull_stream(
      pull_stream.values([]),
      filterNot(() => true),
      pull_stream.collect((err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should propagate errors from test function', (done) => {
    const error = new Error('test error');
    const testFn = () => { throw error; };
    
    pull_stream(
      pull_stream.values([1, 2, 3]),
      filterNot(testFn),
      pull_stream.collect((err, result) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should throw if test is not a function or value', () => {
    assert.throws(() => {
      filterNot(null);
    }, /function or value expected/);
  });
});
