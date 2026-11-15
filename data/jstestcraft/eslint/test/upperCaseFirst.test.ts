// Import the assert module for assertions
const assert = require('assert');
// Import the function to be tested
const { upperCaseFirst } = require('/UT/dataset/eslint/lib/shared/string-utils.js');

// Mocha test suite
describe('upperCaseFirst', () => {
    
    // Test: String with one character should return an upper case character
    it('should capitalize a single lowercase letter', () => {
        assert.strictEqual(upperCaseFirst('a'), 'A');
    });

    // Test: String with one upper case character remains unchanged
    it('should return a single uppercase letter unchanged', () => {
        assert.strictEqual(upperCaseFirst('A'), 'A');
    });

    // Test: Long string capitalization
    it('should capitalize the first letter of a string', () => {
        assert.strictEqual(upperCaseFirst('hello'), 'Hello');
    });

    // Test: Already capitalized string remains unchanged
    it('should leave already capitalized strings unchanged', () => {
        assert.strictEqual(upperCaseFirst('Hello'), 'Hello');
    });

    // Test: Empty string should return an empty string
    it('should return an empty string when input is an empty string', () => {
        assert.strictEqual(upperCaseFirst(''), '');
    });

    // Test: String with leading numbers
    it('should return the same string when it starts with a number', () => {
        assert.strictEqual(upperCaseFirst('123abc'), '123abc');
    });

    // Test: String with special character at the start gets unchanged
    it('should return the same string when it starts with a special character', () => {
        assert.strictEqual(upperCaseFirst('#hashtag'), '#hashtag');
    });

    // Test: Null input should throw a TypeError
    it('should throw TypeError when input is null', () => {
        assert.throws(() => { upperCaseFirst(null); }, TypeError);
    });

    // Test: Undefined input should throw a TypeError
    it('should throw TypeError when input is undefined', () => {
        assert.throws(() => { upperCaseFirst(undefined); }, TypeError);
    });

    // Test: Non-string input like a number should throw a TypeError
    it('should throw TypeError when input is a number', () => {
        assert.throws(() => { upperCaseFirst(123); }, TypeError);
    });

    // Test: Non-string input like an object should throw a TypeError
    it('should throw TypeError when input is an object', () => {
        assert.throws(() => { upperCaseFirst({}); }, TypeError);
    });

    // Test: Non-string input like an array should throw a TypeError
    it('should throw TypeError when input is an array', () => {
        assert.throws(() => { upperCaseFirst([]); }, TypeError);
    });

    // Test: Input that's a boolean should throw a TypeError
    it('should throw TypeError when input is a boolean', () => {
        assert.throws(() => { upperCaseFirst(true); }, TypeError);
    });
});