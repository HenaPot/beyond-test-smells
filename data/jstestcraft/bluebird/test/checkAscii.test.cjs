// Import necessary modules
const assert = require('assert');
const path = require('path');
const { checkAscii } = require('/UT/dataset/bluebird/tools/utils.js');

// Mock any external dependencies
function noStackError(message) {
    const error = new Error(message);
    // Customize the error object if necessary
    error.stack = null;
    return error;
}

// Define a regex to simulate the 'notAscii' variable
const notAscii = /[^\x00-\x7F]/;

// Test suite for checkAscii function
describe('checkAscii', function() {

    it('should throw an error for non-ASCII characters in contents', function() {
        const fileName = 'testFile.txt';
        const contents = 'Hello, World!\nThis is a test with non-ascii character: ñ';
        
        assert.throws(() => {
            checkAscii(fileName, contents);
        }, error => {
            assert(error instanceof Error);
            assert.ok(error.message.includes('contains an illegal character'));
            return true;
        });
    });

    it('should not throw an error for ASCII-only contents', function() {
        const fileName = 'testFile.txt';
        const contents = 'Hello, World!\nThis is a test with only ASCII characters.';

        assert.doesNotThrow(() => {
            checkAscii(fileName, contents);
        });
    });

    it('should throw the correct error message for non-ASCII characters', function() {
        const fileName = 'testFile.txt';
        const contents = 'Hello, World!\nThis is a test with non-ascii character: ñ';

        const expectedError = noStackError("The file " + path.join(process.cwd(), "src", fileName) + "\ncontains an illegal character: ñ (U+00F1) on line 2 at column 44");

        assert.throws(() => {
            checkAscii(fileName, contents);
        }, error => {
            assert.strictEqual(error.message, expectedError.message);
            return true;
        });
    });

    it('should handle empty contents without throwing', function() {
        const fileName = 'emptyFile.txt';
        const contents = '';

        assert.doesNotThrow(() => {
            checkAscii(fileName, contents);
        });
    });

    it('should handle null contents gracefully', function() {
        const fileName = 'nullFile.txt';
        const contents = null;

        assert.throws(() => {
            checkAscii(fileName, contents);
        }, error => {
            assert(error instanceof TypeError);
            assert.ok(error.message.includes('Cannot read property'));
            return true;
        });
    });

    it('should handle undefined contents gracefully', function() {
        const fileName = 'undefinedFile.txt';
        const contents = undefined;

        assert.throws(() => {
            checkAscii(fileName, contents);
        }, error => {
            assert(error instanceof TypeError);
            assert.ok(error.message.includes('Cannot read property'));
            return true;
        });
    });

    it('should throw proper error for very large input with non-ASCII', function() {
        const fileName = 'largeFile.txt';
        const contents = 'A'.repeat(1000000) + 'ñ';

        assert.throws(() => {
            checkAscii(fileName, contents);
        }, error => {
            assert(error instanceof Error);
            assert.ok(error.message.includes('contains an illegal character'));
            return true;
        });
    });

    it('should not throw for ASCII character at boundary', function() {
        const fileName = 'boundaryFile.txt';
        const contents = 'A'.repeat(65535); // Boundary condition

        assert.doesNotThrow(() => {
            checkAscii(fileName, contents);
        });
    });
});