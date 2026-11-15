const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint', () => {
  describe('constructor', () => {
    it('should create instance with valid coordinates', () => {
      const point = new GeoPoint(40.7128, -74.0060);
      assert.strictEqual(point.latitude, 40.7128);
      assert.strictEqual(point.longitude, -74.0060);
    });

    it('should throw for non-number inputs', () => {
      assert.throws(() => new GeoPoint('40', -74), RangeError);
      assert.throws(() => new GeoPoint(40, '-74'), RangeError);
    });

    it('should throw for out-of-range latitude', () => {
      assert.throws(() => new GeoPoint(-91, 0), RangeError);
      assert.throws(() => new GeoPoint(91, 0), RangeError);
    });

    it('should throw for out-of-range longitude', () => {
      assert.throws(() => new GeoPoint(0, -181), RangeError);
      assert.throws(() => new GeoPoint(0, 181), RangeError);
    });
  });

  describe('static methods', () => {
    describe('fromObject', () => {
      it('should create from valid object', () => {
        const point = GeoPoint.fromObject({ latitude: 40.7128, longitude: -74.0060 });
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });

      it('should throw for invalid object', () => {
        assert.throws(() => GeoPoint.fromObject(null), TypeError);
        assert.throws(() => GeoPoint.fromObject({}), TypeError);
        assert.throws(() => GeoPoint.fromObject({ latitude: 40 }), TypeError);
      });
    });

    describe('fromGeoJSON', () => {
      it('should create from valid GeoJSON', () => {
        const point = GeoPoint.fromGeoJSON({
          type: 'Point',
          coordinates: [-74.0060, 40.7128]
        });
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.latitude, 40.7128);
        assert.strictEqual(point.longitude, -74.0060);
      });

      it('should throw for invalid GeoJSON', () => {
        assert.throws(() => GeoPoint.fromGeoJSON(null), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({}), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point' }), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({ coordinates: [] }), TypeError);
        assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Polygon', coordinates: [] }), TypeError);
      });
    });

    describe('fromLatLngArray/fromLngLatArray', () => {
      it('should create from valid arrays', () => {
        const point1 = GeoPoint.fromLatLngArray([40.7128, -74.0060]);
        assert.strictEqual(point1.latitude, 40.7128);
        assert.strictEqual(point1.longitude, -74.0060);

        const point2 = GeoPoint.fromLngLatArray([-74.0060, 40.7128]);
        assert.strictEqual(point2.latitude, 40.7128);
        assert.strictEqual(point2.longitude, -74.0060);
      });

      it('should throw for invalid arrays', () => {
        assert.throws(() => GeoPoint.fromLatLngArray([]), TypeError);
        assert.throws(() => GeoPoint.fromLatLngArray([40]), TypeError);
      });
    });
  });

  describe('instance methods', () => {
    const nyc = new GeoPoint(40.7128, -74.0060);
    const london = new GeoPoint(51.5074, -0.1278);

    describe('conversion methods', () => {
      it('should convert to GeoJSON', () => {
        const geojson = nyc.toGeoJSON();
        assert.deepStrictEqual(geojson, {
          type: 'Point',
          coordinates: [-74.0060, 40.7128]
        });
      });

      it('should convert to object', () => {
        const obj = nyc.toObject();
        assert.deepStrictEqual(obj, {
          latitude: 40.7128,
          longitude: -74.0060
        });
      });

      it('should convert to arrays', () => {
        assert.deepStrictEqual(nyc.toLatLngArray(), [40.7128, -74.0060]);
        assert.deepStrictEqual(nyc.toLngLatArray(), [-74.0060, 40.7128]);
      });

      it('should return string representation', () => {
        assert.strictEqual(nyc.toString(), '40.7128,-74.0060');
      });
    });

    describe('geospatial calculations', () => {
      it('should calculate distance', () => {
        const distance = nyc.calculateDistance(london);
        assert(typeof distance === 'number');
        assert(distance > 5500000 && distance < 5600000); // ~5570 km
      });

      it('should calculate bearing', () => {
        const bearing = nyc.calculateBearing(london);
        assert(typeof bearing === 'number');
        assert(bearing > 50 && bearing < 60); // ~52 degrees
      });

      it('should calculate destination', () => {
        const dest = nyc.calculateDestination(1000, 90);
        assert(dest instanceof GeoPoint);
        assert(Math.abs(dest.latitude - 40.7128) < 0.1);
        assert(dest.longitude > -74.0060); // moved east
      });
    });

    describe('adjustPrecision', () => {
      it('should adjust coordinate precision', () => {
        const precise = new GeoPoint(40.71281234, -74.00605678);
        const adjusted = precise.adjustPrecision(4);
        assert.strictEqual(adjusted.latitude, 40.7128);
        assert.strictEqual(adjusted.longitude, -74.0061);
      });
    });

    describe('toTile', () => {
      it('should convert to tile coordinates', () => {
        const tile = nyc.toTile(10);
        assert.strictEqual(typeof tile.x, 'number');
        assert.strictEqual(typeof tile.y, 'number');
      });
    });
  });
});
