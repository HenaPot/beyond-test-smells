// Test File: /UT/dataset/jszip/test/compressedObject.test.js

const assert = require('assert');
const CompressedObject = require('/UT/dataset/jszip/lib/compressedObject.js');

describe('CompressedObject', function() {
    
    describe('Constructor', function() {
        
        it('should create an object with correct properties when valid parameters are passed', function() {
            const compressedSize = 1024;
            const uncompressedSize = 2048;
            const crc32 = 12345678;
            const compression = 'DEFLATE';
            const data = Buffer.from('test data');

            const obj = new CompressedObject(compressedSize, uncompressedSize, crc32, compression, data);

            assert.strictEqual(obj.compressedSize, compressedSize);
            assert.strictEqual(obj.uncompressedSize, uncompressedSize);
            assert.strictEqual(obj.crc32, crc32);
            assert.strictEqual(obj.compression, compression);
            assert.strictEqual(obj.compressedContent, data);
        });

        it('should handle zero, negative, and very large numbers correctly', function() {
            const zeroSize = 0;
            const negativeSize = -1024;
            const largeSize = Number.MAX_SAFE_INTEGER;

            let obj = new CompressedObject(zeroSize, zeroSize, zeroSize, 'DEFLATE', Buffer.alloc(0));
            assert.strictEqual(obj.compressedSize, zeroSize);
            assert.strictEqual(obj.uncompressedSize, zeroSize);
            assert.strictEqual(obj.crc32, zeroSize);

            obj = new CompressedObject(negativeSize, negativeSize, negativeSize, 'DEFLATE', Buffer.from(''));
            assert.strictEqual(obj.compressedSize, negativeSize);
            assert.strictEqual(obj.uncompressedSize, negativeSize);
            assert.strictEqual(obj.crc32, negativeSize);

            obj = new CompressedObject(largeSize, largeSize, largeSize, 'DEFLATE', Buffer.from('large data'));
            assert.strictEqual(obj.compressedSize, largeSize);
            assert.strictEqual(obj.uncompressedSize, largeSize);
            assert.strictEqual(obj.crc32, largeSize);
        });

        it('should handle null and undefined inputs gracefully', function() {
            const obj = new CompressedObject(null, undefined, null, undefined, null);

            assert.strictEqual(obj.compressedSize, null);
            assert.strictEqual(obj.uncompressedSize, undefined);
            assert.strictEqual(obj.crc32, null);
            assert.strictEqual(obj.compression, undefined);
            assert.strictEqual(obj.compressedContent, null);
        });

        it('should handle different data types for the "compression" and "data" arguments', function() {
            const obj1 = new CompressedObject(1024, 2048, 12345678, 123, Buffer.from('123'));
            assert.strictEqual(obj1.compression, 123);
            assert.strictEqual(obj1.compressedContent.toString(), '123');

            const obj2 = new CompressedObject(1024, 2048, 12345678, 'DEFLATE', 'string data');
            assert.strictEqual(obj2.compression, 'DEFLATE');
            assert.strictEqual(obj2.compressedContent, 'string data');
        });

        it('should handle empty strings and buffers', function() {
            const obj = new CompressedObject(0, 0, 0, '', Buffer.alloc(0));
            assert.strictEqual(obj.compression, '');
            assert.strictEqual(obj.compressedContent.length, 0);
        });

        it('should not fail on NaN, Infinity, -Infinity values', function() {
            const obj = new CompressedObject(NaN, Infinity, -Infinity, 'DEFLATE', Buffer.from('data'));
            assert.ok(isNaN(obj.compressedSize));
            assert.strictEqual(obj.uncompressedSize, Infinity);
            assert.strictEqual(obj.crc32, -Infinity);
        });
    });
});