const path = require('path');
const assert = require('assert');
const utils = require('/UT/dataset/node-jsonfile/utils.js');

describe('stripBom', function() {
  describe('when content is a Buffer', function() {
    it('should strip BOM from Buffer content and return utf8 string', function() {
      const bomBuffer = Buffer.from('\uFEFFhello');
      const result = utils.stripBom(bomBuffer);
      assert.strictEqual(typeof result, 'string');
      assert.strictEqual(result, 'hello');
    });

    it('should handle Buffer without BOM', function() {
      const normalBuffer = Buffer.from('hello');
      const result = utils.stripBom(normalBuffer);
      assert.strictEqual(typeof result, 'string');
      assert.strictEqual(result, 'hello');
    });

    it('should handle empty Buffer', function() {
      const emptyBuffer = Buffer.from('');
      const result = utils.stripBom(emptyBuffer);
      assert.strictEqual(typeof result, 'string');
      assert.strictEqual(result, '');
    });
  });

  describe('when content is a string', function() {
    it('should strip BOM from string content', function() {
      const bomString = '\uFEFFhello';
      const result = utils.stripBom(bomString);
      assert.strictEqual(result, 'hello');
    });

    it('should handle string without BOM', function() {
      const normalString = 'hello';
      const result = utils.stripBom(normalString);
      assert.strictEqual(result, 'hello');
    });

    it('should handle empty string', function() {
      const emptyString = '';
      const result = utils.stripBom(emptyString);
      assert.strictEqual(result, '');
    });

    it('should handle string with only BOM', function() {
      const onlyBomString = '\uFEFF';
      const result = utils.stripBom(onlyBomString);
      assert.strictEqual(result, '');
    });
  });

  describe('edge cases', function() {
    it('should handle null input', function() {
      assert.throws(() => utils.stripBom(null), TypeError);
    });

    it('should handle undefined input', function() {
      assert.throws(() => utils.stripBom(undefined), TypeError);
    });

    it('should handle non-string, non-Buffer input', function() {
      assert.throws(() => utils.stripBom(123), TypeError);
      assert.throws(() => utils.stripBom({}), TypeError);
      assert.throws(() => utils.stripBom([]), TypeError);
      assert.throws(() => utils.stripBom(true), TypeError);
    });

    it('should handle Buffer with non-utf8 encoding', function() {
      const latin1Buffer = Buffer.from('hello', 'latin1');
      const result = utils.stripBom(latin1Buffer);
      assert.strictEqual(typeof result, 'string');
      assert.strictEqual(result, 'hello');
    });

    it('should handle multi-byte utf8 characters', function() {
      const utf8String = '\uFEFFこんにちは';
      const result = utils.stripBom(utf8String);
      assert.strictEqual(result, 'こんにちは');
    });
  });
});