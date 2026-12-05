const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.count', () => {
  it('should count from 0 to Infinity by default', (done) => {
    const expected = [0, 1, 2, 3, 4]; // First 5 values
    const actual = [];
    const source = pull_stream.count();

    function readNext() {
      source(null, (end, value) => {
        if (end === true) {
          assert.fail('Stream should not end by default');
          return done();
        }
        if (end) {
          return done(end);
        }

        actual.push(value);
        
        if (actual.length === expected.length) {
          assert.deepStrictEqual(actual, expected);
          done();
        } else {
          readNext();
        }
      });
    }

    readNext();
  });

  it('should count from 0 to specified max value', (done) => {
    const max = 5;
    const expected = [0, 1, 2, 3, 4, 5];
    const actual = [];
    const source = pull_stream.count(max);

    function readNext() {
      source(null, (end, value) => {
        if (end) {
          assert.strictEqual(end, true);
          assert.deepStrictEqual(actual, expected);
          return done();
        }

        actual.push(value);
        readNext();
      });
    }

    readNext();
  });

  it('should end immediately if end signal is received', (done) => {
    const source = pull_stream.count();
    let callbackCalled = false;

    source(true, (end, value) => {
      callbackCalled = true;
      assert.strictEqual(end, true);
      assert.strictEqual(value, undefined);
    });

    // Ensure the callback was called synchronously
    assert.ok(callbackCalled);
    done();
  });

  it('should handle multiple reads correctly', (done) => {
    const max = 3;
    const expected = [0, 1, 2, 3];
    const actual = [];
    const source = pull_stream.count(max);

    // Read all values at once
    for (let i = 0; i <= max; i++) {
      source(null, (end, value) => {
        if (end) {
          assert.strictEqual(end, true);
        } else {
          actual.push(value);
        }

        if (actual.length + (end ? 1 : 0) === expected.length + 1) {
          assert.deepStrictEqual(actual, expected);
          done();
        }
      });
    }
  });
});
