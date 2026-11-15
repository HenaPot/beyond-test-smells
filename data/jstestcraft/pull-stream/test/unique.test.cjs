const assert = require('assert');
const path = require('path');
const { filter } = require('pull-stream');
const unique = require('/UT/dataset/pull-stream/throughs/unique.js');

describe('unique', function () {
  it('should filter out duplicate values based on a field', function () {
    const data = [{ id: 1 }, { id: 2 }, { id: 1 }];
    const field = 'id';
    const result = [];
    
    filter(unique(field))(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [{ id: 1 }, { id: 2 }]);
  });

  it('should include duplicates when invert is true', function () {
    const data = [{ id: 1 }, { id: 2 }, { id: 1 }];
    const field = 'id';
    const result = [];
    
    filter(unique(field, true))(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [{ id: 1 }]);
  });

  it('should work without a field by defaulting to identity', function () {
    const data = [1, 2, 1, 3];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should handle empty array input', function () {
    const data = [];
    const result = [];
    
    filter(unique('id'))(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, []);
  });

  it('should handle null and undefined values', function () {
    const data = [null, undefined, null, 2, undefined];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [null, undefined, 2]);
  });

  it('should throw if non-function field accessor causes error', function () {
    assert.throws(() => {
      unique(null, true);
    }, Error);
  });

  it('should handle NaN values', function () {
    const data = [NaN, 1, NaN, 2];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [NaN, 1, 2]);
  });

  it('should handle large numbers', function () {
    const data = [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 0];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [Number.MAX_SAFE_INTEGER, 0]);
  });

  it('should handle negative numbers', function () {
    const data = [-1, -2, -1, 2];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [-1, -2, 2]);
  });

  it('should handle mixed types', function () {
    const data = [1, '1', 2, '2', 1, '1'];
    const result = [];
    
    filter(unique())(data, (err, value) => {
      if (err) throw err;
      if (value) result.push(value);
    });

    assert.deepStrictEqual(result, [1, '1', 2, '2']);
  });

  it('should not cause stack overflow with circular objects', function () {
    const obj = {};
    obj.self = obj;
    const data = [obj, obj];
    const result = [];
    
    assert.doesNotThrow(() => {
      filter(unique())(data, (err, value) => {
        if (err) throw err;
        if (value) result.push(value);
      });
    });

    // Only one object should be in the result as they are the same reference
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0], obj);
  });
});