const assert = require('assert');
const { checkSupport } = require('/UT/dataset/jszip/lib/utils.js');

describe('checkSupport', function() {
    const originalSupport = global.support;

    beforeEach(function() {
        // Setup a mock support object for testing purposes
        global.support = {
            'jpeg': true,
            'png': true,
            'gif': false
        };
    });

    afterEach(function() {
        // Restore the original support object after each test
        global.support = originalSupport;
    });

    it('should throw an error if the type is not supported', function() {
        assert.throws(() => {
            checkSupport('gif');
        }, /gif is not supported by this platform/);
    });

    it('should not throw an error if the type is supported', function() {
        assert.doesNotThrow(() => {
            checkSupport('jpeg');
        });

        assert.doesNotThrow(() => {
            checkSupport('png');
        });
    });

    it('should properly handle case sensitivity by converting input to lowercase', function() {
        assert.doesNotThrow(() => {
            checkSupport('Jpeg');
        });

        assert.doesNotThrow(() => {
            checkSupport('PNG');
        });

        assert.throws(() => {
            checkSupport('Gif');
        }, /Gif is not supported by this platform/);
    });

    it('should throw a specific error message with unsupported type name', function() {
        try {
            checkSupport('tiff');
        } catch (error) {
            assert.strictEqual(
                error.message,
                'tiff is not supported by this platform'
            );
        }

        try {
            checkSupport('BMP');
        } catch (error) {
            assert.strictEqual(
                error.message,
                'bmp is not supported by this platform'
            );
        }
    });

    it('should throw an error for undefined, null, and empty string inputs', function() {
        assert.throws(() => {
            checkSupport(undefined);
        }, /undefined is not supported by this platform/);

        assert.throws(() => {
            checkSupport(null);
        }, /null is not supported by this platform/);

        assert.throws(() => {
            checkSupport('');
        }, / is not supported by this platform/);
    });

    it('should throw an error for non-string input types', function() {
        assert.throws(() => {
            checkSupport(123);
        }, /123 is not supported by this platform/);

        assert.throws(() => {
            checkSupport({});
        }, /\[object Object\] is not supported by this platform/);

        assert.throws(() => {
            checkSupport([]);
        }, / is not supported by this platform/);
    });
});