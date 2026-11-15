const assert = require('assert');
const path = require('path');
const DataReader = require('/UT/dataset/jszip/lib/reader/DataReader');
const StringReader = require('/UT/dataset/jszip/lib/reader/StringReader');

describe('StringReader', function() {
    describe('Constructor', function() {
        it('should create an instance of StringReader with valid data', function() {
            const data = 'test data';
            const reader = new StringReader(data);

            assert.strictEqual(reader instanceof StringReader, true);
            assert.strictEqual(reader.data, data);
        });

        it('should throw if data is not provided', function() {
            assert.throws(() => {
                new StringReader();
            }, TypeError);
        });

        it('should throw if data is not a string', function() {
            assert.throws(() => {
                new StringReader(123);
            }, TypeError);

            assert.throws(() => {
                new StringReader({});
            }, TypeError);

            assert.throws(() => {
                new StringReader([]);
            }, TypeError);
        });

        it('should work with empty string data', function() {
            const reader = new StringReader('');
            assert.strictEqual(reader.data, '');
        });

        it('should handle very large string data', function() {
            // Generating a large string
            const data = 'a'.repeat(10**6); // 1 million characters
            const reader = new StringReader(data);
            assert.strictEqual(reader.data.length, 10**6);
        });

        // Test for edge cases such as very small/large numbers, NaN, Infinity etc.
        it('should throw if data is NaN', function() {
            assert.throws(() => {
                new StringReader(NaN);
            }, TypeError);
        });

        it('should throw if data is Infinity', function() {
            assert.throws(() => {
                new StringReader(Infinity);
            }, TypeError);
        });

        it('should throw if data is -Infinity', function() {
            assert.throws(() => {
                new StringReader(-Infinity);
            }, TypeError);
        });

        it('should handle unicode strings', function() {
            const data = 'こんにちは';
            const reader = new StringReader(data);
            assert.strictEqual(reader.data, data);
        });

        it('should handle path traversal sequences in data safely', function() {
            const data = '../../../etc/passwd';
            const reader = new StringReader(data);
            assert.strictEqual(reader.data, data);
        });
    });

    // Additional tests for error handling and edge cases
    describe('Error Handling', function() {
        it('should correctly handle null data', function() {
            assert.throws(() => {
                new StringReader(null);
            }, TypeError);
        });

        it('should correctly handle undefined data', function() {
            assert.throws(() => {
                new StringReader(undefined);
            }, TypeError);
        });
    });
});