// Import necessary modules
const assert = require('assert');
const sinon = require('sinon');
const response = require('/UT/dataset/express/lib/response.js');

describe('clearCookie', function () {
    let mockResponse;

    beforeEach(function () {
        // Create a mock response object with a cookie method
        mockResponse = {
            cookie: sinon.stub()
        };
    });

    it('should set a cookie with the name and empty value', function () {
        const name = 'testCookie';
        response.clearCookie.call(mockResponse, name);

        // Check if the cookie method was called with the correct parameters
        assert.strictEqual(mockResponse.cookie.callCount, 1);
        const callArgs = mockResponse.cookie.getCall(0).args;
        assert.strictEqual(callArgs[0], name);
        assert.strictEqual(callArgs[1], '');
    });

    it('should set the expires option to a date in the past', function () {
        const name = 'testCookie';
        response.clearCookie.call(mockResponse, name);

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.ok(opts.expires instanceof Date);
        assert.strictEqual(opts.expires.getTime(), 1);
    });

    it('should set the default path to "/"', function () {
        const name = 'testCookie';
        response.clearCookie.call(mockResponse, name);

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.strictEqual(opts.path, '/');
    });

    it('should overwrite the path option if provided', function () {
        const name = 'testCookie';
        const options = { path: '/other-path' };
        response.clearCookie.call(mockResponse, name, options);

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.strictEqual(opts.path, '/other-path');
    });

    it('should remove any maxAge option if provided', function () {
        const name = 'testCookie';
        const options = { maxAge: 1000 };
        response.clearCookie.call(mockResponse, name, options);

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.strictEqual(opts.maxAge, undefined);
    });

    it('should handle null or undefined options gracefully', function () {
        const name = 'testCookie';
        response.clearCookie.call(mockResponse, name, null);

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.strictEqual(opts.maxAge, undefined);
        assert.strictEqual(opts.path, '/');
        assert.ok(opts.expires instanceof Date);
    });

    it('should throw an error if name is not provided', function () {
        assert.throws(() => {
            response.clearCookie.call(mockResponse, undefined);
        }, { name: 'TypeError', message: 'Cookie name must be provided' });
    });

    it('should work with empty options object', function () {
        const name = 'testCookie';
        response.clearCookie.call(mockResponse, name, {});

        const callArgs = mockResponse.cookie.getCall(0).args;
        const opts = callArgs[2];
        assert.strictEqual(opts.maxAge, undefined);
        assert.strictEqual(opts.path, '/');
        assert.ok(opts.expires instanceof Date);
    });
});