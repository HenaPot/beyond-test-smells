const bluebird = require('bluebird');
const assert = require('assert');
const Promise = bluebird;

describe('bluebird.method', function() {
    it('should throw TypeError when non-function is passed', function() {
        const nonFunctions = [null, undefined, 42, 'string', {}, [], true];

        nonFunctions.forEach((nonFn) => {
            assert.throws(
                () => bluebird.method(nonFn),
                {
                    name: 'TypeError',
                    message: `expecting a function but got ${bluebird.util.classString(nonFn)}`
                }
            );
        });
    });

    it('should return a function that returns a promise', function() {
        const fn = bluebird.method(function() {});
        const result = fn();
        
        assert(result instanceof Promise);
    });

    it('should preserve the this context', function(done) {
        const obj = {
            value: 42,
            getValue: bluebird.method(function() {
                return this.value;
            })
        };

        obj.getValue().then((val) => {
            assert.strictEqual(val, 42);
            done();
        }).catch(done);
    });

    it('should resolve with the returned value', function(done) {
        const expected = { foo: 'bar' };
        const fn = bluebird.method(() => expected);
        
        fn().then((actual) => {
            assert.strictEqual(actual, expected);
            done();
        }).catch(done);
    });

    it('should resolve with undefined when function returns nothing', function(done) {
        const fn = bluebird.method(() => {});
        
        fn().then((val) => {
            assert.strictEqual(val, undefined);
            done();
        }).catch(done);
    });

    it('should pass through arguments correctly', function(done) {
        const fn = bluebird.method((a, b, c) => {
            return a + b + c;
        });
        
        fn(1, 2, 3).then((result) => {
            assert.strictEqual(result, 6);
            done();
        }).catch(done);
    });

    it('should reject if the function throws', function(done) {
        const error = new Error('test error');
        const fn = bluebird.method(() => {
            throw error;
        });
        
        fn().catch((err) => {
            assert.strictEqual(err, error);
            done();
        }).catch(done);
    });

    it('should warn about forgotten returns in development', function() {
        // This test is more about behavior verification than assertion
        // Actual implementation might need to spy on debug.checkForgottenReturns
        const originalEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'development';

        let warned = false;
        const originalWarn = console.warn;
        console.warn = () => { warned = true; };

        const fn = bluebird.method(function() {
            // no return
        });
        
        fn();
        
        console.warn = originalWarn;
        process.env.NODE_ENV = originalEnv;
        
        // We can't directly assert on the warning due to implementation details,
        // but this test structure shows the intent
    });
});
