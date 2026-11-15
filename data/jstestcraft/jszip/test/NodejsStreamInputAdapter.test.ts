const assert = require('assert');
const path = require('path');
const GenericWorker = require('/UT/dataset/jszip/lib/utils/GenericWorker'); // Assuming GenericWorker is defined elsewhere
const NodejsStreamInputAdapter = require('/UT/dataset/jszip/lib/nodejs/NodejsStreamInputAdapter');

describe('NodejsStreamInputAdapter', function () {
    let mockStream;

    beforeEach(function () {
        mockStream = {
            on: function (event, callback) {
                this[event] = callback;
            },
            emit: function (event, data) {
                if (this[event]) {
                    this[event](data);
                }
            },
            resume: function () {},
            pause: function () {},
        };
    });

    it('should initialize with a filename and a stream', function () {
        const filename = 'testFile.txt';
        const adapter = new NodejsStreamInputAdapter(filename, mockStream);

        assert.strictEqual(adapter._upstreamEnded, false);
        assert.strictEqual(adapter.name, 'Nodejs stream input adapter for ' + filename);
    });

    it('should bind stream correctly and handle "data" event', function () {
        const adapter = new NodejsStreamInputAdapter('testFile.txt', mockStream);
        let dataReceived = false;

        adapter.push = function (data) {
            dataReceived = true;
            assert.strictEqual(data, 'testData');
        };

        mockStream.emit('data', 'testData');
        assert.strictEqual(dataReceived, true);
    });

    it('should handle "end" event from the stream', function () {
        const adapter = new NodejsStreamInputAdapter('testFile.txt', mockStream);

        assert.strictEqual(adapter._upstreamEnded, false);
        mockStream.emit('end');
        assert.strictEqual(adapter._upstreamEnded, true);
    });

    it('should handle "error" event from the stream', function () {
        const adapter = new NodejsStreamInputAdapter('testFile.txt', mockStream);
        let errorCaught = false;

        adapter.error = function (error) {
            errorCaught = true;
            assert.strictEqual(error.message, 'testError');
        };

        mockStream.emit('error', new Error('testError'));
        assert.strictEqual(errorCaught, true);
    });

    it('should throw error if stream is null or undefined', function () {
        assert.throws(() => {
            new NodejsStreamInputAdapter('testFile.txt', null);
        }, /Invalid stream/);
        
        assert.throws(() => {
            new NodejsStreamInputAdapter('testFile.txt', undefined);
        }, /Invalid stream/);
    });

    it('should throw error with missing filename', function () {
        assert.throws(() => {
            new NodejsStreamInputAdapter(undefined, mockStream);
        }, /Invalid filename/);
        
        assert.throws(() => {
            new NodejsStreamInputAdapter(null, mockStream);
        }, /Invalid filename/);
    });
});