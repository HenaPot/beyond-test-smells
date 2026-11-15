const assert = require('assert');
const path = require('path');
const { createIgnoreResult } = require('/UT/dataset/eslint/lib/eslint/eslint-helpers.js');

describe('createIgnoreResult', function() {
    const baseDir = '/base/directory';
    
    it('should return correct message for "external" configStatus', function() {
        const result = createIgnoreResult('/some/path/file.js', baseDir, 'external');
        assert.strictEqual(result.messages[0].message, 'File ignored because outside of base path.');
        assert.strictEqual(result.warningCount, 1);
        assert.strictEqual(result.errorCount, 0);
    });

    it('should return correct message for "unconfigured" configStatus', function() {
        const result = createIgnoreResult('/some/path/file.js', baseDir, 'unconfigured');
        assert.strictEqual(result.messages[0].message, 'File ignored because no matching configuration was supplied.');
        assert.strictEqual(result.warningCount, 1);
        assert.strictEqual(result.errorCount, 0);
    });

    it('should return correct message for files in "node_modules" when no configStatus is provided', function() {
        const filePath = path.join(baseDir, 'node_modules', 'some-module', 'file.js');
        const result = createIgnoreResult(filePath, baseDir, 'default');
        assert.ok(result.messages[0].message.includes('File ignored by default because it is located under the node_modules directory.'));
        assert.strictEqual(result.warningCount, 1);
        assert.strictEqual(result.errorCount, 0);
    });

    it('should return correct message for files outside "node_modules" when no configStatus is provided', function() {
        const filePath = path.join(baseDir, 'some-other-dir', 'file.js');
        const result = createIgnoreResult(filePath, baseDir, 'default');
        assert.strictEqual(result.messages[0].message, 'File ignored because of a matching ignore pattern. Use "--no-ignore" to disable file ignore settings or use "--no-warn-ignored" to suppress this warning.');
        assert.strictEqual(result.warningCount, 1);
        assert.strictEqual(result.errorCount, 0);
    });

    it('should handle null, undefined, and empty string for configStatus', function() {
        let result = createIgnoreResult('/some/path/file.js', baseDir, null);
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult('/some/path/file.js', baseDir, undefined);
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult('/some/path/file.js', baseDir, '');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));
    });

    it('should handle filePath in various edge cases', function() {
        let result = createIgnoreResult('', baseDir, 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult(null, baseDir, 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult(undefined, baseDir, 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));
    });

    it('should handle baseDir in various edge cases', function() {
        let result = createIgnoreResult('/some/path/file.js', '', 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult('/some/path/file.js', null, 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));

        result = createIgnoreResult('/some/path/file.js', undefined, 'default');
        assert.ok(result.messages[0].message.includes('File ignored because of a matching ignore pattern.'));
    });
});