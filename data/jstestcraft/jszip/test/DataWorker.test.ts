// Import necessary modules
const assert = require('assert');
const { GenericWorker } = require('/UT/dataset/jszip/lib/stream/GenericWorker');
const utils = require('/UT/dataset/jszip/lib/utils');
const { DataWorker } = require('/UT/dataset/jszip/lib/stream/DataWorker');

// Mock GenericWorker as it is not defined in the provided code snippet
class MockGenericWorker {
    constructor(name) {
        this.name = name;
        this.isPaused = false;
    }
    error(e) {
        this.errorCalledWith = e;
    }
}

// Mock utils.getTypeOf function
utils.getTypeOf = function(data) {
    return typeof data;
};

// Override the require path for testing
require.cache['/UT/dataset/jszip/lib/stream/GenericWorker'] = {
    exports: { GenericWorker: MockGenericWorker }
};

describe('DataWorker', function() {
    let dataWorker;

    beforeEach(function() {
        dataWorker = null;
    });

    it('should initialize with correct default values', async function() {
        const promise = Promise.resolve([]);
        dataWorker = new DataWorker(promise);
        
        await promise;
        
        assert.strictEqual(dataWorker.dataIsReady, true);
        assert.strictEqual(dataWorker.index, 0);
        assert.strictEqual(dataWorker.max, 0);
        assert.strictEqual(dataWorker.data.length, 0);
        assert.strictEqual(dataWorker.type, 'object');
        assert.strictEqual(dataWorker._tickScheduled, false);
    });

    it('should handle promise rejection and call error', async function() {
        const error = new Error('Test Error');
        const promise = Promise.reject(error);
        dataWorker = new DataWorker(promise);
        
        try {
            await promise;
        } catch (e) {
            assert.strictEqual(dataWorker.errorCalledWith, error);
        }
    });

    it('should update max and type for non-empty data', async function() {
        const data = [1, 2, 3];
        const promise = Promise.resolve(data);
        dataWorker = new DataWorker(promise);
        
        await promise;
        
        assert.strictEqual(dataWorker.max, 3);
        assert.strictEqual(dataWorker.type, 'object');
    });

    it('should trigger _tickAndRepeat if not paused', async function() {
        const data = [1, 2, 3];
        const promise = Promise.resolve(data);
        dataWorker = new DataWorker(promise);
        
        dataWorker._tickAndRepeat = function() {
            this._tickScheduled = true;
        };

        await promise;
        
        assert.strictEqual(dataWorker._tickScheduled, true);
    });

    it('should not trigger _tickAndRepeat if paused', async function() {
        const data = [1, 2, 3];
        const promise = Promise.resolve(data);
        dataWorker = new DataWorker(promise);
        
        dataWorker.isPaused = true;
        dataWorker._tickAndRepeat = function() {
            this._tickScheduled = true;
        };

        await promise;
        
        assert.strictEqual(dataWorker._tickScheduled, false);
    });

    it('should handle null data gracefully', async function() {
        const promise = Promise.resolve(null);
        dataWorker = new DataWorker(promise);
        
        await promise;
        
        assert.strictEqual(dataWorker.data, null);
        assert.strictEqual(dataWorker.max, 0);
        assert.strictEqual(dataWorker.type, 'object');
    });

    it('should handle undefined data gracefully', async function() {
        const promise = Promise.resolve(undefined);
        dataWorker = new DataWorker(promise);
        
        await promise;
        
        assert.strictEqual(dataWorker.data, undefined);
        assert.strictEqual(dataWorker.max, 0);
        assert.strictEqual(dataWorker.type, 'undefined');
    });
});