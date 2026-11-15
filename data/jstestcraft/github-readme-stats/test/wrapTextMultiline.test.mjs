// File: /UT/dataset/github-readme-stats/test/utils.test.js

const assert = require('assert');
const wrapText = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('wrapText Function', function () {
  it('should return lines of wrapped text with default width and maxLines', function () {
    const input = 'This is a test string that will be wrapped into lines.';
    const expected = [
      'This is a test string that will be wrapped into...',
    ];
    const result = wrapText(input);
    assert.deepStrictEqual(result, expected);
  });

  it('should wrap Chinese text based on full-width comma', function () {
    const input = '这是一个测试字符串，将被分成多行，行的长度有限。';
    const expected = [
      '这是一个测试字符串',
      '将被分成多行',
      '行的长度有限。',
    ];
    const result = wrapText(input);
    assert.deepStrictEqual(result, expected);
  });

  it('should respect provided width and maxLines', function () {
    const input = 'Short text that fits within specified width.';
    const expected = ['Short text that fits...'];
    const result = wrapText(input, 20, 1);
    assert.deepStrictEqual(result, expected);
  });

  it('should handle empty text input', function () {
    const input = '';
    const expected = [];
    const result = wrapText(input);
    assert.deepStrictEqual(result, expected);
  });

  it('should handle null input gracefully', function () {
    const result = wrapText(null);
    assert.deepStrictEqual(result, []);
  });

  it('should handle undefined input gracefully', function () {
    const result = wrapText(undefined);
    assert.deepStrictEqual(result, []);
  });

  it('should not add ellipsis if text fits within maxLines', function () {
    const input = 'Line one. Line two. Line three.';
    const expected = [
      'Line one.',
      'Line two.',
      'Line three.',
    ];
    const result = wrapText(input, 20, 3);
    assert.deepStrictEqual(result, expected);
  });

  it('should handle input with only new line characters', function () {
    const input = '\n\n\n';
    const expected = [];
    const result = wrapText(input);
    assert.deepStrictEqual(result, expected);
  });

  it('should correctly handle special characters', function () {
    const input = 'Special characters like % & * should be handled.';
    const expected = [
      'Special characters like % & * should be handled.',
    ];
    const result = wrapText(input, 60, 2);
    assert.deepStrictEqual(result, expected);
  });

  it('should handle non-string input gracefully', function () {
    const input = 12345;
    const result = wrapText(input);
    assert.deepStrictEqual(result, []);
  });

  it('should truncate correctly with a negative maxLines', function () {
    const input = 'This is a test string.';
    const result = wrapText(input, 10, -1);
    assert.deepStrictEqual(result, []);
  });

  it('should handle NaN width and maxLines gracefully', function () {
    const input = 'This is a test string.';
    const result = wrapText(input, NaN, NaN);
    assert.deepStrictEqual(result, []);
  });

  it('should handle very large width and maxLines gracefully', function () {
    const input = 'This is a test string.';
    const result = wrapText(input, Infinity, Infinity);
    assert.deepStrictEqual(result, ['This is a test string.']);
  });

  it('should handle negative width gracefully', function () {
    const input = 'This is a test string.';
    const result = wrapText(input, -10, 3);
    assert.deepStrictEqual(result, []);
  });
});