const assert = require('assert');
const { getShorthandName } = require('/UT/dataset/eslint/lib/shared/naming');

describe('getShorthandName', () => {
    // Test: fullname starts with "@" and matches the first regex pattern
    it('should return the namespace when fullname is an exact "@namespace/prefix"', () => {
        const result = getShorthandName('@namespace/prefix', 'prefix');
        assert.strictEqual(result, '@namespace');
    });

    // Test: fullname starts with "@" and matches the second regex pattern
    it('should return the namespace with the suffix when fullname is "@namespace/prefix-suffix"', () => {
        const result = getShorthandName('@namespace/prefix-suffix', 'prefix');
        assert.strictEqual(result, '@namespace/suffix');
    });

    // Test: fullname starts with "@" but does not match any pattern
    it('should return fullname unchanged when no pattern matches for namespaced fullname', () => {
        const result = getShorthandName('@namespace/otherprefix-suffix', 'prefix');
        assert.strictEqual(result, '@namespace/otherprefix-suffix');
    });

    // Test: fullname does not start with "@" and matches the prefix pattern
    it('should return fullname without the prefix when fullname starts with "prefix-"', () => {
        const result = getShorthandName('prefix-suffix', 'prefix');
        assert.strictEqual(result, 'suffix');
    });

    // Test: fullname does not start with "@" and does not match any pattern
    it('should return fullname unchanged when no pattern matches for non-namespaced fullname', () => {
        const result = getShorthandName('anotherprefix-suffix', 'prefix');
        assert.strictEqual(result, 'anotherprefix-suffix');
    });

    // Edge Case: fullname is an empty string
    it('should return an empty string when fullname is empty', () => {
        const result = getShorthandName('', 'prefix');
        assert.strictEqual(result, '');
    });

    // Edge Case: prefix is an empty string
    it('should return fullname unchanged when prefix is empty', () => {
        const result = getShorthandName('anything', '');
        assert.strictEqual(result, 'anything');
    });

    // Edge Case: fullname is null
    it('should throw TypeError when fullname is null', () => {
        assert.throws(() => getShorthandName(null, 'prefix'), {
            name: 'TypeError',
            message: "Cannot read properties of null (reading '0')"
        });
    });

    // Edge Case: prefix is null
    it('should handle null prefix by returning the fullname directly', () => {
        const result = getShorthandName('prefix-suffix', null);
        assert.strictEqual(result, 'prefix-suffix');
    });

    // Edge Case: fullname starts with "@" but prefix is not specified
    it('should return fullname unchanged when prefix is not specified', () => {
        const result = getShorthandName('@namespace/prefix-suffix', null);
        assert.strictEqual(result, '@namespace/prefix-suffix');
    });

    // Edge Case: fullname contains path traversal sequences
    it('should handle path traversal sequences by returning fullname unchanged', () => {
        const result = getShorthandName('../prefix-suffix', 'prefix');
        assert.strictEqual(result, '../prefix-suffix');
    });

    // Edge Case: Infinity prefix
    it('should return fullname unchanged when prefix is Infinity', () => {
        const result = getShorthandName('prefix-suffix', Infinity);
        assert.strictEqual(result, 'prefix-suffix');
    });

    // Edge Case: Large prefix
    it('should return fullname unchanged when prefix is a very large number', () => {
        const result = getShorthandName('prefix-suffix', 1e+308);
        assert.strictEqual(result, 'prefix-suffix');
    });
});