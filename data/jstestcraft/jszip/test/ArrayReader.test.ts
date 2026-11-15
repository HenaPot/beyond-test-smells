const assert = require('assert');
const path = require('path');

// Assuming DataReader is a part of the module imported here
const { DataReader, ArrayReader } = require('/UT/dataset/jszip/lib/reader/ArrayReader');

// Mocking DataReader as it is not defined in the snippet
function DataReader(data) {
    this.data = data;
}

describe('ArrayReader', function() {
    it('should correctly instantiate and transform array data to uint8', function() {
        const data = [300, 256, 255, 128];
        const expected = [44, 0, 255, 128]; // 300 & 0xFF = 44, 256 & 0xFF = 0, ...

        const arrayReader = new ArrayReader(data);
        assert.ok(arrayReader instanceof DataReader, 'should be an instance of DataReader');
        assert.deepStrictEqual(data, expected, 'should transform data correctly to uint8');
    });

    it('should handle empty data array gracefully', function() {
        const data = [];
        const arrayReader = new ArrayReader(data);

        assert.ok(arrayReader instanceof DataReader, 'should be an instance of DataReader');
        assert.deepStrictEqual(data, [], 'empty array should remain empty');
    });

    it('should handle null data gracefully', function() {
        const data = null;
        assert.throws(() => {
            new ArrayReader(data);
        }, TypeError, 'should throw TypeError for null data');

    });

    it('should handle undefined data gracefully', function() {
        const data = undefined;
        assert.throws(() => {
            new ArrayReader(data);
        }, TypeError, 'should throw TypeError for undefined data');
    });

    it('should handle non-array data gracefully', function() {
        const data = 'string';
        assert.throws(() => {
            new ArrayReader(data);
        }, TypeError, 'should throw TypeError for string data');
    });

    it('should handle large numbers without overflow', function() {
        const data = [Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER];
        const expected = [255, 0]; // MAX_SAFE_INTEGER & 0xFF = 255, MIN_SAFE_INTEGER & 0xFF = 0

        const arrayReader = new ArrayReader(data);
        assert.deepStrictEqual(data, expected, 'should handle large numbers correctly');
    });

    it('should handle negative numbers correctly', function() {
        const data = [-1, -256, -300];
        const expected = [255, 0, 212]; // -1 & 0xFF = 255, ...

        const arrayReader = new ArrayReader(data);
        assert.deepStrictEqual(data, expected, 'should handle negative numbers correctly');
    });
});