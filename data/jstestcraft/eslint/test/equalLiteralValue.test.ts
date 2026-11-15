// Import necessary modules and functions
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { equalLiteralValue } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('equalLiteralValue', function() {
    // Test cases for RegExp literals
    describe('RegExp literals', function() {
        it('should return true for identical RegExp literals', function() {
            const left = { regex: { pattern: 'abc', flags: 'i' } };
            const right = { regex: { pattern: 'abc', flags: 'i' } };
            assert.strictEqual(equalLiteralValue(left, right), true);
        });

        it('should return false for different RegExp patterns', function() {
            const left = { regex: { pattern: 'abc', flags: 'i' } };
            const right = { regex: { pattern: 'def', flags: 'i' } };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });

        it('should return false for different RegExp flags', function() {
            const left = { regex: { pattern: 'abc', flags: 'i' } };
            const right = { regex: { pattern: 'abc', flags: 'g' } };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });

        it('should return false if one side is not a RegExp literal', function() {
            const left = { regex: { pattern: 'abc', flags: 'i' } };
            const right = { value: 'abc' };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });
    });

    // Test cases for BigInt literals
    describe('BigInt literals', function() {
        it('should return true for identical BigInt literals', function() {
            const left = { bigint: '123' };
            const right = { bigint: '123' };
            assert.strictEqual(equalLiteralValue(left, right), true);
        });

        it('should return false for different BigInt literals', function() {
            const left = { bigint: '123' };
            const right = { bigint: '456' };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });

        it('should return false if one side is not a BigInt literal', function() {
            const left = { bigint: '123' };
            const right = { value: '123' };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });
    });

    // Test cases for regular literals
    describe('Regular literals', function() {
        it('should return true for identical values', function() {
            const left = { value: 'test' };
            const right = { value: 'test' };
            assert.strictEqual(equalLiteralValue(left, right), true);
        });

        it('should return false for different values', function() {
            const left = { value: 'test' };
            const right = { value: 'different' };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });

        it('should return false if one side is null or undefined', function() {
            const left = { value: null };
            const right = { value: 'test' };
            assert.strictEqual(equalLiteralValue(left, right), false);

            const leftUndefined = { value: undefined };
            assert.strictEqual(equalLiteralValue(leftUndefined, right), false);
        });
    });

    // Edge case testing
    describe('Edge cases', function() {
        it('should handle empty objects', function() {
            const left = {};
            const right = {};
            assert.strictEqual(equalLiteralValue(left, right), true);
        });

        it('should handle mismatched property types', function() {
            const left = { value: '123' };
            const right = { bigint: '123' };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });

        it('should handle NaN values', function() {
            const left = { value: NaN };
            const right = { value: NaN };
            assert.strictEqual(equalLiteralValue(left, right), false);
        });
    });
});