// File: /UT/test/utils.test.js

const assert = require('assert');
const sinon = require('sinon');

// Assuming the module exports support and nodejsUtils as well
const utils = require('/UT/dataset/jszip/lib/utils.js');
const support = require('/UT/dataset/jszip/lib/support.js');
const nodejsUtils = require('/UT/dataset/jszip/lib/nodejsUtils.js');

describe('getTypeOf', function() {
    let supportStub, nodejsUtilsStub;

    beforeEach(function() {
        // Mocking support and nodejsUtils for isolation
        supportStub = sinon.stub(support, 'nodebuffer').value(true);
        supportStub = sinon.stub(support, 'uint8array').value(true);
        supportStub = sinon.stub(support, 'arraybuffer').value(true);
        nodejsUtilsStub = sinon.stub(nodejsUtils, 'isBuffer').returns(false);
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should return "string" for string inputs', function() {
        assert.strictEqual(utils.getTypeOf("hello"), "string");
    });

    it('should return "array" for array inputs', function() {
        assert.strictEqual(utils.getTypeOf([]), "array");
        assert.strictEqual(utils.getTypeOf([1, 2, 3]), "array");
    });

    it('should return "nodebuffer" for node buffer inputs when support is enabled', function() {
        nodejsUtilsStub.returns(true);
        assert.strictEqual(utils.getTypeOf(Buffer.from('')), "nodebuffer");
        assert.strictEqual(utils.getTypeOf(Buffer.from([1, 2, 3])), "nodebuffer");
    });

    it('should return "uint8array" for Uint8Array inputs when support is enabled', function() {
        assert.strictEqual(utils.getTypeOf(new Uint8Array()), "uint8array");
        assert.strictEqual(utils.getTypeOf(new Uint8Array([1, 2, 3])), "uint8array");
    });

    it('should return "arraybuffer" for ArrayBuffer inputs when support is enabled', function() {
        assert.strictEqual(utils.getTypeOf(new ArrayBuffer(0)), "arraybuffer");
        assert.strictEqual(utils.getTypeOf(new ArrayBuffer(3)), "arraybuffer");
    });

    it('should return undefined for unsupported types', function() {
        assert.strictEqual(utils.getTypeOf(123), undefined);
        assert.strictEqual(utils.getTypeOf(null), undefined);
        assert.strictEqual(utils.getTypeOf(undefined), undefined);
        assert.strictEqual(utils.getTypeOf({}), undefined);
    });

    it('should return undefined for nodebuffer not supported', function() {
        supportStub.value(false);
        nodejsUtilsStub.returns(true);
        assert.strictEqual(utils.getTypeOf(Buffer.from('')), undefined);
    });

    it('should return undefined for uint8array not supported', function() {
        supportStub.value(false);
        assert.strictEqual(utils.getTypeOf(new Uint8Array()), undefined);
    });

    it('should return undefined for arraybuffer not supported', function() {
        supportStub.value(false);
        assert.strictEqual(utils.getTypeOf(new ArrayBuffer(0)), undefined);
    });

    it('should handle edge cases with special values', function() {
        assert.strictEqual(utils.getTypeOf(NaN), undefined);
        assert.strictEqual(utils.getTypeOf(Infinity), undefined);
        assert.strictEqual(utils.getTypeOf(-Infinity), undefined);
    });
});