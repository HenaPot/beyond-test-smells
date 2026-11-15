// Import necessary modules
const assert = require('assert');
const path = require('path');
const DataReader = require('/UT/dataset/jszip/lib/reader/DataReader.js');

// Mocha Test Suite for DataReader
describe('DataReader', function() {

    // Test initialization of DataReader with valid data
    it('should initialize correctly with a valid data array', function() {
        const data = [1, 2, 3];
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, 3);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization of DataReader with an empty array
    it('should initialize correctly with an empty data array', function() {
        const data = [];
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, 0);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization of DataReader with string data
    it('should initialize correctly with a string data', function() {
        const data = 'test';
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, 4);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization of DataReader with unexpected data types
    it('should handle unexpected data types gracefully', function() {
        const data = null;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization of DataReader with a number
    it('should initialize correctly with a number as data', function() {
        const data = 123;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization of DataReader with an object
    it('should initialize correctly with an object as data', function() {
        const data = { key: 'value' };
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Edge case: Test maximum possible value for length
    it('should handle large data array gracefully', function() {
        const data = new Array(1000000).fill(0);
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, 1000000);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization with undefined
    it('should handle undefined as data', function() {
        let data;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization with NaN
    it('should handle NaN as data', function() {
        const data = NaN;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization with Infinity
    it('should handle Infinity as data', function() {
        const data = Infinity;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });

    // Test initialization with -Infinity
    it('should handle -Infinity as data', function() {
        const data = -Infinity;
        const reader = new DataReader(data);

        assert.strictEqual(reader.data, data);
        assert.strictEqual(reader.length, undefined);
        assert.strictEqual(reader.index, 0);
        assert.strictEqual(reader.zero, 0);
    });
});