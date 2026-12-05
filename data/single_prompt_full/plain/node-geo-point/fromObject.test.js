const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromObject', function() {
    it('should create a GeoPoint instance from a valid object', function() {
        const testObj = { latitude: 40.7128, longitude: -74.0060 };
        const point = geo_point.GeoPoint.fromObject(testObj);
        
        assert.ok(point instanceof geo_point.GeoPoint);
        assert.strictEqual(point.latitude, testObj.latitude);
        assert.strictEqual(point.longitude, testObj.longitude);
    });

    it('should throw TypeError when argument is not an object', function() {
        const testCases = [null, undefined, 123, 'string', true, [1, 2], () => {}];
        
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
        const testObj = { longitude: -74.0060 };
        
        assert.throws(
            () => geo_point.GeoPoint.fromObject(testObj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError when object is missing longitude property', function() {
        const testObj = { latitude: 40.7128 };
        
        assert.throws(
            () => geo_point.GeoPoint.fromObject(testObj),
            {
                name: 'TypeError',
                message: 'Object must have latitude and longitude'
            }
        );
    });

    it('should throw TypeError when object has both properties but they are invalid', function() {
        const testObj1 = { latitude: 'invalid', longitude: -74.0060 };
        const testObj2 = { latitude: 40.7128, longitude: 'invalid' };
        const testObj3 = { latitude: 91, longitude: -74.0060 };  // invalid latitude
        const testObj4 = { latitude: 40.7128, longitude: 181 };  // invalid longitude
        
        assert.throws(() => geo_point.GeoPoint.fromObject(testObj1), TypeError);
        assert.throws(() => geo_point.GeoPoint.fromObject(testObj2), TypeError);
        assert.throws(() => geo_point.GeoPoint.fromObject(testObj3), TypeError);
        assert.throws(() => geo_point.GeoPoint.fromObject(testObj4), TypeError);
    });
});
