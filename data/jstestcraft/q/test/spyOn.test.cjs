// Import necessary modules
const assert = require('assert');
const path = require('path');

// Assuming the function is exported as a default or named function, adapt import accordingly
const spyOnFunction = require('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js');

describe('spyOnFunction', function() {
    
    let backupJasmineEnv, jasmineMock;
    
    beforeEach(function() {
        // Mock jasmine environment
        jasmineMock = {
            getEnv: () => ({
                currentSpec: {
                    spyOn: (obj, methodName) => {
                        if (!obj || typeof methodName !== 'string') {
                            throw new Error('Invalid parameters');
                        }
                        if (!obj[methodName] || typeof obj[methodName] !== 'function') {
                            throw new Error(`Method ${methodName} does not exist`);
                        }
                        return `Spying on ${methodName}`;
                    }
                }
            })
        };
        
        // Backup the original jasmine environment
        backupJasmineEnv = global.jasmine;
        global.jasmine = jasmineMock;
    });

    afterEach(function() {
        // Restore the original jasmine environment
        global.jasmine = backupJasmineEnv;
    });

    it('should spy on a method successfully for valid inputs', function() {
        const obj = {
            methodA: function() {}
        };
        const result = spyOnFunction(obj, 'methodA');
        assert.strictEqual(result, 'Spying on methodA');
    });

    it('should throw an error if the object is null', function() {
        assert.throws(() => {
            spyOnFunction(null, 'methodA');
        }, /Invalid parameters/);
    });

    it('should throw an error if the method name is not a string', function() {
        const obj = {
            methodA: function() {}
        };
        assert.throws(() => {
            spyOnFunction(obj, 123);
        }, /Invalid parameters/);
    });

    it('should throw an error if the method does not exist', function() {
        const obj = {};
        assert.throws(() => {
            spyOnFunction(obj, 'methodA');
        }, /Method methodA does not exist/);
    });

    it('should throw an error if the specified method is not a function', function() {
        const obj = {
            methodA: 123
        };
        assert.throws(() => {
            spyOnFunction(obj, 'methodA');
        }, /Method methodA does not exist/);
    });
});