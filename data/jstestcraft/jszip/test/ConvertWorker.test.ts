const assert = require('assert');
const path = require('path');
const { ConvertWorker } = require('/UT/dataset/jszip/lib/stream/ConvertWorker.js');
const { GenericWorker } = require('/UT/dataset/jszip/lib/stream/GenericWorker.js');

describe('ConvertWorker', function() {
    it('should instantiate and call GenericWorker with the correct name', function() {
        const destType = 'testType';
        const worker = new ConvertWorker(destType);

        assert.strictEqual(worker.destType, destType);
        assert.strictEqual(worker.streamName, 'ConvertWorker to ' + destType);
    });

    it('should correctly assign the destination type', function() {
        const destType = 'anotherType';
        const worker = new ConvertWorker(destType);

        assert.strictEqual(worker.destType, destType);
    });

    it('should throw an error if called without new', function() {
        assert.throws(() => { ConvertWorker('testType'); }, TypeError);
    });

    it('should handle unexpected inputs gracefully', function() {
        const invalidInputs = [null, undefined, NaN, '', 0, -1, {}, [], () => {}];

        invalidInputs.forEach(input => {
            const worker = new ConvertWorker(input);
            assert.strictEqual(worker.destType, input);
            assert.strictEqual(worker.streamName, 'ConvertWorker to ' + input);
        });
    });
});