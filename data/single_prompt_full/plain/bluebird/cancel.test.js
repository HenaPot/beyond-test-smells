const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.prototype.cancel', function() {
    beforeEach(function() {
        // Enable cancellation for all tests
        bluebird.config({ cancellation: true });
    });

    afterEach(function() {
        // Reset configuration after each test
        bluebird.config({ cancellation: false });
    });

    it('should warn when cancellation is disabled', function() {
        bluebird.config({ cancellation: false });
        const promise = new bluebird(() => {});
        
        let warned = false;
        const originalWarn = promise._warn;
        promise._warn = function(message) {
            if (message === "cancellation is disabled") {
                warned = true;
            }
        };

        promise.cancel();
        assert.strictEqual(warned, true);
        promise._warn = originalWarn;
    });

    it('should cancel a cancellable promise', function() {
        const promise = new bluebird(() => {});
        promise.cancel();
        assert.strictEqual(promise.isCancelled(), true);
    });

    it('should propagate cancellation to parent promise', function() {
        let resolveParent;
        const parent = new bluebird((resolve) => { resolveParent = resolve; });
        const child = parent.then(() => {});

        child.cancel();
        assert.strictEqual(parent.isCancelled(), true);
        assert.strictEqual(child.isCancelled(), true);
    });

    it('should not cancel non-cancellable promise', function() {
        const promise = new bluebird(() => {});
        promise._setIsCancellable(false);
        promise.cancel();
        assert.strictEqual(promise.isCancelled(), false);
    });

    it('should handle chained promises correctly', function() {
        const promises = [];
        let current = new bluebird(() => {});
        
        for (let i = 0; i < 3; i++) {
            current = current.then(() => {});
            promises.push(current);
        }

        promises[1].cancel();
        
        assert.strictEqual(promises[0].isCancelled(), true);
        assert.strictEqual(promises[1].isCancelled(), true);
        assert.strictEqual(promises[2].isCancelled(), true);
    });

    it('should call _cancelBranched when not following', function() {
        const promise = new bluebird(() => {});
        let called = false;
        
        promise._cancelBranched = function() {
            called = true;
            bluebird.prototype._cancelBranched.call(this);
        };

        promise.cancel();
        assert.strictEqual(called, true);
    });

    it('should call _followee().cancel() when following', function() {
        const root = new bluebird(() => {});
        const follower = root.then(() => {});
        
        let followeeCancelled = false;
        follower._followee = function() {
            return {
                cancel: () => { followeeCancelled = true; }
            };
        };

        follower.cancel();
        assert.strictEqual(followeeCancelled, true);
    });

    it('should stop at first uncancellable parent', function() {
        const parent1 = new bluebird(() => {});
        const parent2 = parent1.then(() => {});
        const child = parent2.then(() => {});
        
        parent2._setIsCancellable(false);
        
        child.cancel();
        
        assert.strictEqual(child.isCancelled(), true);
        assert.strictEqual(parent2.isCancelled(), false);
        assert.strictEqual(parent1.isCancelled(), false);
    });
});
