const assert = require('assert');
const path = require('path');

// Import the function from the specified file path
const convertToBoolean = require(path.resolve('/UT/dataset/github-readme-stats/src/common/utils.js'));

describe('convertToBoolean', () => {
  describe('Boolean Inputs', () => {
    it('should return true for true', () => {
      assert.strictEqual(convertToBoolean(true), true);
    });

    it('should return false for false', () => {
      assert.strictEqual(convertToBoolean(false), false);
    });
  });

  describe('String Inputs', () => {
    it('should return true for "true"', () => {
      assert.strictEqual(convertToBoolean('true'), true);
    });

    it('should return true for "TRUE" (case insensitive)', () => {
      assert.strictEqual(convertToBoolean('TRUE'), true);
    });

    it('should return false for "false"', () => {
      assert.strictEqual(convertToBoolean('false'), false);
    });

    it('should return false for "FALSE" (case insensitive)', () => {
      assert.strictEqual(convertToBoolean('FALSE'), false);
    });

    it('should return undefined for non-boolean strings', () => {
      assert.strictEqual(convertToBoolean('randomString'), undefined);
    });
  });

  describe('Non-String, Non-Boolean Inputs', () => {
    it('should return undefined for null', () => {
      assert.strictEqual(convertToBoolean(null), undefined);
    });

    it('should return undefined for undefined', () => {
      assert.strictEqual(convertToBoolean(undefined), undefined);
    });

    it('should return undefined for numbers', () => {
      assert.strictEqual(convertToBoolean(0), undefined);
      assert.strictEqual(convertToBoolean(1), undefined);
      assert.strictEqual(convertToBoolean(123), undefined);
      assert.strictEqual(convertToBoolean(-1), undefined);
    });

    it('should return undefined for NaN', () => {
      assert.strictEqual(convertToBoolean(NaN), undefined);
    });

    it('should return undefined for objects', () => {
      assert.strictEqual(convertToBoolean({}), undefined);
      assert.strictEqual(convertToBoolean({ key: 'value' }), undefined);
    });

    it('should return undefined for arrays', () => {
      assert.strictEqual(convertToBoolean([]), undefined);
      assert.strictEqual(convertToBoolean(['true']), undefined);
    });

    it('should return undefined for functions', () => {
      assert.strictEqual(convertToBoolean(() => {}), undefined);
    });
  });

  describe('Edge Cases', () => {
    it('should return undefined for empty string', () => {
      assert.strictEqual(convertToBoolean(''), undefined);
    });

    it('should return undefined for strings with whitespace', () => {
      assert.strictEqual(convertToBoolean(' true '), undefined);
    });

    it('should return undefined for Infinity', () => {
      assert.strictEqual(convertToBoolean(Infinity), undefined);
      assert.strictEqual(convertToBoolean(-Infinity), undefined);
    });
  });
});