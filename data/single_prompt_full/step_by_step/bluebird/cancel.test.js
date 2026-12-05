const bluebird = require('bluebird');
const assert = require('assert');
const sinon = require('sinon');

describe('bluebird.prototype.cancel', function() {
    beforeEach(function() {
        // Enable cancellation for most tests
        bluebird.config({
            cancellation: true
        });
    });

    afterEach(function() {
        // Reset to default config
        bluebird.config({
            cancellation: false
        });
    });

    it('should warn and not cancel when cancellation is disabled', function() {
        bluebird.config({ cancellation: false });
        const warnStub = sinon.stub(bluebird.prototype, '_warn');
        const promise = new bluebird(() => {});
        
        promise.cancel();
        
        assert(warnStub.calledOnce);
        warnStub.restore();
    });

    it('should cancel a simple cancellable promise', function() {
        const cancelStub = sinon.stub().returns(true);
        const promise = new bluebird(() => {});
        promise._cancelBy = cancelStub;
        promise._isCancellable = () => true;

        promise.cancel();
        
        assert(cancelStub.calledOnce);
    });

    it('should traverse and cancel a promise chain', function() {
        const parent = new bluebird(() => {});
        const child = new bluebird(() => {});
        
        // Setup chain
        child._cancellationParent = parent;
        parent._isCancellable = () => true;
        child._isCancellable = () => true;
        
        const parentCancel = sinon.stub().returns(true);
        const childCancel = sinon.stub().returns(true);
        parent._cancelBy = parentCancel;
        child._cancelBy = childCancel;

        child.cancel();
        
        assert(childCancel.calledOnce);
        assert(parentCancel.calledOnce);
    });

    it('should cancel followee when promise is following', function() {
        const promise = new bluebird(() => {});
        const followee = new bluebird(() => {});
        
        promise._isFollowing = () => true;
        promise._followee = () => followee;
        promise._isCancellable = () => true;
        
        const followeeCancel = sinon.spy(followee, 'cancel');

        promise.cancel();
        
        assert(followeeCancel.calledOnce);
    });

    it('should handle branched cancellation when appropriate', function() {
        const promise = new bluebird(() => {});
        promise._isFollowing = () => false;
        promise._isCancellable = () => true;
        
        const branchedCancel = sinon.stub(promise, '_cancelBranched');

        promise.cancel();
        
        assert(branchedCancel.calledOnce);
    });

    it('should not attempt to cancel non-cancellable promises', function() {
        const promise = new bluebird(() => {});
        promise._isCancellable = () => false;
        
        const cancelBy = sinon.stub(promise, '_cancelBy');
        const cancelBranched = sinon.stub(promise, '_cancelBranched');

        promise.cancel();
        
        assert(!cancelBy.called);
        assert(!cancelBranched.called);
    });

    it('should handle null parent in promise chain', function() {
        const promise = new bluebird(() => {});
        promise._isCancellable = () => true;
        promise._cancellationParent = null;
        
        const cancelBranched = sinon.stub(promise, '_cancelBranched');
        
        promise.cancel();
        
        assert(cancelBranched.calledOnce);
    });
});
