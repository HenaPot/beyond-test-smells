const assert = require('assert');
const values = require('/UT/dataset/pull-stream/sources/values.js');

describe('values function', () => {

  // Helper function to handle abort callbacks
  function abortCb(cb, abort, onAbort) {
    if (onAbort) onAbort(abort);
    cb(abort);
  }

  // Test when array is undefined
  describe('when array is undefined', () => {
    it('should immediately call callback with true', (done) => {
      const output = values(undefined);
      output(null, (end, data) => {
        assert.strictEqual(end, true);
        assert.strictEqual(data, undefined);
        done();
      });
    });

    it('should call onAbort function if abort is true', (done) => {
      let onAbortCalled = false;
      const onAbort = () => { onAbortCalled = true; };
      const output = values(undefined, onAbort);
      output(true, (end) => {
        assert.strictEqual(end, true);
        assert.strictEqual(onAbortCalled, true);
        done();
      });
    });
  });

  // Test when array is not an Array
  describe('when array is not an Array', () => {
    it('should convert object to array of its values', (done) => {
      const object = { a: 1, b: 2, c: 3 };
      const output = values(object);
      const expectedValues = [1, 2, 3];
      let index = 0;

      function next(end, data) {
        if (end === true) {
          assert.strictEqual(index, expectedValues.length);
          done();
        } else {
          assert.strictEqual(data, expectedValues[index]);
          index++;
          output(null, next);
        }
      }

      output(null, next);
    });
  });

  // Test when array is a valid array
  describe('when array is a valid array', () => {
    it('should iterate over all values', (done) => {
      const array = [10, 20, 30];
      const output = values(array);
      let index = 0;

      function next(end, data) {
        if (end === true) {
          assert.strictEqual(index, array.length);
          done();
        } else {
          assert.strictEqual(data, array[index]);
          index++;
          output(null, next);
        }
      }

      output(null, next);
    });
  });

  // Test abort scenario
  describe('abort scenarios', () => {
    it('should invoke onAbort when abort is called', (done) => {
      let onAbortCalled = false;
      const onAbort = () => { onAbortCalled = true; };
      const output = values([10, 20], onAbort);
      output(true, (end) => {
        assert.strictEqual(end, true);
        assert.strictEqual(onAbortCalled, true);
        done();
      });
    });
  });

  // Edge case tests
  describe('edge cases', () => {
    it('should handle empty array', (done) => {
      const output = values([]);
      output(null, (end, data) => {
        assert.strictEqual(end, true);
        assert.strictEqual(data, undefined);
        done();
      });
    });

    it('should handle null as an array input', () => {
      const output = values(null);
      assert(typeof output === 'function');
    });

    it('should handle NaN as an array input', () => {
      const output = values(NaN);
      assert(typeof output === 'function');
    });

    it('should handle Infinity as an array input', () => {
      const output = values(Infinity);
      assert(typeof output === 'function');
    });

    it('should handle -Infinity as an array input', () => {
      const output = values(-Infinity);
      assert(typeof output === 'function');
    });
  });

});