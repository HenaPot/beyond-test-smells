// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function from the specified file
const { is } = require('/UT/dataset/express/lib/request.js');

describe('is', function() {

  it('should handle array input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, ['application/json', 'text/html']);
      return true;
    }

    const result = is.call({ typeis }, ['application/json', 'text/html']);
    assert.strictEqual(result, true);
  });

  it('should handle multiple arguments as input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, ['application/json', 'text/html']);
      return true;
    }

    const result = is.call({ typeis }, 'application/json', 'text/html');
    assert.strictEqual(result, true);
  });

  it('should handle empty array input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, []);
      return false;
    }

    const result = is.call({ typeis }, []);
    assert.strictEqual(result, false);
  });

  it('should handle empty arguments', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, []);
      return false;
    }

    const result = is.call({ typeis });
    assert.strictEqual(result, false);
  });

  it('should handle null input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, [null]);
      return false;
    }

    const result = is.call({ typeis }, null);
    assert.strictEqual(result, false);
  });

  it('should handle undefined input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, [undefined]);
      return false;
    }

    const result = is.call({ typeis }, undefined);
    assert.strictEqual(result, false);
  });

  it('should handle NaN input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, [NaN]);
      return false;
    }

    const result = is.call({ typeis }, NaN);
    assert.strictEqual(result, false);
  });

  it('should handle mixed type inputs', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, [1, 'text', null, undefined]);
      return false;
    }

    const result = is.call({ typeis }, 1, 'text', null, undefined);
    assert.strictEqual(result, false);
  });

  it('should handle very large number of arguments', function() {
    const largeArray = Array(10000).fill('application/json');
    function typeis(context, arr) {
      assert.strictEqual(arr.length, 10000);
      return true;
    }

    const result = is.call({ typeis }, ...largeArray);
    assert.strictEqual(result, true);
  });

  it('should handle function as input', function() {
    function typeis(context, arr) {
      assert.strictEqual(typeof arr[0], 'function');
      return false;
    }

    const func = () => {};
    const result = is.call({ typeis }, func);
    assert.strictEqual(result, false);
  });

  it('should handle object as input', function() {
    function typeis(context, arr) {
      assert.deepStrictEqual(arr, [{ key: 'value' }]);
      return false;
    }

    const result = is.call({ typeis }, { key: 'value' });
    assert.strictEqual(result, false);
  });
});