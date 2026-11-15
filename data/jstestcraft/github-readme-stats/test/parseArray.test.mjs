const assert = require('assert');
const splitString = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('splitString Function', function() {
  
  it('should return an empty array for null input', function() {
    const result = splitString(null);
    assert.deepStrictEqual(result, []);
  });

  it('should return an empty array for undefined input', function() {
    const result = splitString(undefined);
    assert.deepStrictEqual(result, []);
  });

  it('should return an empty array for empty string', function() {
    const result = splitString('');
    assert.deepStrictEqual(result, []);
  });

  it('should return an array with a single element for a non-comma string', function() {
    const result = splitString('hello');
    assert.deepStrictEqual(result, ['hello']);
  });

  it('should return an array of strings split by comma', function() {
    const result = splitString('one,two,three');
    assert.deepStrictEqual(result, ['one', 'two', 'three']);
  });

  it('should handle leading and trailing commas', function() {
    const result = splitString(',one,two,three,');
    assert.deepStrictEqual(result, ['', 'one', 'two', 'three', '']);
  });

  it('should handle consecutive commas', function() {
    const result = splitString('one,,two,,,three');
    assert.deepStrictEqual(result, ['one', '', 'two', '', '', 'three']);
  });

  it('should return an array with empty strings for a string with only commas', function() {
    const result = splitString(',');
    assert.deepStrictEqual(result, ['', '']);
  });

  it('should return an array with empty strings for multiple consecutive commas', function() {
    const result = splitString(',,');
    assert.deepStrictEqual(result, ['', '', '']);
  });

  it('should throw a TypeError for non-string input', function() {
    assert.throws(() => splitString(123), TypeError);
    assert.throws(() => splitString({}), TypeError);
    assert.throws(() => splitString([]), TypeError);
    assert.throws(() => splitString(() => {}), TypeError);
  });

  it('should handle very large strings without error', function() {
    const veryLargeString = new Array(10000).fill('a').join(',');
    const expected = new Array(10000).fill('a');
    const result = splitString(veryLargeString);
    assert.deepStrictEqual(result, expected);
  });

  it('should handle strings with special characters', function() {
    const result = splitString('one,two,three,💥,🚀');
    assert.deepStrictEqual(result, ['one', 'two', 'three', '💥', '🚀']);
  });

  it('should correctly process strings with numeric values as elements', function() {
    const result = splitString('1,2,3,4');
    assert.deepStrictEqual(result, ['1', '2', '3', '4']);
  });
});