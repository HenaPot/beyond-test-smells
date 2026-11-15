const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint', function() {
    describe('#toLatLngArray()', function() {
        it('should return an array with latitude and longitude in that order', function() {
            const point = new geo_point.GeoPoint(40.7128, -74.0060); // New York coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(Array.isArray(result), true);
            assert.strictEqual(result.length, 2);
            assert.strictEqual(result[0], 40.7128);
            assert.strictEqual(result[1], -74.0060);
        });

        it('should work with positive coordinates', function() {
            const point = new geo_point.GeoPoint(35.6762, 139.6503); // Tokyo coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(result[0], 35.6762);
            assert.strictEqual(result[1], 139.6503);
        });

        it('should work with negative latitude', function() {
            const point = new geo_point.GeoPoint(-33.8688, 151.2093); // Sydney coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(result[0], -33.8688);
            assert.strictEqual(result[1], 151.2093);
        });

        it('should work with negative longitude', function() {
            const point = new geo_point.GeoPoint(51.5074, -0.1278); // London coordinates
            const result = point.toLatLngArray();
            
            assert.strictEqual(result[0], 51.5074);
            assert.strictEqual(result[1], -0.1278);
        });

        it('should work with zero coordinates', function() {
            const point = new geo_point.GeoPoint(0, 0);
            const result = point.toLatLngArray();
            
            assert.strictEqual(result[0], 0);
            assert.strictEqual(result[1], 0);
        });
    });
});
