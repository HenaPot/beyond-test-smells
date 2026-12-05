const assert = require('assert');
const geo_point = require('geo-point');
const { GeoPoint } = geo_point;

describe('GeoPoint', () => {
  describe('constructor', () => {
    it('should create a valid GeoPoint with correct coordinates', () => {
      const point = new GeoPoint(40.7128, -74.0060);
      assert.strictEqual(point.latitude, 40.7128);
      assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw RangeError for invalid latitude', () => {
      assert.throws(() => new GeoPoint(91, 0), RangeError);
      assert.throws(() => new GeoPoint(-91, 0), RangeError);
    });

    it('should throw RangeError for invalid longitude', () => {
      assert.throws(() => new GeoPoint(0, 181), RangeError);
      assert.throws(() => new GeoPoint(0, -181), RangeError);
    });

    it('should throw RangeError for non-number arguments', () => {
      assert.throws(() => new GeoPoint('40', '74'), RangeError);
      assert.throws(() => new GeoPoint(null, undefined), RangeError);
    });
  });

  describe('static methods', () => {
    describe('fromGeoJSON', () => {
      it('should create GeoPoint from valid GeoJSON', () => {
        const geojson = {
          type: 'Point',
          coordinates: [-74.0060, 40.7128]
        };
        const point = GeoPoint.fromGeoJSON(geojson);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });

      it('should throw TypeError for invalid GeoJSON', () => {
        assert.throws(() => GeoPoint.fromGeoJSON(null), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({}), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Polygon', coordinates: [] }), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: [1] }), TypeError);
      });
    });

    describe('fromObject', () => {
      it('should create GeoPoint from valid object', () => {
        const obj = { latitude: 40.7128, longitude: -74.0060 };
        const point = GeoPoint.fromObject(obj);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });

      it('should throw TypeError for invalid object', () => {
        assert.throws(() => GeoPoint.fromObject(null), TypeError);
        assert.throws(() => GeoPoint.fromObject({}), TypeError);
        assert.throws(() => GeoPoint.fromObject({ lat: 40, lng: -74 }), TypeError);
      });
    });

    describe('fromLatLngArray', () => {
      it('should create GeoPoint from valid array', () => {
        const arr = [40.7128, -74.0060];
        const point = GeoPoint.fromLatLngArray(arr);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });
    });

    describe('fromLngLatArray', () => {
      it('should create GeoPoint from valid array', () => {
        const arr = [-74.0060, 40.7128];
        const point = GeoPoint.fromLngLatArray(arr);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });
    });

    describe('calculateDistance', () => {
      it('should calculate distance between two points', () => {
        const point1 = new GeoPoint(40.7128, -74.0060); // NYC
        const point2 = new GeoPoint(34.0522, -118.2437); // LA
        const distance = GeoPoint.calculateDistance(point1, point2);
        assert.ok(distance > 3900000 && distance < 4000000); // ~3935 km
      });
    });

    describe('calculateBearing', () => {
      it('should calculate bearing between two points', () => {
        const point1 = new GeoPoint(40.7128, -74.0060);
        const point2 = new GeoPoint(34.0522, -118.2437);
        const bearing = GeoPoint.calculateBearing(point1, point2);
        assert.ok(bearing > 260 && bearing < 270); // ~266 degrees
      });
    });

    describe('calculateDestination', () => {
      it('should calculate destination point', () => {
        const point = new GeoPoint(40.7128, -74.0060);
        const destination = GeoPoint.calculateDestination(point, 1000, 90);
        assert.ok(destination.longitude > -74.0060);
      });
    });

    describe('toTile', () => {
      it('should convert to tile coordinates', () => {
        const point = new GeoPoint(40.7128, -74.0060);
        const tile = GeoPoint.toTile(point, 10);
        assert.strictEqual(typeof tile.x, 'number');
        assert.strictEqual(typeof tile.y, 'number');
      });
    });
  });

  describe('instance methods', () => {
    let point;

    beforeEach(() => {
      point = new GeoPoint(40.7128, -74.0060);
    });

    describe('toString', () => {
      it('should return coordinates as string', () => {
        assert.strictEqual(point.toString(), '40.7128,-74.006');
      });
    });

    describe('toGeoJSON', () => {
      it('should return GeoJSON representation', () => {
        const geojson = point.toGeoJSON();
        assert.strictEqual(geojson.type, 'Point');
        assert.deepStrictEqual(geojson.coordinates, [-74.006, 40.7128]);
      });
    });

    describe('toObject', () => {
      it('should return object representation', () => {
        const obj = point.toObject();
        assert.strictEqual(obj.latitude, 40.7128);
        assert.strictEqual(obj.longitude, -74.006);
      });
    });

    describe('toLatLngArray', () => {
      it('should return array [lat, lng]', () => {
        const arr = point.toLatLngArray();
        assert.deepStrictEqual(arr, [40.7128, -74.006]);
      });
    });

    describe('toLngLatArray', () => {
      it('should return array [lng, lat]', () => {
        const arr = point.toLngLatArray();
        assert.deepStrictEqual(arr, [-74.006, 40.7128]);
      });
    });

    describe('adjustPrecision', () => {
      it('should adjust coordinate precision', () => {
        const adjusted = point.adjustPrecision(2);
        assert.strictEqual(adjusted.latitude.toFixed(2), '40.71');
        assert.strictEqual(adjusted.longitude.toFixed(2), '-74.01');
      });
    });

    describe('calculateDistance', () => {
      it('should calculate distance to another point', () => {
        const other = new GeoPoint(34.0522, -118.2437);
        const distance = point.calculateDistance(other);
        assert.ok(distance > 3900000);
      });
    });

    describe('calculateBearing', () => {
      it('should calculate bearing to another point', () => {
        const other = new GeoPoint(34.0522, -118.2437);
        const bearing = point.calculateBearing(other);
        assert.ok(bearing > 260 && bearing < 270);
      });
    });

    describe('calculateDestination', () => {
      it('should calculate destination point', () => {
        const destination = point.calculateDestination(1000, 90);
        assert.ok(destination.longitude > -74.0060);
      });
    });

    describe('toTile', () => {
      it('should convert to tile coordinates', () => {
        const tile = point.toTile(10);
        assert.strictEqual(typeof tile.x, 'number');
        assert.strictEqual(typeof tile.y, 'number');
      });
    });
  });
});
