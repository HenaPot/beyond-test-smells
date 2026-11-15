// Import necessary modules
const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the specified file
const jasmine = require('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js');

// Mock of jasmine environment
const mockJasmineEnv = {
    afterEachFunctions: [],
    afterEach: function(fn) {
        if (typeof fn !== 'function') {
            throw new TypeError('afterEachFunction must be a function');
        }
        this.afterEachFunctions.push(fn);
    }
};

describe('jasmine.afterEach functionality', function() {
    // Hook to replace the real jasmine environment with a mock
    beforeEach(function() {
        jasmine.getEnv = function() {
            return mockJasmineEnv;
        };
        mockJasmineEnv.afterEachFunctions = []; // Reset before each test
    });

    it('should add the afterEachFunction to jasmine environment', function() {
        const testFunction = function() { console.log('After each executed'); };
        jasmine.afterEach(testFunction);
        assert.strictEqual(mockJasmineEnv.afterEachFunctions.length, 1);
        assert.strictEqual(mockJasmineEnv.afterEachFunctions[0], testFunction);
    });

    it('should throw a TypeError if afterEachFunction is not a function', function() {
        assert.throws(() => {
            jasmine.afterEach(null);
        }, TypeError);

        assert.throws(() => {
            jasmine.afterEach(undefined);
        }, TypeError);

        assert.throws(() => {
            jasmine.afterEach(42);
        }, TypeError);

        assert.throws(() => {
            jasmine.afterEach("not a function");
        }, TypeError);

        assert.throws(() => {
            jasmine.afterEach({});
        }, TypeError);

        assert.throws(() => {
            jasmine.afterEach([]);
        }, TypeError);
    });

    it('should handle multiple afterEachFunctions being added', function() {
        const fn1 = function() { console.log('After each 1'); };
        const fn2 = function() { console.log('After each 2'); };
        jasmine.afterEach(fn1);
        jasmine.afterEach(fn2);

        assert.strictEqual(mockJasmineEnv.afterEachFunctions.length, 2);
        assert.strictEqual(mockJasmineEnv.afterEachFunctions[0], fn1);
        assert.strictEqual(mockJasmineEnv.afterEachFunctions[1], fn2);
    });
});