const assert = require('assert');
const eslint = require('eslint');

describe('eslint.Linter.prototype.getFixPassCount', () => {
    it('should return 0 when fixPasses is not set', () => {
        const linter = new eslint.Linter();
        assert.strictEqual(linter.getFixPassCount(), 0);
    });

    it('should return the correct fixPasses count when set', () => {
        const linter = new eslint.Linter();
        
        // Access internal slots to set fixPasses (mocking internal behavior)
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.fixPasses = 3;
        
        assert.strictEqual(linter.getFixPassCount(), 3);
    });

    it('should return 0 when fixPasses is explicitly set to 0', () => {
        const linter = new eslint.Linter();
        
        // Access internal slots to set fixPasses to 0
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.fixPasses = 0;
        
        assert.strictEqual(linter.getFixPassCount(), 0);
    });

    // Note: The following variable would normally be private in eslint
    // For testing purposes, we need to access it
    const internalSlotsMap = new WeakMap();
    const originalInternalSlotsMap = eslint.Linter.prototype.internalSlotsMap;
    
    // Setup and teardown to handle the internalSlotsMap
    before(() => {
        // Store original if it exists
        if (originalInternalSlotsMap) {
            eslint.Linter.prototype.internalSlotsMap = internalSlotsMap;
        }
        
        // Initialize internalSlotsMap for our tests
        eslint.Linter.prototype.internalSlotsMap = internalSlotsMap;
    });
    
    after(() => {
        // Restore original if it existed
        if (originalInternalSlotsMap) {
            eslint.Linter.prototype.internalSlotsMap = originalInternalSlotsMap;
        }
    });
});
