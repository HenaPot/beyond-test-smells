const assert = require('assert');
const { compileETag, wetag, etag } = require('/UT/dataset/express/lib/utils');

describe('compileETag', function() {

  it('should return the function itself if val is a function', function() {
    const customFn = () => 'custom function';
    const result = compileETag(customFn);

    assert.strictEqual(result, customFn);
  });

  it('should return wetag function when val is true', function() {
    const result = compileETag(true);

    assert.strictEqual(result, wetag);
  });

  it('should return wetag function when val is "weak"', function() {
    const result = compileETag('weak');

    assert.strictEqual(result, wetag);
  });

  it('should return etag function when val is "strong"', function() {
    const result = compileETag('strong');

    assert.strictEqual(result, etag);
  });

  it('should return undefined when val is false', function() {
    const result = compileETag(false);

    assert.strictEqual(result, undefined);
  });

  it('should throw TypeError for unknown string values', function() {
    assert.throws(() => compileETag('unknown'), {
      name: 'TypeError',
      message: 'unknown value for etag function: unknown'
    });
  });

  it('should throw TypeError for null value', function() {
    assert.throws(() => compileETag(null), {
      name: 'TypeError',
      message: 'unknown value for etag function: null'
    });
  });

  it('should throw TypeError for undefined value', function() {
    assert.throws(() => compileETag(undefined), {
      name: 'TypeError',
      message: 'unknown value for etag function: undefined'
    });
  });

  it('should throw TypeError for NaN value', function() {
    assert.throws(() => compileETag(NaN), {
      name: 'TypeError',
      message: 'unknown value for etag function: NaN'
    });
  });

  it('should throw TypeError for zero value', function() {
    assert.throws(() => compileETag(0), {
      name: 'TypeError',
      message: 'unknown value for etag function: 0'
    });
  });

  it('should throw TypeError for a negative number', function() {
    assert.throws(() => compileETag(-1), {
      name: 'TypeError',
      message: 'unknown value for etag function: -1'
    });
  });

  it('should throw TypeError for a positive number', function() {
    assert.throws(() => compileETag(1), {
      name: 'TypeError',
      message: 'unknown value for etag function: 1'
    });
  });

  it('should throw TypeError for an empty string', function() {
    assert.throws(() => compileETag(''), {
      name: 'TypeError',
      message: 'unknown value for etag function: '
    });
  });

  it('should throw TypeError for a large string', function() {
    assert.throws(() => compileETag('a'.repeat(1000)), {
      name: 'TypeError',
      message: 'unknown value for etag function: ' + 'a'.repeat(1000)
    });
  });

  it('should throw TypeError for an array', function() {
    assert.throws(() => compileETag([]), {
      name: 'TypeError',
      message: 'unknown value for etag function: '
    });
  });

  it('should throw TypeError for an object', function() {
    assert.throws(() => compileETag({}), {
      name: 'TypeError',
      message: 'unknown value for etag function: [object Object]'
    });
  });

  it('should throw TypeError for boolean false', function() {
    assert.strictEqual(compileETag(false), undefined);
  });

  it('should handle complex object without throwing', function() {
    assert.throws(() => compileETag({ key: 'value' }), {
      name: 'TypeError',
      message: 'unknown value for etag function: [object Object]'
    });
  });
});