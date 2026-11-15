const assert = require('assert');
const path = require('path');
const { stringifyValueForError } = require(path.resolve('/UT/dataset/eslint/messages/shared.js'));

describe('stringifyValueForError', function () {
  it('should stringify an object with indentation', function () {
    const obj = { key: "value" };
    const result = stringifyValueForError(obj, 2);
    const expected = '{\n  "key": "value"\n}';
    assert.strictEqual(result, expected);
  });

  it('should return "undefined" when value is undefined', function () {
    const result = stringifyValueForError(undefined, 2);
    assert.strictEqual(result, 'undefined');
  });

  it('should return "null" when value is null', function () {
    const result = stringifyValueForError(null, 2);
    assert.strictEqual(result, 'null');
  });

  it('should return "NaN" when value is NaN', function () {
    const result = stringifyValueForError(NaN, 2);
    assert.strictEqual(result, 'NaN');
  });

  it('should stringify a number with indentation', function () {
    const num = 123;
    const result = stringifyValueForError(num, 2);
    assert.strictEqual(result, '123');
  });

  it('should stringify a string without changing it', function () {
    const str = "test";
    const result = stringifyValueForError(str, 2);
    assert.strictEqual(result, '"test"');
  });

  it('should handle an empty object', function () {
    const obj = {};
    const result = stringifyValueForError(obj, 2);
    assert.strictEqual(result, '{}');
  });

  it('should handle an empty array', function () {
    const arr = [];
    const result = stringifyValueForError(arr, 2);
    assert.strictEqual(result, '[]');
  });

  it('should handle a deeply nested object with indentation', function () {
    const obj = { a: { b: { c: "d" } } };
    const result = stringifyValueForError(obj, 2);
    const expected = '{\n  "a": {\n    "b": {\n      "c": "d"\n    }\n  }\n}';
    assert.strictEqual(result, expected);
  });

  it('should handle a large indentation value correctly', function () {
    const obj = { key: "value" };
    const result = stringifyValueForError(obj, 10);
    const expected = '{\n          "key": "value"\n}';
    assert.strictEqual(result, expected);
  });

  it('should handle zero indentation', function () {
    const obj = { key: "value" };
    const result = stringifyValueForError(obj, 0);
    const expected = '{\n"key": "value"\n}';
    assert.strictEqual(result, expected);
  });

  it('should handle negative indentation and treat as zero', function () {
    const obj = { key: "value" };
    const result = stringifyValueForError(obj, -2);
    const expected = '{\n"key": "value"\n}';
    assert.strictEqual(result, expected);
  });

  it('should handle very large numbers', function () {
    const num = 1e+308;
    const result = stringifyValueForError(num, 2);
    assert.strictEqual(result, '1e+308');
  });

  it('should handle Infinity', function () {
    const result = stringifyValueForError(Infinity, 2);
    assert.strictEqual(result, 'null');
  });

  it('should handle -Infinity', function () {
    const result = stringifyValueForError(-Infinity, 2);
    assert.strictEqual(result, 'null');
  });

  it('should handle boolean true', function () {
    const result = stringifyValueForError(true, 2);
    assert.strictEqual(result, 'true');
  });

  it('should handle boolean false', function () {
    const result = stringifyValueForError(false, 2);
    assert.strictEqual(result, 'false');
  });

  it('should handle an object with circular reference', function () {
    const obj = {};
    obj.self = obj;
    assert.throws(
      () => { stringifyValueForError(obj, 2); },
      /Converting circular structure to JSON/
    );
  });

  it('should handle string containing newlines correctly', function () {
    const str = "line1\nline2";
    const result = stringifyValueForError(str, 2);
    assert.strictEqual(result, '"line1\\nline2"');
  });

  it('should handle string with path traversal sequences', function () {
    const str = "../../../etc/passwd";
    const result = stringifyValueForError(str, 2);
    assert.strictEqual(result, '"../../../etc/passwd"');
  });
});