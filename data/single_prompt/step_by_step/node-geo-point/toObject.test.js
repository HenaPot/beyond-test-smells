const assert = require('assert');
const GeoPoint = require('geo-point').GeoPoint;

describe('GeoPoint.prototype.toObject', function() {
    it('should return correct object for positive coordinates', function() {
        const point = new GeoPoint(40.7128, 74.0060); // New York
        const result = point.toObject();
        
        assert.strictEqual(typeof result, 'object');
        assert.strictEqual(result.latitude, 40.7128);
        assert.strictEqual(result.longitude, 74.0060);
    });

    it('should return correct object for negative coordinates', function() {
        const point = new GeoPoint(-33.8688, 151.2093); // Sydney
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, -33.8688);
        assert.strictEqual(result.longitude, 151.2093);
    });

    it('should return correct object for zero coordinates', function() {
        const point = new GeoPoint(0, 0); // Null Island
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, 0);
        assert.strictEqual(result.longitude, 0);
    });

    it('should return exact property values without rounding', function() {
        const point = new GeoPoint(12.3456789, 98.7654321);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, 12.3456789);
        assert.strictEqual(result.longitude, 98.7654321);
    });

    it('should not modify the original instance', function() {
        const point = new GeoPoint(34.0522, -118.2437);
        const originalLat = point.latitude;
        const originalLon = point.longitude;
        
        point.toObject();
        
        assert.strictEqual(point.latitude, originalLat);
        assert.strictEqual(point.longitude, originalLon);
    });
});
