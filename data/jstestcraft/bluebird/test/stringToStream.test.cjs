// Import required modules
const assert = require('assert');
const { Readable } = require('stream');
const path = require('path');

// Import the function to be tested
const { stringToStream } = require('/UT/dataset/bluebird/tools/utils.js');

describe('stringToStream', function() {
    
    it('should return a Readable stream for a valid string input', function(done) {
        const input = 'Hello, World!';
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, input);
            done();
        });
    });

    it('should handle empty string input correctly', function(done) {
        const input = '';
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, input);
            done();
        });
    });

    it('should handle null input by converting it to "null"', function(done) {
        const input = null;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, 'null');
            done();
        });
    });

    it('should handle undefined input by converting it to "undefined"', function(done) {
        const input = undefined;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, 'undefined');
            done();
        });
    });

    it('should handle numeric input by converting it to a string', function(done) {
        const input = 12345;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, String(input));
            done();
        });
    });

    it('should handle NaN input by converting it to "NaN"', function(done) {
        const input = NaN;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, 'NaN');
            done();
        });
    });

    it('should handle Infinity input by converting it to "Infinity"', function(done) {
        const input = Infinity;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, 'Infinity');
            done();
        });
    });

    it('should handle -Infinity input by converting it to "-Infinity"', function(done) {
        const input = -Infinity;
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, '-Infinity');
            done();
        });
    });

    it('should handle objects by converting them to a string representation', function(done) {
        const input = { key: 'value' };
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, '[object Object]');
            done();
        });
    });

    it('should handle arrays by converting them to a string representation', function(done) {
        const input = [1, 2, 3];
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, input.toString());
            done();
        });
    });

    it('should convert functions to their string representation', function(done) {
        const input = function() { return 'test'; };
        const stream = stringToStream(input);

        assert(stream instanceof Readable, 'Output should be an instance of Readable stream');
        
        let result = '';
        stream.on('data', chunk => result += chunk);
        stream.on('end', () => {
            assert.strictEqual(result, input.toString());
            done();
        });
    });
});