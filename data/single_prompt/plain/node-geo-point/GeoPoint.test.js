const assert = require('assert');
const geo_point = require('geo-point');
const { GeoPoint } = geo_point;

describe('GeoPoint', function() {
    describe('constructor', function() {
        it('should create a valid GeoPoint with correct coordinates', function() {
            const point = new GeoPoint(40.7128, -74.0060);
            assert.strictEqual(point.latitude, 40.7128);
            assert.strictEqual(point.longitude, -74.0060);
        });

        it('should throw RangeError for invalid latitude', function() {
            assert.throws(() => new GeoPoint(91, 0), RangeError, 'bad latitude value');
            assert.throws(() => new GeoPoint(-91, 0), RangeError, 'bad latitude value');
        });

        it('should throw RangeError for invalid longitude', function() {
            assert.throws(() => new GeoPoint(0, 181), RangeError, 'bad longitude value');
            assert.throws(() => new GeoPoint(0, -181), RangeError, 'bad longitude value');
        });

        it('should throw RangeError for non-number arguments', function() {
            assert.throws(() => new GeoPoint('40', '-74'), RangeError, 'Bad geo point arguments');
            assert.throws(() => new GeoPoint(null, undefined), RangeError, 'Bad geo point arguments');
        });
    });

    describe('static fromGeoJSON', function() {
        it('should create GeoPoint from valid GeoJSON', function() {
            const geojson = {
                type: 'Point',
                coordinates: [-74.0060, 40.7128]
            };
            const point = GeoPoint.fromGeoJSON(geojson);
            assert.strictEqual(point.latitude, 40.7128);
            assert.strictEqual(point.longitude, -74.0060);
        });

        it('should throw TypeError for invalid GeoJSON', function() {
            assert.throws(() => GeoPoint.fromGeoJSON({}), TypeError, 'Object must have type and coordinates');
            assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Polygon', coordinates: [] }), TypeError, 'The value of type should be \'Point\'');
            assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: [1] }), TypeError, 'coordinates must be an array and contain 2 elements');
        });
    });

    describe('static fromObject', function() {
        it('should create GeoPoint from valid object', function() {
            const obj = { latitude: 40.7128, longitude: -74.0060 };
            const point = GeoPoint.fromObject(obj);
            assert.strictEqual(point.latitude, 40.7128);
            assert.strictEqual(point.longitude, -74.0060);
        });

        it('should throw TypeError for invalid object', function() {
            assert.throws(() => GeoPoint.fromObject({}), TypeError, 'Object must have latitude and longitude');
            assert.throws(() => GeoPoint.fromObject({ latitude: 40 }), TypeError, 'Object must have latitude and longitude');
        });
    });

    describe('static fromLngLatArray and fromLatLngArray', function() {
        it('should create GeoPoint from coordinate arrays', function() {
            const lngLat = [-74.0060, 40.7128];
            const latLng = [40.7128, -74.0060];
            
            const point1 = GeoPoint.fromLngLatArray(lngLat);
            assert.strictEqual(point1.latitude, 40.7128);
            assert.strictEqual(point1.longitude, -74.0060);
            
            const point2 = GeoPoint.fromLatLngArray(latLng);
            assert.strictEqual(point2.latitude, 40.7128);
            assert.strictEqual(point2.longitude, -74.0060);
        });
    });

    describe('calculateDistance', function() {
        it('should calculate distance between two points', function() {
            const point1 = new GeoPoint(40.7128, -74.0060); // NYC
            const point2 = new GeoPoint(34.0522, -118.2437); // LA
            const distance = GeoPoint.calculateDistance(point1, point2);
            assert.ok(distance > 3900000 && distance < 4000000); // ~3935km between NYC and LA
        });
    });

    describe('calculateBearing', function() {
        it('should calculate bearing between two points', function() {
            const point1 = new GeoPoint(40.7128, -74.0060); // NYC
            const point2 = new GeoPoint(34.0522, -118.2437); // LA
            const bearing = GeoPoint.calculateBearing(point1, point2);
            assert.ok(bearing > 250 && bearing < 270); // bearing should be ~262°
        });
    });

    describe('calculateDestination', function() {
        it('should calculate destination point', function() {
            const point = new GeoPoint(40.7128, -74.0060);
            const distance = 10000; // 10km
            const bearing = 90; // east
            const destination = GeoPoint.calculateDestination(point, distance, bearing);
            
            // Approximate new longitude after moving 10km east from NYC
            assert.ok(destination.longitude > -74.0060 && destination.longitude < -73.9);
            assert.ok(Math.abs(destination.latitude - 40.7128) < 0.01);
        });
    });

    describe('toGeoJSON', function() {
        it('should convert to GeoJSON format', function() {
            const point = new GeoPoint(40.7128, -74.0060);
            const geojson = point.toGeoJSON();
            assert.deepStrictEqual(geojson, {
                type: 'Point',
                coordinates: [-74.0060, 40.7128]
            });
        });
    });

    describe('toObject', function() {
        it('should convert to plain object', function() {
            const point = new GeoPoint(40.7128, -74.0060);
            const obj = point.toObject();
            assert.deepStrictEqual(obj, {
                latitude: 40.7128,
                longitude: -74.0060
            });
        });
    });

    describe('toString', function() {
        it('should convert to string representation', function() {
            const point = new GeoPoint(40.7128, -74.0060);
            assert.strictEqual(point.toString(), '40.7128,-74.0060');
        });
    });

    describe('adjustPrecision', function() {
        it('should adjust coordinate precision', function() {
            const point = new GeoPoint(40.712835, -74.006015);
            const adjusted = point.adjustPrecision(3);
            assert.strictEqual(adjusted.latitude, 40.713);
            assert.strictEqual(adjusted.longitude, -74.006);
        });
    });

    describe('toTile', function() {
        it('should convert to tile coordinates', function() {
            const point = new GeoPoint(40.7128, -74.0060); // NYC
            const tile = GeoPoint.toTile(point, 10);
            assert.ok(typeof tile.x === 'number');
            assert.ok(typeof tile.y === 'number');
        });
    });
});
