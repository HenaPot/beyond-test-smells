// Importing necessary modules
const assert = require('assert');
const path = require('path');

// Importing the Queue module from the specified path
const Queue = require(path.resolve('/UT/dataset/bluebird/src/queue.js'));

// Mocha test suite for the Queue function
describe('Queue', function() {

    // Test for constructor initialization
    describe('Constructor', function() {
        it('should initialize with correct properties', function() {
            const queue = new Queue(10);
            assert.strictEqual(queue._capacity, 10, 'Capacity should be initialized correctly');
            assert.strictEqual(queue._length, 0, 'Length should be initialized to zero');
            assert.strictEqual(queue._front, 0, 'Front should be initialized to zero');
        });

        it('should handle negative capacity inputs', function() {
            const queue = new Queue(-1);
            assert.strictEqual(queue._capacity, -1, 'Negative capacity should be set as given');
        });

        it('should handle zero capacity input', function() {
            const queue = new Queue(0);
            assert.strictEqual(queue._capacity, 0, 'Capacity should handle zero correctly');
        });

        it('should handle very large capacity input', function() {
            const largeCapacity = Number.MAX_SAFE_INTEGER;
            const queue = new Queue(largeCapacity);
            assert.strictEqual(queue._capacity, largeCapacity, 'Capacity should handle very large numbers');
        });

        it('should handle undefined capacity input', function() {
            const queue = new Queue(undefined);
            assert.strictEqual(queue._capacity, undefined, 'Capacity should be undefined if not provided');
        });

        it('should handle NaN capacity input', function() {
            const queue = new Queue(NaN);
            assert.ok(Number.isNaN(queue._capacity), 'Capacity should be NaN if NaN is provided');
        });

        it('should handle non-numeric capacity inputs', function() {
            const queue = new Queue('not-a-number');
            assert.strictEqual(queue._capacity, 'not-a-number', 'Non-numeric capacity should be set as given');
        });
    });
});