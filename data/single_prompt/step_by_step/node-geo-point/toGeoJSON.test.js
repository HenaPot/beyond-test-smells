const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toGeoJSON', function() {
    it('should return correct GeoJSON for positive coordinates', function() {
        const point = new geo_point.GeoPoint(34.567, 12.345);
        const result = point.toGeoJSON();
        
        assert.deepStrictEqual(result, {
            type: 'Point',
            coordinates: [34.567, 12.345]
        });
    });

    it('should return correct GeoJSON for negative coordinates', function() {
        const point = new geo_point.GeoPoint(-118.243683, 34.052235);
        const result = point.toGeoJSON();
        
        assert.deepStrictEqual(result, {
            type: 'Point',
            coordinates: [-118.243683, 34.052235]
        });
    });

    it('should return correct GeoJSON for zero coordinates', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toGeoJSON();
        
        assert.deepStrictEqual(result, {
            type: 'Point',
            coordinates: [0, 0]
        });
    });

    it('should return correct GeoJSON with floating point precision', function() {
        const point = new geo_point.GeoPoint(179.999999, -89.999999);
        const result = point.toGeoJSON();
        
        assert.deepStrictEqual(result, {
            type: 'Point',
            coordinates: [179.999999, -89.999999]
        });
    });

    it('should maintain the exact coordinate values', function() {
        const longitude = 123.456789;
        const latitude = 98.765432;
        const point = new geo_point.GeoPoint(latitude, longitude);
        const result = point.toGeoJSON();
        
        assert.strictEqual(result.coordinates[0], longitude);
        assert.strictEqual(result.coordinates[1], latitude);
    });

    it('should always return type "Point"', function() {
        const point1 = new geo_point.GeoPoint(1, 2);
        const point2 = new geo_point.GeoPoint(-3, -4);
        
        assert.strictEqual(point1.toGeoJSON().type, 'Point');
        assert.strictEqual(point2.toGeoJSON().type, 'Point');
    });
});
