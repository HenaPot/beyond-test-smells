const assert = require('assert');
const path = require('path');
const { checkPath } = require('/UT/dataset/node-fs-extra/lib/mkdirs/utils.js');

describe('checkPath', function () {
  const originalPlatform = process.platform;
  
  afterEach(() => {
    Object.defineProperty(process, 'platform', {
      value: originalPlatform
    });
  });

  describe('Windows platform', function () {
    beforeEach(() => {
      Object.defineProperty(process, 'platform', {
        value: 'win32'
      });
    });

    it('should throw an error if path contains invalid Windows characters', function () {
      const invalidPath = 'C:\\invalid|path';

      assert.throws(() => {
        checkPath(invalidPath);
      }, (err) => {
        assert.strictEqual(err.code, 'EINVAL');
        assert.strictEqual(err.message, `Path contains invalid characters: ${invalidPath}`);
        return true;
      });
    });

    it('should not throw an error if path does not contain invalid Windows characters', function () {
      const validPath = 'C:\\valid\\path';
      
      assert.doesNotThrow(() => {
        checkPath(validPath);
      });
    });

    it('should handle an empty path without throwing an error', function () {
      const emptyPath = '';
      
      assert.doesNotThrow(() => {
        checkPath(emptyPath);
      });
    });

    it('should not throw when path contains only root', function () {
      const rootPath = 'C:\\';
      
      assert.doesNotThrow(() => {
        checkPath(rootPath);
      });
    });
  });

  describe('Non-Windows platform', function () {
    beforeEach(() => {
      Object.defineProperty(process, 'platform', {
        value: 'linux'
      });
    });

    it('should not throw an error regardless of path contents', function () {
      const anyPath = '/any/path/with<>invalid|chars';
      
      assert.doesNotThrow(() => {
        checkPath(anyPath);
      });
    });

    it('should handle null and undefined paths without throwing an error', function () {
      assert.doesNotThrow(() => {
        checkPath(null);
      });

      assert.doesNotThrow(() => {
        checkPath(undefined);
      });
    });

    it('should handle non-string inputs gracefully', function () {
      assert.doesNotThrow(() => {
        checkPath(123);
      });

      assert.doesNotThrow(() => {
        checkPath({});
      });
      
      assert.doesNotThrow(() => {
        checkPath([]);
      });
    });
  });
});