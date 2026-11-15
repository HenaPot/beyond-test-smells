// test/runtime-info.test.js
const assert = require('assert');
const path = require('path');
const spawn = require('cross-spawn');
const os = require('os');
const { describe, it } = require('mocha');
const sinon = require('sinon');
const runtimeInfo = require('/UT/dataset/eslint/lib/shared/runtime-info.js');

describe('runtimeInfo', function() {
    let execStub, logStub, originalArgv, originalVersion, originalPlatform, originalRelease;

    beforeEach(function() {
        execStub = sinon.stub(spawn, 'sync');
        logStub = sinon.stub(console, 'error');
        originalArgv = process.argv;
        originalVersion = process.version;
        originalPlatform = os.platform;
        originalRelease = os.release;
    });

    afterEach(function() {
        execStub.restore();
        logStub.restore();
        process.argv = originalArgv;
        process.version = originalVersion;
        os.platform = originalPlatform;
        os.release = originalRelease;
    });

    it('should return environment info string', function() {
        process.version = 'v14.17.0';

        execStub.withArgs('npm', ['--version']).returns({ stdout: '6.14.13\n' });
        execStub.withArgs('npm', ['ls', '--depth=0', '--json', 'eslint'])
            .returns({ stdout: JSON.stringify({ dependencies: { eslint: { version: '7.32.0' } } }) });
        execStub.withArgs('npm', ['bin', '-g']).returns({ stdout: '/usr/local/bin' });
        
        // Assume that the process is running under '/usr/local/bin'
        process.argv = ['node', '/usr/local/bin/eslint'];

        os.platform = () => 'linux';
        os.release = () => '5.11.0-27-generic';

        const expected = [
            'Environment Info:',
            '',
            'Node version: v14.17.0',
            'npm version: v6.14.13',
            'Local ESLint version: v7.32.0 (Currently used)',
            'Global ESLint version: v7.32.0 (Currently used)',
            'Operating System: linux 5.11.0-27-generic'
        ].join('\n');

        assert.strictEqual(runtimeInfo(), expected);
    });

    it('should handle errors when fetching npm version', function() {
        execStub.withArgs('npm', ['--version']).throws(new Error('Command failed'));

        assert.throws(() => runtimeInfo(), /Command failed/);
        assert(logStub.calledOnce);
    });

    it('should handle errors when fetching npm binary path', function() {
        execStub.withArgs('npm', ['--version']).returns({ stdout: '6.14.13\n' });
        execStub.withArgs('npm', ['ls', '--depth=0', '--json', 'eslint'])
            .returns({ stdout: JSON.stringify({ dependencies: { eslint: { version: '7.32.0' } } }) });
        execStub.withArgs('npm', ['bin', '-g']).throws(new Error('Command failed'));
        
        assert.throws(() => runtimeInfo(), /Command failed/);
        assert(logStub.calledOnce);
    });

    it('should return "Not found" when ESLint package is not found', function() {
        execStub.withArgs('npm', ['--version']).returns({ stdout: '6.14.13\n' });
        execStub.withArgs('npm', ['ls', '--depth=0', '--json', 'eslint'])
            .returns({ stdout: JSON.stringify({}) });
        execStub.withArgs('npm', ['bin', '-g']).returns({ stdout: '/usr/local/bin' });

        const result = runtimeInfo();

        assert.ok(result.includes('Local ESLint version: Not found'));
        assert.ok(result.includes('Global ESLint version: Not found'));
    });

    it('should ensure cache is utilized on repeated calls', function() {
        execStub.withArgs('npm', ['--version']).returns({ stdout: '6.14.13\n' });

        runtimeInfo();
        runtimeInfo();  // Call again to ensure caching

        assert(execStub.calledOnce);
    });

    it('should differentiate global installations correctly', function() {
        execStub.withArgs('npm', ['--version']).returns({ stdout: '6.14.13\n' });
        execStub.withArgs('npm', ['ls', '--depth=0', '--json', 'eslint'])
            .returns({ stdout: JSON.stringify({ dependencies: { eslint: { version: '7.32.0' } } }) });
        execStub.withArgs('npm', ['bin', '-g']).returns({ stdout: '/an/other/path' });

        runtimeInfo();

        // Ensure cache is utilized and global distinction is correct
        execStub.withArgs('npm', ['ls', '--depth=0', '--json', 'eslint', '-g'])
            .returns({ stdout: JSON.stringify({ dependencies: { eslint: { version: '7.32.0' } } }) });

        const result = runtimeInfo();
        assert.ok(result.includes('Global ESLint version: v7.32.0 (Currently used)'));
    });
});