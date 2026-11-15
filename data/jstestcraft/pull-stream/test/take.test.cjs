// File: /UT/dataset/pull-stream/throughs/test-take.js

const assert = require('assert');
const take = require('/UT/dataset/pull-stream/throughs/take.js');

describe('take function', function() {
    let mockRead;

    beforeEach(function() {
        mockRead = function(end, cb) {
            if (end) return cb(end);
            cb(null, Math.random());  // Mocked data source
        };
    });

    it('should return a function', function() {
        const takeInstance = take(() => true);
        assert.strictEqual(typeof takeInstance, 'function');
    });

    context('when using a numeric limit', function() {
        it('should take exactly n items', function(done) {
            let count = 0;
            const max = 3;
            const takeInstance = take(max)(mockRead);

            function readNext(end, cb) {
                takeInstance(end, (err, data) => {
                    if (err) {
                        assert.strictEqual(count, max, 'Should read exactly 3 items');
                        done();
                    } else {
                        count++;
                        readNext(null, cb);
                    }
                });
            }

            readNext();
        });
    });

    context('when test function is used', function() {
        it('should take items while test returns true', function(done) {
            let count = 0;
            const limit = 3;
            const test = (item) => item < 0.5;  // Arbitrary test condition
            const takeInstance = take(test)(mockRead);

            function readNext(end, cb) {
                takeInstance(end, (err, data) => {
                    if (err) {
                        assert.ok(count > 0, 'Should read at least one item');
                        done();
                    } else {
                        count++;
                        if (count < limit) {
                            readNext(null, cb);
                        } else {
                            done(new Error('Test did not end the stream in time'));
                        }
                    }
                });
            }

            readNext();
        });
    });

    context('edge cases', function() {
        it('should handle empty test function gracefully', function(done) {
            const takeInstance = take(() => false)(mockRead);

            takeInstance(null, (err, data) => {
                assert.strictEqual(err, true, 'Stream should end immediately');
                assert.strictEqual(data, undefined, 'No data should be read');
                done();
            });
        });

        it('should handle null and undefined as the test function', function(done) {
            const takeInstance = take(null)(mockRead);

            takeInstance(null, (err, data) => {
                assert.strictEqual(err, true, 'Stream should end immediately');
                assert.strictEqual(data, undefined, 'No data should be read');
                done();
            });
        });

        it('should terminate with last = true on first non-passing item', function(done) {
            const takeInstance = take(() => false, { last: true })(mockRead);

            takeInstance(null, (err, data) => {
                assert.ok(err, 'Should terminate the stream');
                done();
            });
        });
    });

    context('error handling', function() {
        it('should pass errors from read function', function(done) {
            const errorRead = (end, cb) => cb(new Error('Read error'));

            const takeInstance = take(() => true)(errorRead);

            takeInstance(null, (err, data) => {
                assert.ok(err instanceof Error, 'Should return an error');
                assert.strictEqual(err.message, 'Read error');
                done();
            });
        });

        it('should gracefully handle when read returns end=true', function(done) {
            const endRead = (end, cb) => cb(true);

            const takeInstance = take(() => true)(endRead);

            takeInstance(null, (err, data) => {
                assert.strictEqual(err, true, 'Should end the stream');
                assert.strictEqual(data, undefined, 'No data should be read');
                done();
            });
        });
    });

    context('security and performance', function() {
        it('should avoid stack overflow with large numeric limits', function(done) {
            this.timeout(5000); // Extend timeout for stress testing
            const largeLimit = 1e6;
            let count = 0;

            const largeRead = (end, cb) => {
                if (end) return cb(end);
                if (++count > largeLimit) return cb(true);
                cb(null, count);
            };

            const takeInstance = take(largeLimit)(largeRead);

            function readNext() {
                takeInstance(null, (err, data) => {
                    if (err) {
                        assert.strictEqual(count, largeLimit, `Should handle up to ${largeLimit} items`);
                        done();
                    } else {
                        readNext();
                    }
                });
            }

            readNext();
        });
    });
});