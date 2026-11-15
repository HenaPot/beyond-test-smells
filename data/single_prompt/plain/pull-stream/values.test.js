const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.values', function() {
  it('should handle empty array input', function(done) {
    const source = pull_stream.values([]);
    source(null, function(end, data) {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle null input', function(done) {
    const source = pull_stream.values(null);
    source(null, function(end, data) {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should handle undefined input', function(done) {
    const source = pull_stream.values();
    source(null, function(end, data) {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should iterate through array values', function(done) {
    const testArray = [1, 2, 3];
    const source = pull_stream.values(testArray);
    let index = 0;

    function next() {
      source(null, function(end, data) {
        if (end) {
          assert.strictEqual(index, testArray.length);
          done();
        } else {
          assert.strictEqual(data, testArray[index]);
          index++;
          next();
        }
      });
    }

    next();
  });

  it('should convert object to array of values', function(done) {
    const testObject = {a: 1, b: 2, c: 3};
    const source = pull_stream.values(testObject);
    const expectedValues = Object.values(testObject);
    let index = 0;

    function next() {
      source(null, function(end, data) {
        if (end) {
          assert.strictEqual(index, expectedValues.length);
          done();
        } else {
          assert.strictEqual(data, expectedValues[index]);
          index++;
          next();
        }
      });
    }

    next();
  });

  it('should handle abort signal', function(done) {
    const testArray = [1, 2, 3];
    const source = pull_stream.values(testArray);
    const abortError = new Error('Aborted');

    source(abortError, function(end, data) {
      assert.strictEqual(end, abortError);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should call onAbort callback when aborted', function(done) {
    const testArray = [1, 2, 3];
    let abortCalled = false;
    const abortError = new Error('Aborted');

    const source = pull_stream.values(testArray, function(err) {
      abortCalled = true;
      assert.strictEqual(err, abortError);
    });

    source(abortError, function() {
      assert(abortCalled);
      done();
    });
  });
});
