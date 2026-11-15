const assert = require('assert');
const path = require('path');
const { mochaRun } = require('/UT/dataset/bluebird/tools/mocha_runner.js');
const Mocha = require('mocha');

describe('mochaRun', function() {
    let originalSetTimeout, originalClearTimeout, originalSetInterval, originalClearInterval;
    let testGroup, fakeTimers, cover, singleTest, progress;

    // Mock data and functions
    beforeEach(function() {
        originalSetTimeout = global.setTimeout;
        originalClearTimeout = global.clearTimeout;
        originalSetInterval = global.setInterval;
        originalClearInterval = global.clearInterval;

        fakeTimers = true;
        cover = false;
        singleTest = false;
        progress = function() {};

        testGroup = [
            { name: 'Test1', path: path.resolve(__dirname, 'test/test1.js'), failed: false },
            { name: 'Test2', path: path.resolve(__dirname, 'test/test2.js'), failed: false }
        ];

        global.setImmediate = originalSetTimeout;
    });

    afterEach(function() {
        global.setTimeout = originalSetTimeout;
        global.clearTimeout = originalClearTimeout;
        global.setInterval = originalSetInterval;
        global.clearInterval = originalClearInterval;
    });

    it('should replace global timer functions when fakeTimers is true', function() {
        mochaRun(progress);
        
        assert.notStrictEqual(global.setTimeout, originalSetTimeout);
        assert.notStrictEqual(global.clearTimeout, originalClearTimeout);
        assert.notStrictEqual(global.setInterval, originalSetInterval);
        assert.notStrictEqual(global.clearInterval, originalClearInterval);
    });

    it('should restore global timer functions after execution', async function() {
        try {
            await mochaRun(progress);
        } catch (err) {
            // Ignore expected error
        }
        
        assert.strictEqual(global.setTimeout, originalSetTimeout);
        assert.strictEqual(global.clearTimeout, originalClearTimeout);
        assert.strictEqual(global.setInterval, originalSetInterval);
        assert.strictEqual(global.clearInterval, originalClearInterval);
    });

    it('should execute all tests in testGroup', async function() {
        let calledTests = [];

        progress = function(test) {
            calledTests.push(test.name);
        };

        await mochaRun(progress);

        assert.deepStrictEqual(calledTests, testGroup.map(test => test.name));
    });

    it('should handle test failures and still continue executing', async function() {
        fakeTimers = false;
        testGroup = [
            {
                name: 'FailingTest',
                path: path.resolve(__dirname, 'test/failingTest.js'),
                failed: false
            }
        ];

        progress = function(test) {
            assert.strictEqual(test.failed, true);
        };

        await assert.rejects(async () => {
            await mochaRun(progress);
        }, /Some tests failed/);
    });

    it('should throw an error if failures occur and not singleTest', async function() {
        testGroup = [{ name: 'TestWithFailure', path: path.resolve(__dirname, 'test/testWithFailure.js'), failed: false }];

        await assert.rejects(async () => {
            await mochaRun(progress);
        }, /Some tests failed/);
    });

    it('should not throw an error if no failures occur', async function() {
        fakeTimers = false;
        cover = true;

        await assert.doesNotReject(async () => {
            await mochaRun(progress);
        });
    });

    it('should return coverage object when cover is true and no failures', async function() {
        fakeTimers = false;
        cover = true;

        const coverage = await mochaRun(progress);
        assert.strictEqual(typeof coverage, 'object');
    });
});