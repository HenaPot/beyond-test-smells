const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { thrower } = require(path.resolve('/UT/dataset/bluebird/src/util.js'));

describe('thrower', function() {
    it('should throw the provided error object', function() {
        const error = new Error('Test error');
        assert.throws(() => thrower(error), {
            name: 'Error',
            message: 'Test error'
        });
    });

    it('should throw the provided string as error', function() {
        const errorStr = 'Test error string';
        assert.throws(() => thrower(errorStr), {
            name: 'Error',
            message: errorStr
        });
    });

    it('should throw null as an error', function() {
        assert.throws(() => thrower(null), {
            name: 'Error',
            message: null
        });
    });

    it('should throw undefined as an error', function() {
        assert.throws(() => thrower(undefined), {
            name: 'Error',
            message: undefined
        });
    });

    it('should throw a number as an error', function() {
        const errorNum = 42;
        assert.throws(() => thrower(errorNum), {
            name: 'Error',
            message: errorNum
        });
    });

    it('should throw an object as an error', function() {
        const errorObj = { message: 'Object error' };
        assert.throws(() => thrower(errorObj), {
            name: 'Error',
            message: errorObj
        });
    });

    it('should throw an array as an error', function() {
        const errorArray = [1, 2, 3];
        assert.throws(() => thrower(errorArray), {
            name: 'Error',
            message: errorArray
        });
    });

    it('should throw NaN as an error', function() {
        assert.throws(() => thrower(NaN), {
            name: 'Error',
            message: NaN
        });
    });

    it('should throw Infinity as an error', function() {
        assert.throws(() => thrower(Infinity), {
            name: 'Error',
            message: Infinity
        });
    });

    it('should throw -Infinity as an error', function() {
        assert.throws(() => thrower(-Infinity), {
            name: 'Error',
            message: -Infinity
        });
    });

    it('should throw a boolean true as an error', function() {
        assert.throws(() => thrower(true), {
            name: 'Error',
            message: true
        });
    });

    it('should throw a boolean false as an error', function() {
        assert.throws(() => thrower(false), {
            name: 'Error',
            message: false
        });
    });
});