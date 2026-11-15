// Import necessary modules and the function to be tested
const assert = require('assert');
const Q = require('q');
const Queue = require('/UT/dataset/q/queue.js');

describe('Queue', function () {

    describe('put()', function () {
        it('should resolve the head and tail promises correctly', async function () {
            const queue = Queue();
            queue.put(42);
            const result = await queue.get();
            assert.strictEqual(result, 42);
        });
    });

    describe('get()', function () {
        it('should retrieve the value put into the queue', async function () {
            const queue = Queue();
            queue.put('testValue');
            const result = await queue.get();
            assert.strictEqual(result, 'testValue');
        });

        it('should handle errors by resolving the closed promise', async function () {
            const queue = Queue();
            queue.close(new Error('Test Error'));
            try {
                await queue.get();
            } catch (error) {
                const closedError = await queue.closed;
                assert.strictEqual(closedError.message, 'Test Error');
            }
        });
    });

    describe('close()', function () {
        it('should close the queue with the default error', async function () {
            const queue = Queue();
            queue.close();
            try {
                await queue.get();
            } catch (error) {
                assert.ok(error);
                assert.strictEqual(error.message, "Can't get value from closed queue");
            }
        });

        it('should close the queue with a provided error', async function () {
            const queue = Queue();
            const customError = new Error('Custom Error');
            queue.close(customError);
            try {
                await queue.get();
            } catch (error) {
                assert.strictEqual(error, customError);
            }
        });
    });

    describe('Edge Cases and Error Handling', function () {
        it('should throw appropriate error when accessing closed queue', async function () {
            const queue = Queue();
            queue.close();
            try {
                await queue.get();
            } catch (error) {
                assert.ok(error instanceof Error);
            }
        });

        it('should allow multiple closes with the same result', async function () {
            const queue = Queue();
            queue.close();
            queue.close();
            try {
                await queue.get();
            } catch (error) {
                assert.strictEqual(error.message, "Can't get value from closed queue");
            }
        });
    });

    describe('Security and Performance', function () {
        it('should handle large number of puts and gets', async function () {
            const queue = Queue();
            const largeNumber = 10000;
            for (let i = 0; i < largeNumber; i++) {
                queue.put(i);
            }
            for (let i = 0; i < largeNumber; i++) {
                const result = await queue.get();
                assert.strictEqual(result, i);
            }
        });

        it('should not allow DoS by putting excessive elements after closing', async function () {
            const queue = Queue();
            queue.close();
            assert.doesNotThrow(() => {
                for (let i = 0; i < 10000; i++) {
                    queue.put(i);
                }
            });
        });
    });
});