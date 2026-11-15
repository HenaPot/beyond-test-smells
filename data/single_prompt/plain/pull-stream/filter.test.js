const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull-stream.filter', () => {
  it('should filter values based on a predicate function', (done) => {
    const testData = [1, 2, 3, 4, 5];
    const isEven = (x) => x % 2 === 0;
    
    pull_stream(
      pull_stream.values(testData),
      pull_stream.filter(isEven),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4]);
        done();
      })
    );
  });

  it('should handle empty input', (done) => {
    pull_stream(
      pull_stream.values([]),
      pull_stream.filter(() => true),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should handle regex test', (done) => {
    const testData = ['apple', 'banana', 'cherry', 'date'];
    const fruitWithA = /a/;
    
    pull_stream(
      pull_stream.values(testData),
      pull_stream.filter(fruitWithA),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['apple', 'banana', 'date']);
        done();
      })
    );
  });

  it('should propagate errors', (done) => {
    const testError = new Error('test error');
    const source = (end, cb) => cb(testError);
    
    pull_stream(
      source,
      pull_stream.filter(() => true),
      pull_stream.collect((err) => {
        assert.strictEqual(err, testError);
        done();
      })
    );
  });

  it('should handle end condition', (done) => {
    const testData = [1, 2, 3];
    let count = 0;
    const isEven = (x) => x % 2 === 0;
    
    pull_stream(
      pull_stream.values(testData),
      pull_stream.filter(isEven),
      pull_stream.drain(
        (value) => {
          count++;
          assert(count <= 1, 'should only get one value');
        },
        (err) => {
          assert.ifError(err);
          assert.strictEqual(count, 1);
          done();
        }
      )
    );
  });

  it('should work with async sources', (done) => {
    const testData = [1, 2, 3, 4, 5];
    const isOdd = (x) => x % 2 !== 0;
    
    // Create an async source by adding a delay
    function asyncSource(read) {
      return function (end, cb) {
        read(end, (end, data) => {
          setTimeout(() => cb(end, data), 10);
        });
      };
    }
    
    pull_stream(
      pull_stream.values(testData),
      asyncSource,
      pull_stream.filter(isOdd),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 3, 5]);
        done();
      })
    );
  });
});
