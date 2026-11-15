// Import dependencies
const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Import the module to test using absolute path
const NodeBufferReader = require('/UT/dataset/jszip/lib/reader/NodeBufferReader.js');

// Mock for Uint8ArrayReader to check if it's called correctly
function MockUint8ArrayReader(data) {
    this.calledWithData = data;
}

// Override the prototype function to avoid actual inheritance issues
NodeBufferReader.prototype = Object.create(MockUint8ArrayReader.prototype);

describe('NodeBufferReader', function() {
    
    it('should correctly call Uint8ArrayReader with the provided data', function() {
        // Arrange
        const inputData = Buffer.from([0x01, 0x02, 0x03]);

        // Act
        const nodeBufferReader = new NodeBufferReader(inputData);

        // Assert
        assert.strictEqual(nodeBufferReader.calledWithData, inputData, 'Uint8ArrayReader was not called with the correct data');
    });

    it('should handle null data input', function() {
        // Arrange
        const inputData = null;

        // Act & Assert
        assert.throws(() => new NodeBufferReader(inputData), {
            name: 'TypeError',
            message: /^Cannot read (property|properties) of null/,
        }, 'Expected TypeError when called with null');
    });

    it('should handle undefined data input', function() {
        // Arrange
        const inputData = undefined;

        // Act & Assert
        assert.throws(() => new NodeBufferReader(inputData), {
            name: 'TypeError',
            message: /^Cannot read (property|properties) of undefined/,
        }, 'Expected TypeError when called with undefined');
    });

    it('should handle non-buffer data types', function() {
        // Arrange
        const inputData = 'string instead of buffer';

        // Act & Assert
        assert.throws(() => new NodeBufferReader(inputData), {
            name: 'TypeError',
            message: /^First argument must be a Buffer/,
        }, 'Expected TypeError when called with non-buffer type');
    });

    it('should handle empty data input', function() {
        // Arrange
        const inputData = Buffer.from([]);

        // Act
        const nodeBufferReader = new NodeBufferReader(inputData);

        // Assert
        assert.strictEqual(nodeBufferReader.calledWithData.length, 0, 'Uint8ArrayReader should be called with an empty buffer');
    });

    it('should handle large data input efficiently', function() {
        // Arrange
        const inputData = Buffer.alloc(1e6, 0x01); // 1MB buffer

        // Act
        const nodeBufferReader = new NodeBufferReader(inputData);

        // Assert
        assert.strictEqual(nodeBufferReader.calledWithData.length, 1e6, 'Uint8ArrayReader should be called with the large buffer data size');
    });

    it('should handle zero data input correctly', function() {
        // Arrange
        const inputData = Buffer.from([0x00]);

        // Act
        const nodeBufferReader = new NodeBufferReader(inputData);

        // Assert
        assert.strictEqual(nodeBufferReader.calledWithData[0], 0x00, 'Uint8ArrayReader should be called with zero data input');
    });
});