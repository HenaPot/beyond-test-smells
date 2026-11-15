const path = require('path');
const assert = require('assert');
const fs = require('fs');
const proxyquire = require('proxyquire');
const sinon = require('sinon');
let chai;
        let expect;

        before(async () => {
            chai = await import('chai');
            expect = chai.expect;
        });

describe('_readFile', function() {
  const TEST_FILE_PATH = path.join('/UT/dataset/node-jsonfile', 'test.json');
  const TEST_INVALID_JSON_PATH = path.join('/UT/dataset/node-jsonfile', 'invalid.json');
  const TEST_NONEXISTENT_PATH = path.join('/UT/dataset/node-jsonfile', 'nonexistent.json');

  let originalFs;
  let mockFs;
  let _readFile;

  beforeEach(function() {
    originalFs = { ...fs };
    mockFs = {
      readFile: sinon.stub().callsFake((file, options, callback) => {
        if (file === TEST_FILE_PATH) {
          callback(null, '{"key": "value"}');
        } else if (file === TEST_INVALID_JSON_PATH) {
          callback(null, 'invalid json');
        } else if (file === TEST_NONEXISTENT_PATH) {
          callback(new Error('File not found'));
        }
      })
    };

    // Use proxyquire to inject our mock fs
    _readFile = proxyquire('./index.js', {
      fs: mockFs,
      './universalify': {
        fromCallback: (fn) => (...args) => new Promise((resolve, reject) => {
          fn(...args, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        })
      }
    })._readFile;
  });

  afterEach(function() {
    // Restore original fs
    Object.assign(fs, originalFs);
  });

  describe('successful scenarios', function() {
    it('should parse valid JSON file with default options', async function() {
      const result = await _readFile(TEST_FILE_PATH);
      expect(result).to.deep.equal({ key: 'value' });
    });

    it('should handle string options as encoding', async function() {
      const result = await _readFile(TEST_FILE_PATH, 'utf8');
      expect(result).to.deep.equal({ key: 'value' });
      expect(mockFs.readFile.calledWith(TEST_FILE_PATH, { encoding: 'utf8' })).to.be.true;
    });

    it('should accept custom fs implementation', async function() {
      const customFs = {
        readFile: sinon.stub().callsFake((file, opts, cb) => cb(null, '{"custom": "fs"}'))
      };
      const result = await _readFile(TEST_FILE_PATH, { fs: customFs });
      expect(result).to.deep.equal({ custom: 'fs' });
      expect(customFs.readFile.calledOnce).to.be true;
    });

    it('should use provided reviver function', async function() {
      const reviver = (key, value) => key === 'key' ? value.toUpperCase() : value;
      const result = await _readFile(TEST_FILE_PATH, { reviver });
      expect(result).to.deep.equal({ key: 'VALUE' });
    });
  });

  describe('error handling', function() {
    it('should throw when file does not exist and throws=true', async function() {
      try {
        await _readFile(TEST_NONEXISTENT_PATH);
        assert.fail('Should have thrown');
      } catch (err) {
        expect(err.message).to.match(/File not found/);
      }
    });

    it('should return null when file does not exist and throws=false', async function() {
      const result = await _readFile(TEST_NONEXISTENT_PATH, { throws: false });
      expect(result).to.be.null;
    });

    it('should throw with modified message for invalid JSON when throws=true', async function() {
      try {
        await _readFile(TEST_INVALID_JSON_PATH);
        assert.fail('Should have thrown');
      } catch (err) {
        expect(err.message).to.include(TEST_INVALID_JSON_PATH);
      }
    });

    it('should return null for invalid JSON when throws=false', async function() {
      const result = await _readFile(TEST_INVALID_JSON_PATH, { throws: false });
      expect(result).to.be.null;
    });
  });

  describe('edge cases', function() {
    it('should handle empty options object', async function() {
      const result = await _readFile(TEST_FILE_PATH, {});
      expect(result).to.deep.equal({ key: 'value' });
    });

    it('should handle null options', async function() {
      const result = await _readFile(TEST_FILE_PATH, null);
      expect(result).to.deep.equal({ key: 'value' });
    });

    it('should handle undefined options', async function() {
      const result = await _readFile(TEST_FILE_PATH, undefined);
      expect(result).to.deep.equal({ key: 'value' });
    });

    it('should handle options with only reviver', async function() {
      const reviver = () => {};
      const result = await _readFile(TEST_FILE_PATH, { reviver });
      expect(result).to.deep.equal({ key: 'value' });
    });
  });
});