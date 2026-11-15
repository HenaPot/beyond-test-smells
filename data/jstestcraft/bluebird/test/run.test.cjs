const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');
const run = require('/UT/dataset/bluebird/tools/utils.js');

describe('run', function() {
    it('should resolve with empty stdout and stderr for successful command execution', async function() {
        try {
            const result = await run('echo', ['Hello World'], null, false);
            assert.strictEqual(result.stdout, 'Hello World');
            assert.strictEqual(result.stderr, '');
        } catch (e) {
            assert.fail('Expected promise to resolve but it was rejected');
        }
    });

    it('should reject with error message on command not found', async function() {
        try {
            await run('nonexistentcmd', [], null, false);
            assert.fail('Expected promise to be rejected but it was resolved');
        } catch (e) {
            assert.ok(e instanceof Error);
            assert.ok(e.message.includes('nonexistentcmd exited with code:'));
            assert.strictEqual(e.stdout, '');
            assert.ok(e.stderr.includes('command not found') || e.stderr.includes('not recognized'));
        }
    });

    it('should correctly handle stderr output', async function() {
        try {
            await run('node', ['-e', 'console.error("stderr output")'], null, false);
            assert.fail('Expected promise to be rejected but it was resolved');
        } catch (e) {
            assert.ok(e instanceof Error);
            assert.strictEqual(e.stdout, '');
            assert.strictEqual(e.stderr, 'stderr output');
        }
    });

    it('should reject if command exits with non-zero code', async function() {
        try {
            await run('node', ['-e', 'process.exit(1)'], null, false);
            assert.fail('Expected promise to be rejected but it was resolved');
        } catch (e) {
            assert.ok(e instanceof Error);
            assert.ok(e.message.includes('exited with code: 1'));
            assert.strictEqual(e.stdout, '');
            assert.strictEqual(e.stderr, '');
        }
    });

    it('should log output if log parameter is true', async function() {
        const originalWrite = process.stdout.write;
        let loggedData = '';
        process.stdout.write = (data) => { loggedData += data; };

        await run('echo', ['log this'], null, true);

        process.stdout.write = originalWrite;
        assert.ok(loggedData.includes('log this'));
    });

    it('should handle cwd correctly', async function() {
        try {
            const result = await run('pwd', [], '/', false);
            assert.strictEqual(result.stdout, '/');
            assert.strictEqual(result.stderr, '');
        } catch (e) {
            assert.fail('Expected promise to resolve but it was rejected');
        }
    });

    it('should reject on spawn error', async function() {
        const originalSpawn = spawn;
        spawn = () => {
            throw new Error('spawn error');
        };

        try {
            await run('anycmd', [], null, false);
            assert.fail('Expected promise to be rejected but it was resolved');
        } catch (e) {
            assert.ok(e instanceof Error);
            assert.strictEqual(e.message, 'spawn error');
            assert.strictEqual(e.stdout, '');
            assert.strictEqual(e.stderr, '');
        }

        spawn = originalSpawn;
    });
});