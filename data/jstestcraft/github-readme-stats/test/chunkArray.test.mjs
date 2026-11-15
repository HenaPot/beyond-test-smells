const assert = require('assert');
const chunkArray = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('chunkArray', function() {
  it('should return an empty array when input array is empty', function() {
    const result = chunkArray([], 3);
    assert.deepStrictEqual(result, []);
  });

  it('should return single-element chunks when perChunk is 1', function() {
    const result = chunkArray([1, 2, 3, 4], 1);
    assert.deepStrictEqual(result, [[1], [2], [3], [4]]);
  });

  it('should return chunks of specified size', function() {
    const result = chunkArray([1, 2, 3, 4, 5, 6], 2);
    assert.deepStrictEqual(result, [[1, 2], [3, 4], [5, 6]]);
  });

  it('should handle non-full final chunk', function() {
    const result = chunkArray([1, 2, 3, 4, 5], 2);
    assert.deepStrictEqual(result, [[1, 2], [3, 4], [5]]);
  });

  it('should handle perChunk larger than array length', function() {
    const result = chunkArray([1, 2, 3], 10);
    assert.deepStrictEqual(result, [[1, 2, 3]]);
  });

  it('should handle perChunk being zero', function() {
    assert.throws(() => chunkArray([1, 2, 3], 0), /TypeError/);
  });

  it('should handle perChunk being negative', function() {
    assert.throws(() => chunkArray([1, 2, 3], -1), /TypeError/);
  });

  it('should handle perChunk being NaN', function() {
    assert.throws(() => chunkArray([1, 2, 3], NaN), /TypeError/);
  });

  it('should handle undefined array', function() {
    assert.throws(() => chunkArray(undefined, 3), /TypeError/);
  });

  it('should handle null array', function() {
    assert.throws(() => chunkArray(null, 3), /TypeError/);
  });

  it('should handle perChunk being Infinity', function() {
    const result = chunkArray([1, 2, 3], Infinity);
    assert.deepStrictEqual(result, [[1, 2, 3]]);
  });

  it('should handle array with mixed data types', function() {
    const result = chunkArray([1, 'two', null, 4], 2);
    assert.deepStrictEqual(result, [[1, 'two'], [null, 4]]);
  });

  it('should handle array with duplicate values', function() {
    const result = chunkArray([1, 1, 1, 1], 2);
    assert.deepStrictEqual(result, [[1, 1], [1, 1]]);
  });
});