const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromObject', function() {
    it('should create a GeoPoint from a valid object with latitude and longitude', function() {
        const obj = { latitude: 40.7128, longitude: -74.0060 };
        const point = geo_point.GeoPoint.fromObject(obj);
        
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw TypeError when argument is not an object', function() {
        const testCases = [
            null,
            undefined,
            42,
            'string',
            true,
            []
        ];

        testCases.forEach(testCase => {
            assert.throws(
                () => geo_point.GeoPoint.fromObject(testCase),
                {
                    name: 'TypeError',
                    message: 'GeoPoint: Argument must be an object'
                }
            );
        });
    });

    it('should throw TypeError when object is missing latitude property', function() {
        const obj = { longitude: -74.0060 };
        
        assert.throws(
            () => geo_point.GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError when object is missing longitude property', function() {
        const obj = { latitude: 40.7128 };
        
        assert.throws(
            () => geo_point.GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError when object has both properties but they are not numbers', function() {
        const testCases = [
            { latitude: '40.7128', longitude: -74.0060 },
            { latitude: 40.7128, longitude: '-74.0060' },
            { latitude: null, longitude: -74.0060 },
            { latitude: 40.7128, longitude: undefined }
        ];

        testCases.forEach(testCase => {
            assert.throws(
                () => geo_point.GeoPoint.fromObject(testCase),
                TypeError
            );
        });
    });
});
