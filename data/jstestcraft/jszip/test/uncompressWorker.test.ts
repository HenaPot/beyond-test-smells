// Import necessary modules
const assert = require('assert');
const path = require('path');
const { uncompressWorker } = require('/UT/dataset/jszip/lib/flate.js');
const sinon = require('sinon');

// Mock FlateWorker class
class FlateWorkerMock {
    constructor(type, options) {
        this.type = type;
        this.options = options;
    }
}

// Hook to replace the original FlateWorker
let originalFlateWorker;

describe('uncompressWorker', function() {
    before(function() {
        // Backup the original FlateWorker
        originalFlateWorker = global.FlateWorker;
        // Replace FlateWorker with the mock
        global.FlateWorker = FlateWorkerMock;
    });

    after(function() {
        // Restore the original FlateWorker
        global.FlateWorker = originalFlateWorker;
    });

    it('should return an instance of FlateWorker with "Inflate" type', function() {
        const worker = uncompressWorker();
        assert(worker instanceof FlateWorkerMock, 'worker should be instance of FlateWorkerMock');
        assert.strictEqual(worker.type, 'Inflate');
    });

    it('should return an instance of FlateWorker with an empty options object', function() {
        const worker = uncompressWorker();
        assert.deepStrictEqual(worker.options, {});
    });

    it('should throw error if FlateWorker is not defined', function() {
        // Temporarily set FlateWorker to undefined
        global.FlateWorker = undefined;

        assert.throws(() => {
            uncompressWorker();
        }, /FlateWorker is not defined/);

        // Restore FlateWorker
        global.FlateWorker = FlateWorkerMock;
    });

    it('should handle unexpected errors during FlateWorker instantiation', function() {
        // Simulate an error during instantiation
        const FlateWorkerStub = sinon.stub().throws(new Error('Unexpected error'));
        global.FlateWorker = FlateWorkerStub;

        assert.throws(() => {
            uncompressWorker();
        }, /Unexpected error/);

        // Restore FlateWorker
        global.FlateWorker = FlateWorkerMock;
    });
});