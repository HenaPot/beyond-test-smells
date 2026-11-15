const assert = require('assert');
const { startTime } = require('/UT/dataset/eslint/lib/shared/stats.js');

describe('startTime', function() {

    it('should return an array with two elements', function() {
        const time = startTime();
        assert(Array.isArray(time), 'startTime should return an array');
        assert.strictEqual(time.length, 2, 'Returned array should have two elements');
    });

    it('should return non-negative integers', function() {
        const [seconds, nanoseconds] = startTime();
        assert(Number.isInteger(seconds), 'First element should be an integer');
        assert(Number.isInteger(nanoseconds), 'Second element should be an integer');
        assert(seconds >= 0, 'Seconds should be non-negative');
        assert(nanoseconds >= 0, 'Nanoseconds should be non-negative');
    });

    it('should return distinct high-resolution time values on consecutive calls', function(done) {
        const firstTime = startTime();
        setTimeout(() => {
            const secondTime = startTime();
            assert.notDeepStrictEqual(firstTime, secondTime, 'Consecutive calls should return different times');
            done();
        }, 10);
    });

    it('should handle environment without process.hrtime gracefully', function() {
        const originalHrtime = process.hrtime;
        process.hrtime = undefined;
        
        try {
            assert.throws(() => startTime(), {
                name: 'TypeError',
                message: /process.hrtime is not a function/
            });
        } catch (err) {
            process.hrtime = originalHrtime;
            throw err;
        }
        
        process.hrtime = originalHrtime;
    });

});