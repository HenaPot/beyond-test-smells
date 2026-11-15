const assert = require('assert');
const { extend } = require('/UT/dataset/jszip/lib/utils.js');

describe('extend function', function() {

  it('should return an empty object when no arguments are provided', function() {
    const result = extend();
    assert.deepStrictEqual(result, {});
  });

  it('should return a copy of a single object when one argument is provided', function() {
    const obj = { a: 1, b: 2 };
    const result = extend(obj);
    assert.deepStrictEqual(result, obj);
  });

  it('should merge multiple objects without overriding existing properties', function() {
    const obj1 = { a: 1, b: 2 };
    const obj2 = { b: 3, c: 4 };
    const result = extend(obj1, obj2);
    assert.deepStrictEqual(result, { a: 1, b: 2, c: 4 });
  });

  it('should not copy prototype properties', function() {
    const proto = { inherited: 'should not copy' };
    const obj = Object.create(proto);
    obj.ownProperty = 'should copy';

    const result = extend(obj);
    assert.deepStrictEqual(result, { ownProperty: 'should copy' });
  });

  it('should handle null and undefined as arguments gracefully', function() {
    const result = extend(null, undefined, { a: 1 });
    assert.deepStrictEqual(result, { a: 1 });
  });

  it('should handle mixed types and non-object arguments', function() {
    const result = extend(42, 'string', null, undefined, { a: 1 }, [1, 2, 3]);
    assert.deepStrictEqual(result, { a: 1 });
  });

  it('should handle edge cases with empty objects', function() {
    const result = extend({}, { a: 1 }, {});
    assert.deepStrictEqual(result, { a: 1 });
  });

  it('should not override properties with undefined', function() {
    const result = extend({ a: 1 }, { a: undefined });
    assert.deepStrictEqual(result, { a: 1 });
  });

  it('should not modify the input objects', function() {
    const obj1 = { a: 1 };
    const obj2 = { b: 2 };
    const result = extend(obj1, obj2);
    assert.deepStrictEqual(obj1, { a: 1 });
    assert.deepStrictEqual(obj2, { b: 2 });
  });

  it('should handle large number of object arguments efficiently', function() {
    const objs = Array.from({ length: 1000 }, (_, i) => ({ ['key' + i]: i }));
    const combined = extend(...objs);
    assert.strictEqual(Object.keys(combined).length, 1000);
    objs.forEach((obj, i) => {
      const key = 'key' + i;
      assert.strictEqual(combined[key], i);
    });
  });
});