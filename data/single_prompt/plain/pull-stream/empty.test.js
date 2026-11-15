const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.empty', () => {
  it('should return a function', () => {
    const result = pull_stream.empty();
    assert.strictEqual(typeof result, 'function');
  });

  it('should call the callback with true immediately (end signal)', (done) => {
    const emptyStream = pull_stream.empty();
    let called = false;

    emptyStream(null, (end) => {
      called = true;
      assert.strictEqual(end, true);
      done();
    });

    assert(called, 'callback should be called synchronously');
  });

  it('should ignore abort signal and still end', (done) => {
    const emptyStream = pull_stream.empty();
    let called = false;

    emptyStream(true, (end) => {
      called = true;
      assert.strictEqual(end, true);
      done();
    });

    assert(called, 'callback should be called synchronously');
  });

  it('should not produce any values', (done) => {
    const emptyStream = pull_stream.empty();
    let count = 0;

    // Verify no readable values
    function read() {
      emptyStream(null, (end) => {
        assert.strictEqual(end, true);
        if (count === 0) {
          done();
        }
      });
      count++;
    }

    read();
  });

  it('should work with pull-stream pipeline', (done) => {
    pull_stream(
      pull_stream.empty(),
      pull_stream.collect((err, array) => {
        assert.ifError(err);
        assert.deepStrictEqual(array, []);
        done();
      })
    );
  });
});
