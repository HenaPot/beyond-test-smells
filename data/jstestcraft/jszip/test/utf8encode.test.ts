const assert = require('assert');
const { utf8encode } = require('/UT/dataset/jszip/lib/utf8');
const sinon = require('sinon');

describe('utf8encode', function() {
    let support;
    let nodejsUtils;
    let string2bufStub;

    beforeEach(function() {
        // Mock the support and nodejsUtils objects
        support = {
            nodebuffer: false
        };
        
        nodejsUtils = {
            newBufferFrom: sinon.stub().returns(Buffer.from(''))
        };

        // Stub string2buf function
        string2bufStub = sinon.stub().returns(new Uint8Array());

        // Inject dependencies
        global.support = support;
        global.nodejsUtils = nodejsUtils;
        global.string2buf = string2bufStub;
    });

    afterEach(function() {
        sinon.restore();
        delete global.support;
        delete global.nodejsUtils;
        delete global.string2buf;
    });

    it('should encode string using node buffer if support.nodebuffer is true', function() {
        support.nodebuffer = true;
        nodejsUtils.newBufferFrom.withArgs('test', 'utf-8').returns(Buffer.from('test', 'utf-8'));

        const result = utf8encode('test');
        
        assert.ok(Buffer.isBuffer(result));
        assert.strictEqual(result.toString(), 'test');
        assert(nodejsUtils.newBufferFrom.calledOnce);
        assert(nodejsUtils.newBufferFrom.calledWithExactly('test', 'utf-8'));
    });

    it('should use string2buf if support.nodebuffer is false', function() {
        support.nodebuffer = false;
        string2bufStub.withArgs('test').returns(new Uint8Array(Buffer.from('test', 'utf-8')));

        const result = utf8encode('test');
        
        assert(result instanceof Uint8Array);
        assert.strictEqual(String.fromCharCode.apply(null, result), 'test');
        assert(string2bufStub.calledOnce);
        assert(string2bufStub.calledWithExactly('test'));
    });

    it('should handle null input', function() {
        assert.throws(() => utf8encode(null), {
            name: 'TypeError',
            message: /Cannot read property/
        });
    });

    it('should handle undefined input', function() {
        assert.throws(() => utf8encode(undefined), {
            name: 'TypeError',
            message: /Cannot read property/
        });
    });

    it('should handle empty string input', function() {
        support.nodebuffer = false;
        string2bufStub.withArgs('').returns(new Uint8Array());

        const result = utf8encode('');
        
        assert(result instanceof Uint8Array);
        assert.strictEqual(result.length, 0);
        assert(string2bufStub.calledOnce);
        assert(string2bufStub.calledWithExactly(''));
    });

    it('should handle non-string types gracefully', function() {
        const inputs = [0, 123, {}, [], NaN, Infinity];
        inputs.forEach(input => {
            assert.throws(() => utf8encode(input), {
                name: 'TypeError',
                message: /Cannot read property/
            });
        });
    });

    it('should correctly encode large strings', function() {
        const largeString = 'a'.repeat(1e6);
        const expectedBuffer = Buffer.from(largeString, 'utf-8');
        support.nodebuffer = true;

        nodejsUtils.newBufferFrom.withArgs(largeString, 'utf-8').returns(expectedBuffer);

        const result = utf8encode(largeString);
        
        assert.strictEqual(result.length, expectedBuffer.length);
    });
});