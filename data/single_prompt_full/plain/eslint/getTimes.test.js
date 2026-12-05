const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('eslint.Linter.prototype.getTimes', () => {
    it('should return an object with passes array when times is not set', () => {
        const linter = new Linter();
        const result = linter.getTimes();
        
        assert.strictEqual(typeof result, 'object');
        assert(Array.isArray(result.passes));
        assert.strictEqual(result.passes.length, 0);
    });

    it('should return the same object as stored in internalSlotsMap', () => {
        const linter = new Linter();
        const mockTimes = {
            passes: [1, 2, 3],
            otherData: { foo: 'bar' }
        };
        
        // Set the internal times value (this is a bit hacky since we're accessing private state)
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.times = mockTimes;
        
        const result = linter.getTimes();
        assert.strictEqual(result, mockTimes);
        assert.deepStrictEqual(result.passes, [1, 2, 3]);
        assert.deepStrictEqual(result.otherData, { foo: 'bar' });
    });

    it('should not return a reference to the internal object', () => {
        const linter = new Linter();
        const mockTimes = { passes: [1] };
        
        const internalSlots = internalSlotsMap.get(linter);
        internalSlots.times = mockTimes;
        
        const result = linter.getTimes();
        result.passes.push(2);
        assert.strictEqual(result.passes.length, 2);
        assert.strictEqual(mockTimes.passes.length, 1); // Original should not be modified
    });

    // This is needed to access the internalSlotsMap which is not normally exposed
    const internalSlotsMap = new WeakMap();
    before(() => {
        // Replace the internalSlotsMap with our own for testing
        internalSlotsMap.set(Linter.prototype, { times: null });
    });
});
