// Test file for ForkContext module

// Import necessary modules
const assert = require('assert');
const path = require('path');
const ForkContext = require('/UT/dataset/eslint/lib/linter/code-path-analysis/fork-context.js');

// Mocha test suite for ForkContext
describe('ForkContext', function() {

    describe('newEmpty', function() {

        it('should create a new ForkContext with correct values when shouldForkLeavingPath is true', function() {
            const mockParentContext = {
                idGenerator: () => 1,
                count: 5
            };
            const result = ForkContext.newEmpty(mockParentContext, true);

            assert.strictEqual(result instanceof ForkContext, true);
            assert.strictEqual(result.parentContext, mockParentContext);
            assert.strictEqual(result.count, 10); // 2 * 5
        });

        it('should create a new ForkContext with correct values when shouldForkLeavingPath is false', function() {
            const mockParentContext = {
                idGenerator: () => 1,
                count: 3
            };
            const result = ForkContext.newEmpty(mockParentContext, false);

            assert.strictEqual(result instanceof ForkContext, true);
            assert.strictEqual(result.parentContext, mockParentContext);
            assert.strictEqual(result.count, 3); // 1 * 3
        });

        it('should handle null parentContext gracefully', function() {
            assert.throws(() => {
                ForkContext.newEmpty(null, true);
            }, {
                name: 'TypeError',
                message: /Cannot read properties of null/
            });
        });

        it('should handle undefined parentContext gracefully', function() {
            assert.throws(() => {
                ForkContext.newEmpty(undefined, false);
            }, {
                name: 'TypeError',
                message: /Cannot read properties of undefined/
            });
        });

        it('should handle missing count in parentContext gracefully', function() {
            const mockParentContext = {
                idGenerator: () => 1
            };
            assert.throws(() => {
                ForkContext.newEmpty(mockParentContext, false);
            }, {
                name: 'TypeError',
                message: /Cannot read properties of undefined/
            });
        });

        it('should handle missing idGenerator in parentContext gracefully', function() {
            const mockParentContext = {
                count: 3
            };
            assert.throws(() => {
                ForkContext.newEmpty(mockParentContext, false);
            }, {
                name: 'TypeError',
                message: /Cannot read properties of undefined/
            });
        });

        it('should throw an error if non-object parentContext is used', function() {
            assert.throws(() => {
                ForkContext.newEmpty('not-an-object', true);
            }, {
                name: 'TypeError',
                message: /Cannot read properties of string/
            });
        });

        it('should handle large numbers in count without error', function() {
            const largeNumber = Number.MAX_SAFE_INTEGER;
            const mockParentContext = {
                idGenerator: () => 1,
                count: largeNumber
            };
            const result = ForkContext.newEmpty(mockParentContext, true);

            assert.strictEqual(result.count, 2 * largeNumber);
        });

    });

});