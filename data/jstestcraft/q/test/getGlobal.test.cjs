// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Importing the function to be tested
const getGlobal = require(path.resolve('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js')).getGlobal;

// Mocha test suite
describe('getGlobal Function', function () {
    
    it('should return the global object in non-strict mode', function () {
        // The global object in Node.js is global. In a browser, it would be window.
        assert.strictEqual(getGlobal(), global);
    });

    it('should not throw an error in strict mode', function () {
        "use strict";
        assert.doesNotThrow(() => getGlobal());
    });

    it('should return undefined in strict mode', function () {
        "use strict";
        assert.strictEqual(getGlobal(), undefined);
    });

    it('should not be affected by the context it is called in', function () {
        const obj = {
            getGlobal
        };
        assert.strictEqual(obj.getGlobal(), global);
    });

    it('should work as expected when bound to different contexts', function () {
        const obj = {};
        const boundGetGlobal = getGlobal.bind(obj);
        assert.strictEqual(boundGetGlobal(), global);
    });

    it('should handle being invoked as a method of an object', function () {
        const obj = {
            method: getGlobal
        };
        assert.strictEqual(obj.method(), global);
    });

    it('should behave correctly even when called with call/apply', function () {
        assert.strictEqual(getGlobal.call(null), global);
        assert.strictEqual(getGlobal.apply({}), global);
    });

});