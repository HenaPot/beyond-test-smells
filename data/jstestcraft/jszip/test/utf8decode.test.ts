const assert = require('assert');
const { utf8decode } = require('/UT/dataset/jszip/lib/utf8.js');
const sinon = require('sinon');

describe('utf8decode', function() {
    let support, utils, buf2string;

    beforeEach(function() {
        // Mocking dependencies
        support = {};
        utils = {
            transformTo: sinon.stub()
        };
        buf2string = sinon.stub();

        // Injecting mocks
        global.support = support;
        global.utils = utils;
        global.buf2string = buf2string;
    });

    afterEach(function() {
        sinon.restore();
        delete global.support;
        delete global.utils;
        delete global.buf2string;
    });

    it('should decode using nodebuffer when support.nodebuffer is true', function() {
        support.nodebuffer = true;
        
        const buffer = Buffer.from('hello', 'utf-8');
        utils.transformTo.withArgs('nodebuffer', buffer).returns(buffer);
        
        const result = utf8decode(buffer);
        assert.strictEqual(result, 'hello');
    });

    it('should decode using uint8array when support.uint8array is true', function() {
        support.nodebuffer = false;
        support.uint8array = true;
        
        const buffer = new Uint8Array([104, 101, 108, 108, 111]);
        utils.transformTo.withArgs('uint8array', buffer).returns(buffer);
        buf2string.withArgs(buffer).returns('hello');
        
        const result = utf8decode(buffer);
        assert.strictEqual(result, 'hello');
    });

    it('should decode using array when support.uint8array is false', function() {
        support.nodebuffer = false;
        support.uint8array = false;
        
        const array = [104, 101, 108, 108, 111];
        utils.transformTo.withArgs('array', array).returns(array);
        buf2string.withArgs(array).returns('hello');
        
        const result = utf8decode(array);
        assert.strictEqual(result, 'hello');
    });

    it('should handle null input gracefully', function() {
        support.nodebuffer = false;
        support.uint8array = true;
        
        utils.transformTo.throws(new TypeError('Cannot convert undefined or null to object'));
        
        assert.throws(() => utf8decode(null), {
            name: 'TypeError',
            message: 'Cannot convert undefined or null to object'
        });
    });

    it('should handle undefined input gracefully', function() {
        support.nodebuffer = false;
        support.uint8array = true;
        
        utils.transformTo.throws(new TypeError('Cannot convert undefined or null to object'));
        
        assert.throws(() => utf8decode(undefined), {
            name: 'TypeError',
            message: 'Cannot convert undefined or null to object'
        });
    });

    it('should handle empty buffer input', function() {
        support.nodebuffer = false;
        support.uint8array = true;
        
        const buffer = new Uint8Array([]);
        utils.transformTo.withArgs('uint8array', buffer).returns(buffer);
        buf2string.withArgs(buffer).returns('');
        
        const result = utf8decode(buffer);
        assert.strictEqual(result, '');
    });

    it('should handle empty array input', function() {
        support.nodebuffer = false;
        support.uint8array = false;
        
        const array = [];
        utils.transformTo.withArgs('array', array).returns(array);
        buf2string.withArgs(array).returns('');
        
        const result = utf8decode(array);
        assert.strictEqual(result, '');
    });

    it('should handle very large input', function() {
        support.nodebuffer = true;
        
        const largeBuffer = Buffer.alloc(1000000, 'a');
        utils.transformTo.withArgs('nodebuffer', largeBuffer).returns(largeBuffer);
        
        const result = utf8decode(largeBuffer);
        assert.strictEqual(result.length, 1000000);
    });

    it('should handle negative numbers in array input by throwing an error', function() {
        support.nodebuffer = false;
        support.uint8array = false;
        
        const invalidArray = [-1, 104, 101];
        utils.transformTo.withArgs('array', invalidArray).returns(invalidArray);
        buf2string.withArgs(invalidArray).throws(new TypeError('Invalid array values'));
        
        assert.throws(() => utf8decode(invalidArray), {
            name: 'TypeError',
            message: 'Invalid array values'
        });
    });
});