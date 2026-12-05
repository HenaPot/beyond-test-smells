const assert = require('assert');
const pull_stream = require('pull-stream');
const { describe, it } = require('mocha');

describe('pull-stream.filter', () => {
  it('should filter values based on the test function', (done) => {
    const testFilter = x => x % 2 === 0; // keep even numbers
    const filterStream = pull_stream.filter(testFilter);

    const values = [1, 2, 3, 4, 5];
    const expected = [2, 4];
    const result = [];

    pull_stream(
      pull_stream.values(values),
      filterStream,
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, expected);
        done();
      })
    );
  });

  it('should handle empty streams', (done) => {
    const testFilter = x => x > 10;
    const filterStream = pull_stream.filter(testFilter);

    pull_stream(
      pull_stream.values([]),
      filterStream,
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, []);
        done();
      })
    );
  });

  it('should work with regex test', (done) => {
    const testFilter = /^a/; // strings starting with 'a'
    const filterStream = pull_stream.filter(testFilter);

    const values = ['apple', 'banana', 'avocado', 'orange'];
    const expected = ['apple', 'avocado'];
    const result = [];

    pull_stream(
      pull_stream.values(values),
      filterStream,
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, expected);
        done();
      })
    );
  });

  it('should propagate end signals', (done) => {
    const testFilter = () => true;
    const filterStream = pull_stream.filter(testFilter);

    pull_stream(
      pull_stream.values([]),
      filterStream,
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, []);
        done();
      })
    );
  });

  it('should handle errors in the source stream', (done) => {
    const testFilter = x => x > 0;
    const filterStream = pull_stream.filter(testFilter);

    const error = new Error('test error');
    function source(abort, cb) {
      cb(error);
    }

    pull_stream(
      source,
      filterStream,
      pull_stream.collect((err, data) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });
});
