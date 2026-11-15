// Import the module
const utils = require('/UT/dataset/jszip/lib/utils.js');
const assert = require('assert');

// Mocking checkSupport for test isolation
const originalCheckSupport = utils.checkSupport;
utils.checkSupport = function(feature) {
    if (feature !== "blob") {
        throw new Error("Unsupported feature");
    }
};

// Helper to create a mock BlobBuilder
function createMockBlobBuilder() {
    function MockBuilder() {
        this.parts = [];
    }
    MockBuilder.prototype.append = function(part) {
        this.parts.push(part);
    };
    MockBuilder.prototype.getBlob = function(type) {
        return { parts: this.parts, type };
    };
    return MockBuilder;
}

describe('newBlob function', function() {
    it('should create a Blob using the Blob constructor', function() {
        let part = "test content";
        let type = "text/plain";
        if (typeof Blob === "function") {
            let blob = utils.newBlob(part, type);
            assert.strictEqual(blob instanceof Blob, true);
            assert.strictEqual(blob.type, type);
        }
    });

    it('should fallback to BlobBuilder if Blob constructor is not available', function() {
        // Temporarily mock Blob constructor
        let originalBlob = global.Blob;
        global.Blob = null;

        // Mock BlobBuilder
        global.self = { BlobBuilder: createMockBlobBuilder() };

        let part = "test content";
        let type = "text/plain";
        let blob = utils.newBlob(part, type);
        assert.strictEqual(blob.parts[0], part);
        assert.strictEqual(blob.type, type);

        // Restore original Blob
        global.Blob = originalBlob;
    });

    it('should throw an error when neither Blob nor BlobBuilder are available', function() {
        let originalBlob = global.Blob;
        global.Blob = null;
        global.self = null;

        assert.throws(() => {
            utils.newBlob("test content", "text/plain");
        }, /Bug : can't construct the Blob./);

        // Restore original Blob
        global.Blob = originalBlob;
    });

    it('should trigger checkSupport and handle unsupported feature gracefully', function() {
        try {
            utils.newBlob("test content", "unsupported/type");
            assert.ok(true, "Did not throw an unsupported feature error");
        } catch (e) {
            assert.fail("An unsupported feature error was thrown unexpectedly.");
        }
    });
});

// Restore original checkSupport
utils.checkSupport = originalCheckSupport;