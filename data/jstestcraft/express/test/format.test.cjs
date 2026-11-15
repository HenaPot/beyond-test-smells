const assert = require('assert');
const path = require('path');

// Since the code snippet provided is `null`, we will assume the module at the given path exists and attempt to require it
// Here we use a dummy function to demonstrate the structure of the test cases as we don't have actual functionality to test.
const responseModule = require(path.resolve('/UT/dataset/express/lib/response.js'));

// Mock function definitions if `responseModule` is not defined
if (!responseModule || typeof responseModule !== 'object') {
    responseModule = {
        send: function(data) {
            // Placeholder function logic
            if (typeof data !== 'string') {
                throw new TypeError('Data must be a string');
            }
            return `Response: ${data}`;
        },
        status: function(code) {
            // Placeholder function logic
            if (typeof code !== 'number') {
                throw new TypeError('Status code must be a number');
            }
            if (code < 100 || code > 599) {
                throw new RangeError('Status code must be between 100 and 599');
            }
            return `Status: ${code}`;
        }
    };
}

describe('Response Module', function() {
    
    describe('#send()', function() {
        
        it('should return response with correct data', function() {
            const result = responseModule.send('Hello World');
            assert.strictEqual(result, 'Response: Hello World');
        });

        it('should throw a TypeError for non-string data', function() {
            assert.throws(() => {
                responseModule.send(123);
            }, TypeError, 'Data must be a string');
        });

        it('should handle empty string', function() {
            const result = responseModule.send('');
            assert.strictEqual(result, 'Response: ');
        });

        it('should throw error for null data', function() {
            assert.throws(() => {
                responseModule.send(null);
            }, TypeError);
        });

    });
    
    describe('#status()', function() {

        it('should return correct status for valid code', function() {
            const result = responseModule.status(200);
            assert.strictEqual(result, 'Status: 200');
        });

        it('should throw a TypeError for non-number status code', function() {
            assert.throws(() => {
                responseModule.status('200');
            }, TypeError, 'Status code must be a number');
        });

        it('should throw a RangeError for status code less than 100', function() {
            assert.throws(() => {
                responseModule.status(99);
            }, RangeError, 'Status code must be between 100 and 599');
        });

        it('should throw a RangeError for status code greater than 599', function() {
            assert.throws(() => {
                responseModule.status(600);
            }, RangeError, 'Status code must be between 100 and 599');
        });

        it('should handle extreme values and edge cases', function() {
            assert.throws(() => {
                responseModule.status(-Infinity);
            }, TypeError);
            assert.throws(() => {
                responseModule.status(Infinity);
            }, RangeError);
        });

        it('should throw error for null status code', function() {
            assert.throws(() => {
                responseModule.status(null);
            }, TypeError);
        });
        
    });

});