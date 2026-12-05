const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.values', () => {
  it('should emit values from an array and end', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const expected = [1, 2, 3, true];
    let i = 0;

    function next(end, actual) {
      if (end === true) {
        assert.strictEqual(i, 3); // Should have read all values
        done();
        return;
      }
      assert.strictEqual(actual, expected[i++]);
      source(null, next);
    }

    source(null, next);
  });

  it('should emit values from an object and end', (done) => {
    const source = pull_stream.values({a: 1, b: 2});
    const results = [];
    let count = 0;

    function next(end, value) {
      if (end === true) {
        assert.deepStrictEqual(results.sort(), [1, 2]);
        done();
        return;
      }
      results.push(value);
      count++;
      source(null, next);
    }

    source(null, next);
  });

  it('should immediately end for null/undefined input', (done) => {
    const source = pull_stream.values(null);
    source(null, (end) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should handle abort with callback', (done) => {
    let abortCalled = false;
    const onAbort = (err) => {
      abortCalled = true;
      assert.strictEqual(err, 'test error');
    };

    const source = pull_stream.values([1, 2, 3], onAbort);
    source('test error', (err) => {
      assert.strictEqual(err, 'test error');
      assert.strictEqual(abortCalled, true);
      done();
    });
  });

  it('should immediately complete for empty array', (done) => {
    const source = pull_stream.values([]);
    source(null, (end) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should handle multiple reads after completion', (done) => {
    const source = pull_stream.values([1]);
    let count = 0;

    function next(end) {
      count++;
      if (count === 1) {
        assert.strictEqual(end, null);
        source(null, next);
      } else {
        assert.strictEqual(end, true);
        source(null, (end) => {
          assert.strictEqual(end, true);
          done();
        });
      }
    }

    source(null, (end, value) => {
      assert.strictEqual(value, 1);
      next(end);
    });
  });
});
