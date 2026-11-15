const assert = require('assert');
const { toArray } = require('/UT/dataset/mindjs/packages/common/src/utils/array.utils.js');

describe('toArray', function() {

  it('should return the same array if input is an array', function() {
    const input = [1, 2, 3];
    const result = toArray(input);
    assert.strictEqual(result, input);
  });

  it('should wrap a non-array value in an array', function() {
    const input = 42;
    const result = toArray(input);
    assert.deepStrictEqual(result, [42]);
  });

  it('should wrap null in an array', function() {
    const input = null;
    const result = toArray(input);
    assert.deepStrictEqual(result, [null]);
  });

  it('should wrap undefined in an array', function() {
    const input = undefined;
    const result = toArray(input);
    assert.deepStrictEqual(result, [undefined]);
  });

  it('should wrap a string in an array', function() {
    const input = 'hello';
    const result = toArray(input);
    assert.deepStrictEqual(result, ['hello']);
  });

  it('should wrap an object in an array', function() {
    const input = { key: 'value' };
    const result = toArray(input);
    assert.deepStrictEqual(result, [{ key: 'value' }]);
  });

  it('should wrap a boolean in an array', function() {
    const input = true;
    const result = toArray(input);
    assert.deepStrictEqual(result, [true]);
  });

  it('should wrap NaN in an array', function() {
    const input = NaN;
    const result = toArray(input);
    assert.deepStrictEqual(result, [NaN]);
  });

  it('should wrap Infinity in an array', function() {
    const input = Infinity;
    const result = toArray(input);
    assert.deepStrictEqual(result, [Infinity]);
  });

  it('should wrap an empty string in an array', function() {
    const input = '';
    const result = toArray(input);
    assert.deepStrictEqual(result, ['']);
  });

  it('should wrap an empty object in an array', function() {
    const input = {};
    const result = toArray(input);
    assert.deepStrictEqual(result, [{}]);
  });

  it('should wrap an empty array in an array of array', function() {
    const input = [];
    const result = toArray(input);
    assert.strictEqual(result, input); // input should remain the same as it's already an array
  });

  it('should not modify the input array when called', function() {
    const input = [1, 2, 3];
    const original = [...input];
    toArray(input);
    assert.deepStrictEqual(input, original);
  });

});