const assert = require('assert');
const { StreamHelper } = require('/UT/dataset/jszip/lib/stream/StreamHelper.js');
const utils = require('/UT/dataset/jszip/lib/utils');
const ConvertWorker = require('/UT/dataset/jszip/lib/worker/ConvertWorker');
const GenericWorker = require('/UT/dataset/jszip/lib/worker/GenericWorker');
const sinon = require('sinon');

describe('StreamHelper', function() {
    let checkSupportStub, convertWorkerStub, genericWorkerStub, pipeStub, lockStub;

    beforeEach(function() {
        // Stubbing external dependencies
        checkSupportStub = sinon.stub(utils, 'checkSupport');
        convertWorkerStub = sinon.stub(ConvertWorker.prototype);
        genericWorkerStub = sinon.stub(GenericWorker.prototype);
        pipeStub = sinon.stub().returns(convertWorkerStub);
        lockStub = sinon.stub();
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should set internalType correctly for outputType "blob"', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, 'blob', 'mimeType');

        assert.strictEqual(streamHelper._internalType, 'uint8array');
        assert.strictEqual(streamHelper._outputType, 'blob');
        assert.strictEqual(streamHelper._mimeType, 'mimeType');
    });

    it('should set internalType correctly for outputType "arraybuffer"', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, 'arraybuffer', 'mimeType');

        assert.strictEqual(streamHelper._internalType, 'uint8array');
    });

    it('should set internalType correctly for outputType "base64"', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, 'base64', 'mimeType');

        assert.strictEqual(streamHelper._internalType, 'string');
    });

    it('should handle unsupported internalType by using GenericWorker and logging error', function() {
        checkSupportStub.throws(new Error('Unsupported type'));
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, 'unsupportedType', 'mimeType');

        assert(genericWorkerStub.error.calledOnce);
        assert.strictEqual(streamHelper._worker, genericWorkerStub);
    });

    it('should lock the worker after processing', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        new StreamHelper(worker, 'blob', 'mimeType');

        assert(lockStub.calledOnce);
    });

    it('should handle null worker gracefully', function() {
        const streamHelper = new StreamHelper(null, 'blob', 'mimeType');

        assert(genericWorkerStub.error.calledOnce);
        assert.strictEqual(streamHelper._worker, genericWorkerStub);
    });

    it('should handle null outputType gracefully', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, null, 'mimeType');

        assert(genericWorkerStub.error.calledOnce);
        assert.strictEqual(streamHelper._worker, genericWorkerStub);
    });

    it('should handle null mimeType gracefully', function() {
        const worker = { pipe: pipeStub, lock: lockStub };
        new StreamHelper(worker, 'blob', null);

        assert(lockStub.calledOnce);
    });

    it('should handle undefined internalType scenario', function() {
        checkSupportStub.throws(new Error('Unsupported type'));
        const worker = { pipe: pipeStub, lock: lockStub };
        const streamHelper = new StreamHelper(worker, undefined, 'mimeType');

        assert(genericWorkerStub.error.calledOnce);
        assert.strictEqual(streamHelper._worker, genericWorkerStub);
    });
});