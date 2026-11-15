const assert = require('assert');
const { Readable } = require('stream');
const sinon = require('sinon');
const NodejsStreamOutputAdapter = require('/UT/dataset/jszip/lib/nodejs/NodejsStreamOutputAdapter');

describe('NodejsStreamOutputAdapter', function() {
    let helper, options, updateCb, adapter;

    beforeEach(function() {
        helper = new Readable({ read() {} });
        options = {};
        updateCb = sinon.spy();
        adapter = new NodejsStreamOutputAdapter(helper, options, updateCb);
    });

    it('should extend Readable stream', function() {
        assert(adapter instanceof Readable);
    });

    it('should call updateCb with meta data when data event is emitted', function() {
        const meta = { info: 'meta' };
        helper.emit('data', Buffer.from('chunk'), meta);
        assert.strictEqual(updateCb.calledOnce, true);
        assert.strictEqual(updateCb.calledWith(meta), true);
    });

    it('should push data to the stream', function() {
        const data = Buffer.from('chunk');
        const spy = sinon.spy(adapter, 'push');
        helper.emit('data', data, {});
        assert.strictEqual(spy.calledWith(data), true);
        spy.restore();
    });

    it('should pause the helper when push returns false', function() {
        const originalPush = adapter.push;
        adapter.push = () => false; // Simulate backpressure
        const pauseSpy = sinon.spy(helper, 'pause');
        helper.emit('data', Buffer.from('chunk'), {});
        assert.strictEqual(pauseSpy.calledOnce, true);
        adapter.push = originalPush;
    });

    it('should emit error when error occurs in helper', function(done) {
        const error = new Error('test error');
        adapter.on('error', function(err) {
            assert.strictEqual(err, error);
            done();
        });
        helper.emit('error', error);
    });

    it('should end the stream when end event is emitted', function() {
        const spy = sinon.spy(adapter, 'push');
        helper.emit('end');
        assert.strictEqual(spy.calledWith(null), true);
        spy.restore();
    });

    it('should handle empty options object', function() {
        try {
            new NodejsStreamOutputAdapter(helper, undefined, updateCb);
            new NodejsStreamOutputAdapter(helper, null, updateCb);
        } catch (e) {
            assert.fail('Should not throw an error');
        }
    });

    it('should handle no update callback provided', function() {
        try {
            const adapterWithoutCb = new NodejsStreamOutputAdapter(helper, options);
            helper.emit('data', Buffer.from('chunk'), {});
            assert.strictEqual(adapterWithoutCb.listenerCount('data'), 1);
        } catch (e) {
            assert.fail('Should not throw an error');
        }
    });

    it('should ensure helper is a valid EventEmitter', function(done) {
        const invalidHelper = {};
        try {
            new NodejsStreamOutputAdapter(invalidHelper, options, updateCb);
            done(new Error('Should throw an error for invalid helper'));
        } catch (e) {
            assert.ok(e instanceof TypeError);
            done();
        }
    });

    it('should not fail with large data input', function(done) {
        const largeData = Buffer.alloc(1024 * 1024 * 10, 'a'); // 10MB of 'a'
        const spy = sinon.spy(adapter, 'push');
        helper.emit('data', largeData, {});
        assert.strictEqual(spy.calledWith(largeData), true);
        spy.restore();
        done();
    });
});