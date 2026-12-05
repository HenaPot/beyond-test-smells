const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromObject', function() {
    it('should create GeoPoint from valid object', function() {
        const obj = { latitude: 40.7128, longitude: -74.0060 };
        const point = GeoPoint.fromObject(obj);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
    });

    it('should work with object that has extra properties', function() {
        const obj = { latitude: 34.0522, longitude: -118.2437, name: 'LA' };
        const point = GeoPoint.fromObject(obj);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, 34.0522);
        assert.strictEqual(point.longitude, -118.2437);
    });

    it('should throw when input is not an object', function() {
        const nonObjects = [null, undefined, 123, 'string', true, [], () => {}];
        nonObjects.forEach(input => {
            assert.throws(
                () => GeoPoint.fromObject(input),
                {
                    name: 'TypeError',
                    message: 'GeoPoint: Argument must be an object'
                }
            );
        });
    });

    it('should throw when latitude is missing', function() {
        const obj = { longitude: -118.2437 };
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw when longitude is missing', function() {
        const obj = { latitude: 34.0522 };
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw when both properties are missing', function() {
        const obj = { foo: 'bar' };
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should accept numeric string values', function() {
        const obj = { latitude: '40.7128', longitude: '-74.0060' };
        const point = GeoPoint.fromObject(obj);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
    });
});
