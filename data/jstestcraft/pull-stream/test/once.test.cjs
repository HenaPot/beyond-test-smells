// Import necessary modules
const assert = require('assert');
const once = require('/UT/dataset/pull-stream/sources/once.js');

// Tests for the `once` function
describe('once', function() {
  // Test that the function returns correct value the first time
  it('should return the value the first time it is called', function(done) {
    const testValue = 'test';
    const fn = once(testValue);

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.strictEqual(value, testValue);
      done();
    });
  });

  // Test that the function returns true the second time it is called
  it('should return true the second time it is called', function(done) {
    const testValue = 'test';
    const fn = once(testValue);

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.strictEqual(value, testValue);

      // Call the function again
      fn(null, (err, value) => {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  // Test that the function handles abort correctly
  it('should handle abort correctly', function(done) {
    const testValue = 'test';
    const abortReason = 'abort reason';
    const onAbort = (abort) => {
      assert.strictEqual(abort, abortReason);
      done();
    };
    
    const fn = once(testValue, onAbort);

    fn(abortReason, (err) => {
      assert.strictEqual(err, abortReason);
    });
  });

  // Test with null value
  it('should return true when initialized with null value', function(done) {
    const fn = once(null);

    fn(null, (err, value) => {
      assert.strictEqual(err, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  // Test with undefined value
  it('should return true when initialized with undefined value', function(done) {
    const fn = once(undefined);

    fn(null, (err, value) => {
      assert.strictEqual(err, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  // Test with empty string value
  it('should handle empty string value correctly', function(done) {
    const fn = once('');

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.strictEqual(value, '');

      // Call the function again
      fn(null, (err, value) => {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  // Test with number value
  it('should handle number value correctly', function(done) {
    const fn = once(0);

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.strictEqual(value, 0);

      // Call the function again
      fn(null, (err, value) => {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  // Test with object value
  it('should handle object value correctly', function(done) {
    const testObject = { key: 'value' };
    const fn = once(testObject);

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.deepStrictEqual(value, testObject);

      // Call the function again
      fn(null, (err, value) => {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  // Test with function value
  it('should handle function value correctly', function(done) {
    const testFunction = () => 'function';
    const fn = once(testFunction);

    fn(null, (err, value) => {
      assert.strictEqual(err, null);
      assert.strictEqual(value, testFunction);

      // Call the function again
      fn(null, (err, value) => {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  // Test abort without onAbort callback
  it('should handle abort without onAbort callback', function(done) {
    const fn = once('test');

    fn('abort', (err) => {
      assert.strictEqual(err, 'abort');
      done();
    });
  });
});