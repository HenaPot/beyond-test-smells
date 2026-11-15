// Import the assert module for assertions
const assert = require('assert');

// Import the module to be tested
const ZipObject = require('/UT/dataset/jszip/lib/zipObject.js');

describe('ZipObject', function() {
    // Helper function to create a default options object
    function createDefaultOptions(overrides = {}) {
        return {
            dir: false,
            date: new Date(),
            comment: '',
            unixPermissions: null,
            dosPermissions: null,
            binary: false,
            compression: 'STORE',
            compressionOptions: null,
            ...overrides
        };
    }

    it('should initialize with default options', function() {
        const name = 'test.txt';
        const data = 'Hello, World!';
        const options = createDefaultOptions();

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.name, name);
        assert.strictEqual(zipObject._data, data);
        assert.strictEqual(zipObject.dir, false);
        assert.strictEqual(zipObject.date, options.date);
        assert.strictEqual(zipObject.comment, '');
        assert.strictEqual(zipObject.unixPermissions, null);
        assert.strictEqual(zipObject.dosPermissions, null);
        assert.strictEqual(zipObject._dataBinary, false);
        assert.deepStrictEqual(zipObject.options, {
            compression: 'STORE',
            compressionOptions: null
        });
    });

    it('should correctly set options when provided', function() {
        const name = 'test.txt';
        const data = 'Hello, World!';
        const options = createDefaultOptions({
            dir: true,
            date: new Date('2023-01-01'),
            comment: 'Test comment',
            unixPermissions: 0o755,
            dosPermissions: 0x20,
            binary: true,
            compression: 'DEFLATE',
            compressionOptions: { level: 9 }
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.dir, true);
        assert.strictEqual(zipObject.date.toISOString(), options.date.toISOString());
        assert.strictEqual(zipObject.comment, 'Test comment');
        assert.strictEqual(zipObject.unixPermissions, 0o755);
        assert.strictEqual(zipObject.dosPermissions, 0x20);
        assert.strictEqual(zipObject._dataBinary, true);
        assert.deepStrictEqual(zipObject.options, {
            compression: 'DEFLATE',
            compressionOptions: { level: 9 }
        });
    });

    it('should handle null and undefined options gracefully', function() {
        const name = 'test.txt';
        const data = 'Hello, World!';
        const options = createDefaultOptions({
            dir: null,
            date: undefined,
            comment: null,
            unixPermissions: undefined,
            dosPermissions: null,
            binary: undefined,
            compression: null,
            compressionOptions: undefined
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.dir, null);
        assert.strictEqual(zipObject.date, undefined);
        assert.strictEqual(zipObject.comment, null);
        assert.strictEqual(zipObject.unixPermissions, undefined);
        assert.strictEqual(zipObject.dosPermissions, null);
        assert.strictEqual(zipObject._dataBinary, undefined);
        assert.deepStrictEqual(zipObject.options, {
            compression: null,
            compressionOptions: undefined
        });
    });

    it('should throw error when required options are missing', function() {
        const name = 'test.txt';
        const data = 'Hello, World!';

        assert.throws(() => {
            new ZipObject(name, data, {}); // Empty options
        }, TypeError);
    });

    it('should handle large data inputs without errors', function() {
        const name = 'large.txt';
        const data = 'A'.repeat(1e6); // 1 MB of 'A'
        const options = createDefaultOptions();

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.name, name);
        assert.strictEqual(zipObject._data, data);
    });

    it('should correctly handle boundary date values', function() {
        const name = 'boundary.txt';
        const data = 'Boundary Test';
        const options = createDefaultOptions({
            date: new Date(0) // Epoch start
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.date.getTime(), 0);
    });

    it('should handle non-string data types gracefully', function() {
        const name = 'number.txt';
        const data = 12345; // Number instead of string
        const options = createDefaultOptions();

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject._data, data);
    });

    it('should correctly initialize with empty strings and objects', function() {
        const name = '';
        const data = '';
        const options = createDefaultOptions({
            comment: '',
            compressionOptions: {}
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.name, '');
        assert.strictEqual(zipObject._data, '');
        assert.strictEqual(zipObject.comment, '');
        assert.deepStrictEqual(zipObject.options.compressionOptions, {});
    });

    it('should throw error for invalid compression options', function() {
        const name = 'invalid.txt';
        const data = 'Invalid Compression';
        const options = createDefaultOptions({
            compression: 'INVALID',
            compressionOptions: 'InvalidOptions'
        });

        assert.throws(() => {
            new ZipObject(name, data, options);
        }, Error);
    });

    it('should not fail with Infinity and NaN values in options', function() {
        const name = 'infinity.txt';
        const data = 'Infinity Test';
        const options = createDefaultOptions({
            unixPermissions: Infinity,
            dosPermissions: NaN
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.unixPermissions, Infinity);
        assert.ok(isNaN(zipObject.dosPermissions));
    });

    it('should handle very large and very small numbers', function() {
        const name = 'extremes.txt';
        const data = 'Extreme Values';
        const options = createDefaultOptions({
            unixPermissions: Number.MAX_SAFE_INTEGER,
            dosPermissions: Number.MIN_SAFE_INTEGER
        });

        const zipObject = new ZipObject(name, data, options);

        assert.strictEqual(zipObject.unixPermissions, Number.MAX_SAFE_INTEGER);
        assert.strictEqual(zipObject.dosPermissions, Number.MIN_SAFE_INTEGER);
    });
});