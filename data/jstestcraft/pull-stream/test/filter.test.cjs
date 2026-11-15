const assert = require('assert');
const path = require('path');
const filter = require('/UT/dataset/pull-stream/throughs/filter.js');

// A mock tester function to replace the "tester" function used in "filter".
function tester(fn) {
    if (typeof fn !== 'function') {
        throw new TypeError('Expected a function');
    }
    return fn;
}

// Mock read function to simulate stream reading behavior
function createMockRead(dataArray) {
    let index = 0;
    return function (end, cb) {
        if (end) return cb(end);
        if (index >= dataArray.length) return cb(true); // signal end of stream
        cb(null, dataArray[index++]);
    };
}

describe('filter function', function () {

    it('should filter data based on the provided test function', function (done) {
        const test = data => data % 2 === 0; // filter even numbers
        const mockData = [1, 2, 3, 4, 5, 6];
        const expectedFilteredData = [2, 4, 6];
        let index = 0;

        const streamFilter = filter(test)(createMockRead(mockData));

        function next(end, data) {
            if (end === true) {
                return done();
            }
            assert.strictEqual(data, expectedFilteredData[index++]);
            streamFilter(null, next);
        }

        streamFilter(null, next);
    });

    it('should handle empty input', function (done) {
        const test = data => data > 0; // filter positive numbers
        const mockData = [];
        const streamFilter = filter(test)(createMockRead(mockData));

        streamFilter(null, function (end, data) {
            assert.strictEqual(end, true);
            done();
        });
    });

    it('should handle all inputs being filtered out', function (done) {
        const test = data => false; // filter out everything
        const mockData = [1, 2, 3];
        const streamFilter = filter(test)(createMockRead(mockData));

        streamFilter(null, function (end, data) {
            assert.strictEqual(end, true);
            done();
        });
    });

    it('should handle null and undefined inputs in stream', function (done) {
        const test = data => data != null; // filter non-null values
        const mockData = [null, undefined, 1, null, 2];
        const expectedFilteredData = [1, 2];
        let index = 0;

        const streamFilter = filter(test)(createMockRead(mockData));

        function next(end, data) {
            if (end === true) {
                return done();
            }
            assert.strictEqual(data, expectedFilteredData[index++]);
            streamFilter(null, next);
        }

        streamFilter(null, next);
    });

    it('should throw an error if the test is not a function', function () {
        assert.throws(() => filter('not a function')(createMockRead([1, 2, 3])), /Expected a function/);
    });

    it('should handle an immediate end in the read function', function (done) {
        const test = data => data > 0;
        const streamFilter = filter(test)(function (end, cb) { cb(true); });

        streamFilter(null, function (end, data) {
            assert.strictEqual(end, true);
            done();
        });
    });

    it('should work with synchronous read calls', function (done) {
        const test = data => data % 2 === 0;
        const mockRead = createMockRead([1, 2, 3, 4, 5]);
        const streamFilter = filter(test)(mockRead);

        function next(end, data) {
            if (end === true) return done();
            assert.ok(data % 2 === 0);
            streamFilter(null, next);
        }

        streamFilter(null, next);
    });
});