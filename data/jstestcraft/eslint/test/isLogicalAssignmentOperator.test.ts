// Test file: /UT/dataset/eslint/test/utils/ast-utils.test.js

const assert = require('assert');
const { isLogicalAssignmentOperator } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

// Mocking the set of logical assignment operators
const LOGICAL_ASSIGNMENT_OPERATORS = new Set(['&&=', '||=', '??=']);

describe('isLogicalAssignmentOperator', function () {

    // Test valid operators
    it('should return true for valid logical assignment operators', function () {
        LOGICAL_ASSIGNMENT_OPERATORS.forEach(operator => {
            assert.strictEqual(isLogicalAssignmentOperator(operator), true);
        });
    });

    // Test invalid operators
    it('should return false for invalid logical assignment operators', function () {
        const invalidOperators = ['', '=', '==', '===', '&=', '|=', '?='];
        invalidOperators.forEach(operator => {
            assert.strictEqual(isLogicalAssignmentOperator(operator), false);
        });
    });

    // Test edge cases
    it('should return false for null, undefined, and other falsy values', function () {
        assert.strictEqual(isLogicalAssignmentOperator(null), false);
        assert.strictEqual(isLogicalAssignmentOperator(undefined), false);
        assert.strictEqual(isLogicalAssignmentOperator(false), false);
        assert.strictEqual(isLogicalAssignmentOperator(0), false);
        assert.strictEqual(isLogicalAssignmentOperator(NaN), false);
    });

    it('should return false for non-string inputs', function () {
        assert.strictEqual(isLogicalAssignmentOperator(123), false);
        assert.strictEqual(isLogicalAssignmentOperator({}), false);
        assert.strictEqual(isLogicalAssignmentOperator([]), false);
        assert.strictEqual(isLogicalAssignmentOperator(function() {}), false);
    });

    // Test boundary cases
    it('should handle very large string inputs without error', function () {
        const largeInput = 'a'.repeat(10000);
        assert.strictEqual(isLogicalAssignmentOperator(largeInput), false);
    });

    // Ensuring no errors are thrown
    it('should not throw an error for any input', function () {
        const inputs = [null, undefined, false, 0, NaN, '', 'abc', {}, [], function() {}, '&&=', 'a'.repeat(10000)];
        inputs.forEach(input => {
            assert.doesNotThrow(() => isLogicalAssignmentOperator(input));
        });
    });
});