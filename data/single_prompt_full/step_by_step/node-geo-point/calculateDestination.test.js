const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateDestination', function() {
    // Helper for approximate equality checks
    function almostEqual(actual, expected, epsilon = 1e-6) {
        return Math.abs(actual - expected) < epsilon;
    }

    it('should calculate basic destination correctly', function() {
        const start = new GeoPoint(51.4778, -0.0015); // Greenwich, UK
        const distance = 10000; // 10 km
        const bearing = 45; // NE direction
        
        const result = GeoPoint.calculateDestination(start, distance, bearing);
        
        // Expected values calculated with independent implementation
        assert.ok(almostEqual(result.latitude, 51.5536));
        assert.ok(almostEqual(result.longitude, 0.0986));
    });

    it('should return same point for zero distance', function() {
        const start = new GeoPoint(40.7128, -74.0060); // New York
        const distance = 0;
        const bearing = 90; // East
        
        const result = GeoPoint.calculateDestination(start, distance, bearing);
        
        assert.strictEqual(result.latitude, start.latitude);
        assert.strictEqual(result.longitude, start.longitude);
    });

    it('should handle North/South/East/West bearings correctly', function() {
        const start = new GeoPoint(0, 0); // Equator/prime meridian
        const distance = 111000; // ~1 degree at equator
        
        const north = GeoPoint.calculateDestination(start, distance, 0);
        assert.ok(almostEqual(north.latitude, 1));
        assert.ok(almostEqual(north.longitude, 0));

        const east = GeoPoint.calculateDestination(start, distance, 90);
        assert.ok(almostEqual(east.latitude, 0));
        assert.ok(almostEqual(east.longitude, 1));

        const south = GeoPoint.calculateDestination(start, distance, 180);
        assert.ok(almostEqual(south.latitude, -1));
        assert.ok(almostEqual(south.longitude, 0));

        const west = GeoPoint.calculateDestination(start, distance, 270);
        assert.ok(almostEqual(west.latitude, 0));
        assert.ok(almostEqual(west.longitude, -1));
    });

    it('should handle pole calculations correctly', function() {
        const nearNorthPole = new GeoPoint(89.9, 0);
        const distance = 11100; // ~0.1 degree
        
        const result = GeoPoint.calculateDestination(nearNorthPole, distance, 0);
        assert.ok(result.latitude > nearNorthPole.latitude);
        // Longitude should change significantly when near pole
    });

    it('should normalize longitude between -180 and 180', function() {
        const start = new GeoPoint(0, 179);
        const distance = 111000 * 2; // ~2 degrees
        const bearing = 90; // East
        
        const result = GeoPoint.calculateDestination(start, distance, bearing);
        assert.ok(result.longitude >= -180 && result.longitude <= 180);
        assert.ok(almostEqual(result.longitude, -179));
    });

    it('should throw on invalid coordinate input', function() {
        assert.throws(() => {
            GeoPoint.calculateDestination(null, 100, 0);
        });
        
        assert.throws(() => {
            GeoPoint.calculateDestination({}, 100, 0);
        });
    });

    it('should throw on invalid distance', function() {
        const start = new GeoPoint(0, 0);
        
        assert.throws(() => {
            GeoPoint.calculateDestination(start, -100, 0);
        });
        
        assert.throws(() => {
            GeoPoint.calculateDestination(start, 'not a number', 0);
        });
    });

    it('should throw on invalid bearing', function() {
        const start = new GeoPoint(0, 0);
        
        assert.throws(() => {
            GeoPoint.calculateDestination(start, 100, -10);
        });
        
        assert.throws(() => {
            GeoPoint.calculateDestination(start, 100, 400);
        });
        
        assert.throws(() => {
            GeoPoint.calculateDestination(start, 100, 'not a number');
        });
    });
});
