const assert = require('assert');
const GenericWorker = require('/UT/dataset/jszip/lib/stream/GenericWorker');

describe('GenericWorker', function () {

    describe('Instantiation', function () {
        it('should instantiate with default properties', function () {
            const worker = new GenericWorker();

            assert.strictEqual(worker.name, 'default');
            assert.deepStrictEqual(worker.streamInfo, {});
            assert.strictEqual(worker.generatedError, null);
            assert.deepStrictEqual(worker.extraStreamInfo, {});
            assert.strictEqual(worker.isPaused, true);
            assert.strictEqual(worker.isFinished, false);
            assert.strictEqual(worker.isLocked, false);
            assert.deepStrictEqual(worker._listeners, {
                "data": [],
                "end": [],
                "error": []
            });
            assert.strictEqual(worker.previous, null);
        });

        it('should instantiate with a given name', function () {
            const worker = new GenericWorker('worker1');

            assert.strictEqual(worker.name, 'worker1');
        });

        it('should handle falsy name values except undefined', function () {
            const workerNull = new GenericWorker(null);
            const workerEmptyString = new GenericWorker('');
            const workerUndefined = new GenericWorker(undefined);

            assert.strictEqual(workerNull.name, 'default');
            assert.strictEqual(workerEmptyString.name, 'default');
            assert.strictEqual(workerUndefined.name, 'default');
        });
    });

    describe('Edge Cases', function() {
        it('should handle unexpected data types for name', function() {
            const workerNumber = new GenericWorker(123);
            const workerObject = new GenericWorker({});

            assert.strictEqual(workerNumber.name, 123);
            assert.deepStrictEqual(workerObject.name, {});
        });

        it('should handle large or complex names', function() {
            const longName = 'a'.repeat(1000);
            const worker = new GenericWorker(longName);

            assert.strictEqual(worker.name, longName);
        });
    });

    describe('Error Handling', function() {
        it('should initialize without generated errors', function() {
            const worker = new GenericWorker();

            assert.strictEqual(worker.generatedError, null);
        });

        it('should correctly initialize pause and finish states', function() {
            const worker = new GenericWorker();

            assert.strictEqual(worker.isPaused, true);
            assert.strictEqual(worker.isFinished, false);
        });
    });

    describe('State Management', function() {
        it('should initialize with proper locked state', function() {
            const worker = new GenericWorker();

            assert.strictEqual(worker.isLocked, false);
        });

        it('should initialize without previous worker', function() {
            const worker = new GenericWorker();

            assert.strictEqual(worker.previous, null);
        });

        it('should have empty listeners initially', function() {
            const worker = new GenericWorker();

            assert.deepStrictEqual(worker._listeners, {
                "data": [],
                "end": [],
                "error": []
            });
        });
    });
});