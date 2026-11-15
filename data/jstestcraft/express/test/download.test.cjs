// File: /UT/dataset/express/test/response.test.js

const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const response = require('/UT/dataset/express/lib/response.js');

describe('Response Download Function', function() {
    let mockResponse, sendFileStub;

    beforeEach(function() {
        mockResponse = { sendFile: function() {} };
        sendFileStub = sinon.stub(mockResponse, 'sendFile');
    });

    afterEach(function() {
        sendFileStub.restore();
    });

    it('should use filename if provided', function() {
        const mockPath = '/path/to/file';
        const mockFilename = 'file.txt';
        response.download.call(mockResponse, mockPath, mockFilename, {}, function() {});

        assert.strictEqual(sendFileStub.calledOnce, true);
        const fullPath = path.resolve(mockPath);
        assert.strictEqual(sendFileStub.args[0][0], fullPath);
        assert.strictEqual(sendFileStub.args[0][2], undefined);
        const headers = sendFileStub.args[0][1].headers;
        assert.ok(headers['Content-Disposition'].includes(mockFilename));
    });

    it('should use path as filename if filename is not provided', function() {
        const mockPath = '/path/to/file';
        response.download.call(mockResponse, mockPath, undefined, {}, function() {});

        assert.strictEqual(sendFileStub.calledOnce, true);
        const fullPath = path.resolve(mockPath);
        assert.strictEqual(sendFileStub.args[0][0], fullPath);
        const headers = sendFileStub.args[0][1].headers;
        assert.ok(headers['Content-Disposition'].includes(mockPath));
    });

    it('should merge user-provided headers', function() {
        const mockPath = '/path/to/file';
        const options = { headers: { 'X-Custom-Header': 'value' } };
        response.download.call(mockResponse, mockPath, undefined, options, function() {});

        assert.strictEqual(sendFileStub.calledOnce, true);
        const headers = sendFileStub.args[0][1].headers;
        assert.strictEqual(headers['X-Custom-Header'], 'value');
        assert.ok(headers['Content-Disposition'].includes(mockPath));
    });

    it('should ignore user-provided Content-Disposition header', function() {
        const mockPath = '/path/to/file';
        const options = { headers: { 'Content-Disposition': 'fake' } };
        response.download.call(mockResponse, mockPath, undefined, options, function() {});

        assert.strictEqual(sendFileStub.calledOnce, true);
        const headers = sendFileStub.args[0][1].headers;
        assert.strictEqual(headers['Content-Disposition'], 'attachment; filename="/path/to/file"');
    });

    it('should handle function as second argument', function() {
        const mockPath = '/path/to/file';
        const callback = sinon.spy();
        response.download.call(mockResponse, mockPath, callback);

        assert.strictEqual(sendFileStub.calledOnce, true);
        const fullPath = path.resolve(mockPath);
        assert.strictEqual(sendFileStub.args[0][0], fullPath);
        assert.strictEqual(sendFileStub.args[0][2], callback);
    });

    it('should handle function as third argument', function() {
        const mockPath = '/path/to/file';
        const callback = sinon.spy();
        response.download.call(mockResponse, mockPath, undefined, callback);

        assert.strictEqual(sendFileStub.calledOnce, true);
        const fullPath = path.resolve(mockPath);
        assert.strictEqual(sendFileStub.args[0][0], fullPath);
        assert.strictEqual(sendFileStub.args[0][2], callback);
    });

    it('should handle object as second argument when options are function', function() {
        const mockPath = '/path/to/file';
        const options = { headers: { 'X-Custom-Header': 'value' } };
        const callback = sinon.spy();
        response.download.call(mockResponse, mockPath, options, callback);

        assert.strictEqual(sendFileStub.calledOnce, true);
        const headers = sendFileStub.args[0][1].headers;
        assert.strictEqual(headers['X-Custom-Header'], 'value');
    });

    it('should handle optional root in options', function() {
        const mockPath = 'file.txt';
        const options = { root: '/root/dir' };
        response.download.call(mockResponse, mockPath, undefined, options, function() {});

        assert.strictEqual(sendFileStub.calledOnce, true);
        assert.strictEqual(sendFileStub.args[0][0], mockPath);
    });

    it('should throw if callback is not a function', function() {
        const mockPath = '/path/to/file';
        assert.throws(
            () => response.download.call(mockResponse, mockPath, 'notAFunction'),
            TypeError,
            'Callback must be a function'
        );
    });

    it('should handle null or undefined as options', function() {
        const mockPath = '/path/to/file';
        const callback = sinon.spy();
        response.download.call(mockResponse, mockPath, undefined, undefined, callback);

        assert.strictEqual(sendFileStub.calledOnce, true);
        const fullPath = path.resolve(mockPath);
        assert.strictEqual(sendFileStub.args[0][0], fullPath);
        assert.strictEqual(sendFileStub.args[0][2], callback);
    });
});