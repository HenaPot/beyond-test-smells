const assert = require('assert');
const sinon = require('sinon');
const { prepareContent } = require('/UT/dataset/jszip/lib/utils');
const external = require('/UT/dataset/jszip/lib/external');
const support = require('/UT/dataset/jszip/lib/support');
const base64 = require('/UT/dataset/jszip/lib/base64');
const { Blob, FileReader } = require('blob-polyfill');

describe('prepareContent', function() {
    let originalBlob, originalFileReader, originalPromise, readAsArrayBufferStub;

    before(function() {
        originalBlob = global.Blob;
        originalFileReader = global.FileReader;
        global.Blob = Blob; // Mock Blob implementation for tests
        global.FileReader = FileReader; // Mock FileReader implementation for tests

        originalPromise = external.Promise;
        external.Promise = Promise; // Use native Promise for testing
    });

    after(function() {
        global.Blob = originalBlob;
        global.FileReader = originalFileReader;
        external.Promise = originalPromise;
    });

    beforeEach(function() {
        support.blob = true;
        readAsArrayBufferStub = sinon.stub(FileReader.prototype, 'readAsArrayBuffer').callsFake(function() {
            this.onload({ target: { result: new ArrayBuffer(8) } });
        });
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should resolve with a Uint8Array when data is an ArrayBuffer', async function() {
        sinon.stub(exports, 'getTypeOf').returns('arraybuffer');
        sinon.stub(exports, 'transformTo').returns(new Uint8Array([1, 2, 3]));

        const result = await prepareContent('file', new ArrayBuffer(8), false, false, false);
        assert(result instanceof Uint8Array);
    });

    it('should decode base64 string if isBase64 is true', async function() {
        sinon.stub(exports, 'getTypeOf').returns('string');
        sinon.stub(base64, 'decode').returns('decodedString');

        const result = await prepareContent('file', 'someBase64String', false, false, true);
        assert.strictEqual(result, 'decodedString');
    });

    it('should convert binary string if isBinary is true and isOptimizedBinaryString is false', async function() {
        sinon.stub(exports, 'getTypeOf').returns('string');
        const string2binaryStub = sinon.stub().returns('binaryString');
        global.string2binary = string2binaryStub;

        const result = await prepareContent('file', 'binaryString', true, false, false);
        assert.strictEqual(result, 'binaryString');
        assert(string2binaryStub.calledOnce);
    });

    it('should reject if data type is unsupported', async function() {
        sinon.stub(exports, 'getTypeOf').returns(null);

        try {
            await prepareContent('file', {}, false, false, false);
            assert.fail('Expected promise to be rejected');
        } catch (error) {
            assert(error instanceof Error);
            assert.ok(error.message.includes("Can't read the data of 'file'"));
        }
    });

    it('should read blob as ArrayBuffer when FileReader is available', async function() {
        const blob = new Blob(['content'], { type: 'text/plain' });
        sinon.stub(exports, 'getTypeOf').returns('arraybuffer');

        const result = await prepareContent('file', blob, false, false, false);
        assert(result instanceof ArrayBuffer);
        assert(readAsArrayBufferStub.calledOnce);
    });

    it('should return input data if it is not a Blob and not a promise', async function() {
        const result = await prepareContent('file', 'stringData', false, false, false);
        assert.strictEqual(result, 'stringData');
    });

    it('should handle promise input data', async function() {
        const promiseData = Promise.resolve('resolvedData');
        sinon.stub(exports, 'getTypeOf').returns('string');

        const result = await prepareContent('file', promiseData, false, false, false);
        assert.strictEqual(result, 'resolvedData');
    });
});