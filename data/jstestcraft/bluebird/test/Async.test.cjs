// Import necessary modules
const assert = require('assert');
const path = require('path');

// Assuming `Queue` and `schedule` are available at this path
const { Queue, LATE_QUEUE_CAPACITY, NORMAL_QUEUE_CAPACITY, schedule } = require('/UT/dataset/bluebird/src/queue');

const Async = require('/UT/dataset/bluebird/src/async.js');

describe('Async', function() {
    let asyncInstance;

    beforeEach(function() {
        asyncInstance = new Async();
    });

    describe('Constructor', function() {
        it('should initialize default properties correctly', function() {
            assert.strictEqual(asyncInstance._customScheduler, false, '_customScheduler should be false');
            assert.strictEqual(asyncInstance._isTickUsed, false, '_isTickUsed should be false');
            assert.ok(asyncInstance._lateQueue instanceof Queue, '_lateQueue should be an instance of Queue');
            assert.ok(asyncInstance._normalQueue instanceof Queue, '_normalQueue should be an instance of Queue');
            assert.strictEqual(asyncInstance._haveDrainedQueues, false, '_haveDrainedQueues should be false');
            assert.strictEqual(asyncInstance._schedule, schedule, '_schedule should be set to schedule');
        });

        it('should initialize queues with correct capacities', function() {
            assert.strictEqual(asyncInstance._lateQueue.capacity, LATE_QUEUE_CAPACITY, '_lateQueue capacity should match LATE_QUEUE_CAPACITY');
            assert.strictEqual(asyncInstance._normalQueue.capacity, NORMAL_QUEUE_CAPACITY, '_normalQueue capacity should match NORMAL_QUEUE_CAPACITY');
        });
    });

    describe('drainQueues method', function() {
        it('should set drainQueues to a function', function() {
            assert.strictEqual(typeof asyncInstance.drainQueues, 'function', 'drainQueues should be a function');
        });

        it('should call _drainQueues when drainQueues is executed', function() {
            let called = false;
            asyncInstance._drainQueues = function() { called = true; };
            asyncInstance.drainQueues();
            assert.strictEqual(called, true, '_drainQueues should be called');
        });
    });
});