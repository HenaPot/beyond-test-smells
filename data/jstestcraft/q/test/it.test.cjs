const assert = require('assert');
const jasmine = require('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js');

describe('Jasmine it function wrapper', function() {
    const itWrapper = require('/UT/dataset/q/spec/lib/jasmine-1.2.0/jasmine.js');

    it('should execute the function provided', function(done) {
        let executionFlag = false;
        const testFunc = () => { executionFlag = true; };

        itWrapper('test description', () => {
            testFunc();
            assert.strictEqual(executionFlag, true);
            done();
        });
    });

    it('should handle an asynchronous function', async function() {
        let executionFlag = false;
        const testFunc = async () => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    executionFlag = true;
                    resolve();
                }, 100);
            });
        };

        await itWrapper('async test', async () => {
            await testFunc();
            assert.strictEqual(executionFlag, true);
        });
    });

    it('should throw an error if function throws', function(done) {
        const errorFunc = () => { throw new Error('Test Error'); };

        try {
            itWrapper('error test', () => {
                errorFunc();
            });
        } catch (error) {
            assert.strictEqual(error.message, 'Test Error');
            done();
        }
    });

    it('should handle a null description gracefully', function(done) {
        const testFunc = () => {};

        try {
            itWrapper(null, () => {
                testFunc();
                done();
            });
        } catch (error) {
            assert.fail('Function should not throw an error with a null description');
        }
    });

    it('should handle a null function gracefully', function() {
        try {
            itWrapper('null function test', null);
            assert.fail('Function should throw an error when function is null');
        } catch (error) {
            assert.strictEqual(error.message, 'Test is missing a callback function');
        }
    });

    it('should handle undefined function gracefully', function() {
        try {
            itWrapper('undefined function test', undefined);
            assert.fail('Function should throw an error when function is undefined');
        } catch (error) {
            assert.strictEqual(error.message, 'Test is missing a callback function');
        }
    });
});