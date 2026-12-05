const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromGeoJSON', function() {
    it('should create GeoPoint from valid GeoJSON Point', function() {
        const validGeoJSON = {
            type: 'Point',
            coordinates: [10, 20]
        };
        const point = geo_point.GeoPoint.fromGeoJSON(validGeoJSON);
        assert.strictEqual(point.longitude, 10);
        assert.strictEqual(point.latitude, 20);
    });

    it('should throw when input is not an object', function() {
        const testCases = [null, undefined, 'string', 123, true];
        testCases.forEach(input => {
            assert.throws(() => {
                geo_point.GeoPoint.fromGeoJSON(input);
            }, {
                name: 'TypeError',
                message: 'GeoPoint: Argument must be an object'
            });
        });
    });

    it('should throw when missing type or coordinates', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({});
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ type: 'Point' });
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ coordinates: [10, 20] });
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });
    });

    it('should throw when type is not Point', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Polygon',
                coordinates: [10, 20]
            });
        }, {
            name: 'TypeError',
            message: 'The value of type should be \'Point\''
        });
    });

    it('should throw when coordinates is invalid', function() {
        const testCases = [
            { desc: 'not an array', value: '10,20' },
            { desc: 'wrong length', value: [10] },
            { desc: 'too many elements', value: [10, 20, 30] },
            { desc: 'empty array', value: [] }
        ];

        testCases.forEach(({desc, value}) => {
            assert.throws(() => {
                geo_point.GeoPoint.fromGeoJSON({
                    type: 'Point',
                    coordinates: value
                });
            }, {
                name: 'TypeError',
                message: 'coordinates must be an array and contain 2 elements'
            }, `Failed for case: ${desc}`);
        });
    });

    it('should accept objects with extra properties', function() {
        const point = geo_point.GeoPoint.fromGeoJSON({
            type: 'Point',
            coordinates: [10, 20],
            extraProp: 'value'
        });
        assert.strictEqual(point.longitude, 10);
        assert.strictEqual(point.latitude, 20);
    });
});
