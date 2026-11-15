const assert = require('assert');
const path = require('path');
const { interpolate } = require('/UT/dataset/eslint/lib/linter/interpolate.js');

// Mock function for getPlaceholderMatcher
function getPlaceholderMatcher() {
    return /{{\s*(\w+)\s*}}/g;
}

describe('interpolate', function() {
    it('should return the original text if data is null', function() {
        const result = interpolate('Hello {{name}}!', null);
        assert.strictEqual(result, 'Hello {{name}}!');
    });

    it('should return the original text if data is undefined', function() {
        const result = interpolate('Hello {{name}}!', undefined);
        assert.strictEqual(result, 'Hello {{name}}!');
    });

    it('should replace placeholders with corresponding data values', function() {
        const result = interpolate('Hello {{name}}!', { name: 'World' });
        assert.strictEqual(result, 'Hello World!');
    });

    it('should not replace placeholders if key does not exist in data', function() {
        const result = interpolate('Hello {{name}}!', { age: 30 });
        assert.strictEqual(result, 'Hello {{name}}!');
    });

    it('should replace multiple placeholders with corresponding values', function() {
        const result = interpolate('User: {{username}}, Age: {{age}}', { username: 'JohnDoe', age: 30 });
        assert.strictEqual(result, 'User: JohnDoe, Age: 30');
    });

    it('should not modify text if there are no placeholders', function() {
        const result = interpolate('Hello World!', { name: 'John' });
        assert.strictEqual(result, 'Hello World!');
    });

    it('should handle empty string as text', function() {
        const result = interpolate('', { name: 'John' });
        assert.strictEqual(result, '');
    });

    it('should handle empty data object', function() {
        const result = interpolate('Hello {{name}}!', {});
        assert.strictEqual(result, 'Hello {{name}}!');
    });

    it('should preserve whitespace around placeholders', function() {
        const result = interpolate('Hello {{   name   }}!', { name: 'World' });
        assert.strictEqual(result, 'Hello World!');
    });

    it('should handle non-string values in data', function() {
        const result = interpolate('Count: {{count}}', { count: 42 });
        assert.strictEqual(result, 'Count: 42');
    });

    it('should handle special characters in placeholders', function() {
        const result = interpolate('Special: {{special}}', { special: '@#$%' });
        assert.strictEqual(result, 'Special: @#$%');
    });

    it('should handle very large text input without replacements', function() {
        const largeText = 'a'.repeat(10000);
        const result = interpolate(largeText, { key: 'value' });
        assert.strictEqual(result, largeText);
    });

    it('should handle very large data objects', function() {
        const data = {};
        for (let i = 0; i < 1000; i++) {
            data[`key${i}`] = `value${i}`;
        }
        const result = interpolate('Value: {{key999}}', data);
        assert.strictEqual(result, 'Value: value999');
    });

    it('should not crash with NaN, Infinity, or non-string data keys', function() {
        const result = interpolate('Values: {{nan}}, {{inf}}, {{nonString}}', {
            nan: NaN,
            inf: Infinity,
            nonString: true
        });
        assert.strictEqual(result, 'Values: NaN, Infinity, true');
    });

    it('should correctly handle placeholder matching with edge cases', function() {
        const result = interpolate('{{a}}{{b}}{{c}}', { a: '1', b: '2', c: '3' });
        assert.strictEqual(result, '123');
    });

    it('should manage unexpected error scenarios gracefully', function() {
        assert.doesNotThrow(() => interpolate('Hello {{name}}!', { name: undefined }));
        assert.doesNotThrow(() => interpolate('Hello {{}}!', { '': 'value' }));
    });

    // Ensuring error scenarios
    it('should handle function and object inputs gracefully', function() {
        const result = interpolate('Hello {{name}}!', { name: function() {} });
        assert.strictEqual(result, 'Hello {{name}}!');

        const obj = {};
        const result2 = interpolate('Hello {{name}}!', { name: obj });
        assert.strictEqual(result2, `Hello ${obj.toString()}!`);
    });
});