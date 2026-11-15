const assert = require('assert');
const path = require('path');

// Importing the Uint8ArrayReader function
const Uint8ArrayReader = require('/UT/dataset/jszip/lib/reader/Uint8ArrayReader');
// Mock for ArrayReader, assuming it's required and exists in the project
const ArrayReader = require('/UT/dataset/jszip/lib/reader/ArrayReader');

// Mock implementation of ArrayReader for testing purposes
class MockArrayReader {
    constructor(data) {
        this.data = data;
    }
}

describe('Uint8ArrayReader', function () {

    before(function () {
        // Replace ArrayReader with the mock
        global.ArrayReader = MockArrayReader;
    });

    after(function () {
        // Restore the original ArrayReader after tests
        delete global.ArrayReader;
    });

    it('should create an instance of ArrayReader', function () {
        const data = new Uint8Array([1, 2, 3]);
        const reader = new Uint8ArrayReader(data);
        
        assert.ok(reader instanceof MockArrayReader);
    });

    it('should initialize with the provided data', function () {
        const data = new Uint8Array([1, 2, 3]);
        const reader = new Uint8ArrayReader(data);
        
        assert.deepStrictEqual(reader.data, data);
    });

    it('should throw an error if data is not Uint8Array', function () {
        const invalidDataTypes = [
            null, undefined, NaN, '', {}, [], 0, -1, 1.5, 'string', new ArrayBuffer(10)
        ];
        
        invalidDataTypes.forEach(data => {
            assert.throws(() => {
                new Uint8ArrayReader(data);
            }, TypeError);
        });
    });

    it('should handle empty Uint8Array correctly', function () {
        const data = new Uint8Array([]);
        const reader = new Uint8ArrayReader(data);
        
        assert.deepStrictEqual(reader.data, data);
    });

    it('should handle large Uint8Array without performance issues', function () {
        this.timeout(1000); // Set a timeout limit to detect performance issues
        const data = new Uint8Array(1e6); // 1 million elements
        const reader = new Uint8ArrayReader(data);
        
        assert.deepStrictEqual(reader.data, data);
    });

    it('should throw an error if Uint8ArrayReader is called without new keyword', function () {
        const data = new Uint8Array([1, 2, 3]);
        
        assert.throws(() => {
            Uint8ArrayReader(data);
        }, TypeError);
    });

});