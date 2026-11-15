const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromObject', function() {
    it('should create a GeoPoint from valid object', function() {
        const obj = { latitude: 40.7128, longitude: -74.0060 };
        const point = GeoPoint.fromObject(obj);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, obj.latitude);
        assert.strictEqual(point.longitude, obj.longitude);
    });

    it('should create a GeoPoint with boundary coordinates', function() {
        const obj1 = { latitude: 90, longitude: 180 };
        const obj2 = { latitude: -90, longitude: -180 };
        const obj3 = { latitude: 0, longitude: 0 };
        
        assert.doesNotThrow(() => GeoPoint.fromObject(obj1));
        assert.doesNotThrow(() => GeoPoint.fromObject(obj2));
        assert.doesNotThrow(() => GeoPoint.fromObject(obj3));
    });

    it('should throw TypeError for non-object input', function() {
        const inputs = [null, undefined, 42, 'string', true, [1, 2]];
        inputs.forEach(input => {
            assert.throws(
                () => GeoPoint.fromObject(input),
                {
                    name: 'TypeError',
                    message: 'GeoPoint: Argument must be an object'
                }
            );
        });
    });

    it('should throw TypeError for missing latitude', function() {
        const obj = { longitude: -74.0060 };
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError for missing longitude', function() {
        const obj = { latitude: 40.7128 };
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError for missing both properties', function() {
        const obj = {};
        assert.throws(
            () => GeoPoint.fromObject(obj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });
});
