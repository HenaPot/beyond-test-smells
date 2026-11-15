const pull_stream = require('pull-stream');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('pull_stream.filter', () => {
  it('should filter with a function predicate', (done) => {
    const input = [1, 2, 3, 4, 5];
    const expected = [2, 4];
    
    pull_stream(
      pull_stream.values(input),
      pull_stream.filter(x => x % 2 === 0),
      pull_stream.collect((err, actual) => {
        assert.ifError(err);
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should filter with a regex predicate', (done) => {
    const input = ['apple', 'banana', 'cherry', 'date'];
    const expected = ['apple', 'date'];
    
    pull_stream(
      pull_stream.values(input),
      pull_stream.filter(/a.e$/), // matches 'apple' and 'date'
      pull_stream.collect((err, actual) => {
        assert.ifError(err);
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should handle empty input', (done) => {
    pull_stream(
      pull_stream.values([]),
      pull_stream.filter(x => true),
      pull_stream.collect((err, actual) => {
        assert.ifError(err);
        assert.deepStrictEqual(actual, []);
        done();
      })
    );
  });

  it('should handle no matches', (done) => {
    const input = [1, 3, 5];
    
    pull_stream(
      pull_stream.values(input),
      pull_stream.filter(x => x % 2 === 0),
      pull_stream.collect((err, actual) => {
        assert.ifError(err);
        assert.deepStrictEqual(actual, []);
        done();
      })
    );
  });

  it('should pass through all items when all match', (done) => {
    const input = [2, 4, 6];
    const expected = [2, 4, 6];
    
    pull_stream(
      pull_stream.values(input),
      pull_stream.filter(x => x % 2 === 0),
      pull_stream.collect((err, actual) => {
        assert.ifError(err);
        assert.deepStrictEqual(actual, expected);
        done();
      })
    );
  });

  it('should handle stream errors', (done) => {
    const error = new Error('test error');
    const source = (end, cb) => cb(error);
    
    pull_stream(
      source,
      pull_stream.filter(x => true),
      pull_stream.collect((err, actual) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should propagate end signal', (done) => {
    let ended = false;
    const source = (end, cb) => {
      if (end === true) {
        ended = true;
        return cb(end);
      }
      cb(true); // end immediately
    };
    
    pull_stream(
      source,
      pull_stream.filter(x => true),
      pull_stream.collect((err) => {
        assert.ok(ended, 'should propagate end');
        done();
      })
    );
  });
});
