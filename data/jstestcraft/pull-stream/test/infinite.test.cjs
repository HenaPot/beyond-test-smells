const assert = require('assert');
const infinite = require('/UT/dataset/pull-stream/sources/infinite.js');

describe('infinite', function() {

  it('should return a function when called', function() {
    const result = infinite();
    assert.strictEqual(typeof result, 'function');
  });

  it('should generate random number by default', function(done) {
    const randomFunction = infinite();
    randomFunction(null, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(typeof result, 'number');
      assert.ok(result >= 0 && result < 1); // Assuming generate is Math.random
      done();
    });
  });

  it('should call callback with error if end is passed', function(done) {
    const randomFunction = infinite();
    randomFunction(new Error('end error'), (err, result) => {
      assert.strictEqual(err.message, 'end error');
      assert.strictEqual(result, undefined);
      done();
    });
  });

  it('should use custom generator function if provided', function(done) {
    const customGenerator = () => 42;
    const customFunction = infinite(customGenerator);
    customFunction(null, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(result, 42);
      done();
    });
  });

  it('should handle null callback gracefully', function() {
    const randomFunction = infinite();
    assert.doesNotThrow(() => {
      randomFunction(null, null);
    });
  });

  it('should handle undefined generator function gracefully', function(done) {
    const undefinedGeneratorFunction = infinite(undefined);
    undefinedGeneratorFunction(null, (err, result) => {
      assert.strictEqual(err, null);
      assert.strictEqual(typeof result, 'number');
      assert.ok(result >= 0 && result < 1); // Assuming generate is Math.random
      done();
    });
  });

  it('should return NaN if generator function returns NaN', function(done) {
    const nanGenerator = () => NaN;
    const nanFunction = infinite(nanGenerator);
    nanFunction(null, (err, result) => {
      assert.strictEqual(err, null);
      assert.ok(Number.isNaN(result));
      done();
    });
  });

  it('should handle synchronous errors in generator function', function(done) {
    const errorGenerator = () => { throw new TypeError('Generator Error'); };
    const errorFunction = infinite(errorGenerator);
    assert.doesNotThrow(() => {
      errorFunction(null, (err) => {
        assert.strictEqual(err.message, 'Generator Error');
        done();
      });
    });
  });
});