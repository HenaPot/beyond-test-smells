// Import Node's assert module for assertions
const assert = require('assert');
// Absolute path import of the schedule function
const { schedule } = require('/UT/dataset/bluebird/src/schedule.js');

// Mocking global objects and dependencies
global.MutationObserver = class {
    constructor(callback) {
        this.callback = callback;
    }
    observe() {
        this.isObserved = true;
    }
    disconnect() {
        this.isDisconnected = true;
    }
};
global.div = {}; // Mock div element
global.opts = {}; // Mock options object
global.scheduleToggle = () => {}; // Mock scheduleToggle function

// Begin writing tests
describe('schedule function', function () {
    let originalDiv, originalOpts, originalScheduleToggle, observerCallback;

    beforeEach(() => {
        // Preserve original global objects
        originalDiv = global.div;
        originalOpts = global.opts;
        originalScheduleToggle = global.scheduleToggle;
        
        // Reset observer callback
        observerCallback = null;

        // Mock scheduleToggle
        global.scheduleToggle = function() {
            this.scheduleToggleCalled = true;
        };

        // Mock MutationObserver to capture the callback function
        global.MutationObserver = class {
            constructor(callback) {
                observerCallback = callback;
            }
            observe() {
                this.isObserved = true;
            }
            disconnect() {
                this.isDisconnected = true;
            }
        };
    });

    afterEach(() => {
        // Restore original global objects
        global.div = originalDiv;
        global.opts = originalOpts;
        global.scheduleToggle = originalScheduleToggle;
    });

    it('should correctly schedule and execute a function', function () {
        let called = false;

        const fn = function() {
            called = true;
        };
        
        schedule(fn);
        
        assert.ok(observerCallback); // Callback should be stored
        assert.strictEqual(called, false); // Initially the function should not be called
        
        observerCallback(); // Simulate the MutationObserver behavior
        
        assert.strictEqual(called, true); // Function should be called after the callback
    });

    it('should call scheduleToggle', function() {
        let toggleCalled = false;
        
        global.scheduleToggle = function() {
            toggleCalled = true;
        };

        schedule(() => {});

        assert.strictEqual(toggleCalled, true); // scheduleToggle should be called
    });

    it('should disconnect the observer after execution', function() {
        let isDisconnected = false;
        
        global.MutationObserver.prototype.disconnect = function() {
            isDisconnected = true;
        };

        schedule(() => {});

        assert.strictEqual(isDisconnected, false); // Not disconnected initially
        observerCallback(); // Execute the observer callback
        assert.strictEqual(isDisconnected, true); // Should be disconnected after callback execution
    });

    it('should handle no function gracefully', function() {
        assert.doesNotThrow(() => {
            schedule(); // No function passed
            observerCallback(); // Trigger callback
        }, Error);
    });

    it('should handle invalid function gracefully', function() {
        assert.doesNotThrow(() => {
            schedule(null); // Invalid fn
            observerCallback(); // Trigger callback
        }, Error);
    });

    it('should gracefully handle if global div is undefined', function() {
        global.div = undefined;
        assert.throws(() => {
            schedule(() => {});
        }, Error); // Should throw, as MutationObserver won't be able to observe
    });

    it('should gracefully handle if global opts is undefined', function() {
        global.opts = undefined;
        assert.throws(() => {
            schedule(() => {});
        }, Error); // Should throw, as MutationObserver won't be able to observe
    });
});