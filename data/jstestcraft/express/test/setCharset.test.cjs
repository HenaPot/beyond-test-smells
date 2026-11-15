const assert = require('assert');
const contentType = require('content-type');
const { setCharset } = require('/UT/dataset/express/lib/utils.js');

describe('setCharset', function() {
  it('should return the original type if type is null', function() {
    const result = setCharset(null, 'utf-8');
    assert.strictEqual(result, null);
  });

  it('should return the original type if charset is null', function() {
    const result = setCharset('text/html', null);
    assert.strictEqual(result, 'text/html');
  });

  it('should return the original type if type is undefined', function() {
    const result = setCharset(undefined, 'utf-8');
    assert.strictEqual(result, undefined);
  });

  it('should return the original type if charset is undefined', function() {
    const result = setCharset('text/html', undefined);
    assert.strictEqual(result, 'text/html');
  });

  it('should return the original type if type is an empty string', function() {
    const result = setCharset('', 'utf-8');
    assert.strictEqual(result, '');
  });

  it('should return the original type if charset is an empty string', function() {
    const result = setCharset('text/html', '');
    assert.strictEqual(result, 'text/html');
  });

  it('should set the charset correctly for a valid type and charset', function() {
    const result = setCharset('text/html', 'utf-8');
    assert.strictEqual(result, 'text/html; charset=utf-8');
  });

  it('should handle type with existing charset', function() {
    const result = setCharset('text/html; charset=iso-8859-1', 'utf-8');
    assert.strictEqual(result, 'text/html; charset=utf-8');
  });

  it('should throw a TypeError if type is not a valid media type', function() {
    assert.throws(() => setCharset('invalid/type', 'utf-8'), TypeError);
  });

  it('should throw an error if type parsing fails', function() {
    assert.throws(() => setCharset('text/html; charset=invalid-param', 'utf-8'), Error);
  });
});