const assert = require('assert');
const path = require('path');
const { decode } = require('/UT/dataset/jszip/lib/base64.js');

describe('Base64 Decode Function', function() {
    const _keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    const mockSupport = {
        uint8array: typeof Uint8Array !== 'undefined'
    };
    
    // Mock _keyStr and support used in the target function
    global._keyStr = _keyStr;
    global.support = mockSupport;

    it('should throw an error if input looks like a data URL', function() {
        const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...";
        assert.throws(() => decode(dataUrl), /Invalid base64 input, it looks like a data url\./);
    });

    it('should throw an error for input with bad content length', function() {
        const badLengthInput = "TWFuIGlzIGRpc3RpbmN0";
        assert.throws(() => decode(badLengthInput), /Invalid base64 input, bad content length\./);
    });

    it('should correctly decode a valid base64 string', function() {
        const validInput = "TWFu";
        const expectedOutput = mockSupport.uint8array ? new Uint8Array([77, 97, 110]) : [77, 97, 110];
        const result = decode(validInput);
        assert.deepStrictEqual(result, expectedOutput);
    });

    it('should return correct output for base64 with padding', function() {
        const inputWithPadding = "TWE=";
        const expectedOutput = mockSupport.uint8array ? new Uint8Array([77, 97]) : [77, 97];
        const result = decode(inputWithPadding);
        assert.deepStrictEqual(result, expectedOutput);
    });
    
    it('should throw error for input with illegal characters after cleanup', function() {
        const inputWithInvalidChars = "TWFu!!? ";
        assert.throws(() => decode(inputWithInvalidChars), /Invalid base64 input, bad content length\./);
    });

    it('should correctly handle empty input', function() {
        const emptyInput = "";
        const expectedOutput = mockSupport.uint8array ? new Uint8Array([]) : [];
        const result = decode(emptyInput);
        assert.deepStrictEqual(result, expectedOutput);
    });

    it('should throw an error for non-string input', function() {
        assert.throws(() => decode(null), /TypeError/);
        assert.throws(() => decode(undefined), /TypeError/);
        assert.throws(() => decode(123456), /TypeError/);
        assert.throws(() => decode({}), /TypeError/);
        assert.throws(() => decode([]), /TypeError/);
    });

    after(function() {
        delete global._keyStr;
        delete global.support;
    });
});