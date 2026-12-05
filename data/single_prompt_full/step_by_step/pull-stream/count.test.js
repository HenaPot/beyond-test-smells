const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.count', () => {
  it('should count infinitely when no max is provided', () => {
    const source = pull_stream.count();
    let i = 0;
    // Test first 100 values
    while (i < 100) {
      source(null, (end, value) => {
        assert.strictEqual(end, null);
        assert.strictEqual(value, i);
        i++;
      });
    }
  });

  it('should count up to and including max', () => {
    const max = 5;
    const source = pull_stream.count(max);
    const expected = [0, 1, 2, 3, 4, 5];
    let i = 0;
    
    while (i <= max) {
      source(null, (end, value) => {
        if (i === max) {
          assert.strictEqual(value, max);
          // Next call should end
          source(null, (end, value) => {
            assert.strictEqual(end, true);
          });
        } else {
          assert.strictEqual(end, null);
          assert.strictEqual(value, expected[i]);
        }
        i++;
      });
    }
  });

  it('should immediately end when max is 0', () => {
    const source = pull_stream.count(0);
    source(null, (end, value) => {
      assert.strictEqual(end, null);
      assert.strictEqual(value, 0);
      // Next call should end
      source(null, (end, value) => {
        assert.strictEqual(end, true);
      });
    });
  });

  it('should immediately end when max is negative', () => {
    const source = pull_stream.count(-1);
    source(null, (end, value) => {
      assert.strictEqual(end, true);
    });
  });

  it('should handle stream termination', () => {
    const source = pull_stream.count();
    source(true, (end, value) => {
      assert.strictEqual(end, true);
    });
  });

  it('should treat non-numeric max as Infinity', () => {
    const source = pull_stream.count('not a number');
    let i = 0;
    // Test first 5 values to verify it's counting
    while (i < 5) {
      source(null, (end, value) => {
        assert.strictEqual(end, null);
        assert.strictEqual(value, i);
        i++;
      });
    }
  });
});
