const assert = require('assert');
const sinon = require('sinon');
const {
    generateRandomJS
} = require('eslump');
const {
    verifyAndFix,
    verify
} = require('/UT/dataset/eslint/tools/eslint-fuzzer.js');

describe('fuzz', function () {
    const defaultLinter = {
        verifyAndFix: sinon.stub(),
        verify: sinon.stub()
    };

    const defaultOptions = {
        count: 1,
        linter: defaultLinter,
        codeGenerator: sinon.stub().returns('const a = 0;'),
        checkAutofixes: true,
        progressCallback: sinon.stub()
    };

    it('should throw an error if options is not an object', function () {
        assert.throws(() => {
            fuzz(null);
        }, /An options object must be provided/);
    });

    it('should throw an error if options.count is not a number', function () {
        const options = {
            ...defaultOptions,
            count: 'not a number'
        };
        assert.throws(() => {
            fuzz(options);
        }, /The number of iterations \(options\.count\) must be provided/);
    });

    it('should throw an error if options.linter is not an object', function () {
        const options = {
            ...defaultOptions,
            linter: 'not an object'
        };
        assert.throws(() => {
            fuzz(options);
        }, /An linter object \(options\.linter\) must be provided/);
    });

    it('should generate code and call linter.verifyAndFix', function () {
        const options = {
            ...defaultOptions,
            count: 2
        };
        defaultLinter.verifyAndFix.returns({
            fixed: false,
            messages: []
        });

        fuzz(options);

        assert.strictEqual(defaultOptions.codeGenerator.callCount, 2);
        assert.strictEqual(defaultLinter.verifyAndFix.callCount, 2);
        assert.strictEqual(defaultOptions.progressCallback.callCount, 2);
    });

    it('should handle linter.verifyAndFix throwing an error', function () {
        const options = {
            ...defaultOptions,
            count: 1
        };
        defaultLinter.verifyAndFix.throws(new Error('Test Error'));

        const result = fuzz(options);

        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].type, 'crash');
        assert.strictEqual(result[0].error.indexOf('Test Error') >= 0, true);
    });

    it('should handle messages with a fatal error during autofix', function () {
        const options = {
            ...defaultOptions,
            count: 1
        };
        defaultLinter.verifyAndFix.returns({
            fixed: true,
            messages: [{
                fatal: true
            }]
        });

        const result = fuzz(options);

        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].type, 'autofix');
    });

    it('should not push a problem if no errors occur', function () {
        const options = {
            ...defaultOptions,
            count: 1
        };
        defaultLinter.verifyAndFix.returns({
            fixed: false,
            messages: []
        });

        const result = fuzz(options);

        assert.strictEqual(result.length, 0);
    });

    // Edge cases

    it('should handle empty input', function () {
        const options = {
            ...defaultOptions,
            codeGenerator: sinon.stub().returns('')
        };
        defaultLinter.verifyAndFix.returns({
            fixed: false,
            messages: []
        });

        const result = fuzz(options);

        assert.strictEqual(result.length, 0);
    });

    it('should handle non-standard input types gracefully', function () {
        const options = {
            ...defaultOptions,
            codeGenerator: sinon.stub().returns(null)
        };
        defaultLinter.verifyAndFix.throws(new Error('Unexpected input'));

        const result = fuzz(options);

        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].type, 'crash');
    });
});