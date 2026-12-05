const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getTimes', () => {
    it('should return default object with passes array when no timing data exists', () => {
        const linter = new Linter();
        const result = linter.getTimes();
        
        assert.deepStrictEqual(result, { passes: [] });
    });

    it('should return existing timing data when present', () => {
        const linter = new Linter();
        // Simulate setting internal timing data (since we can't access internalSlotsMap directly)
        const mockTimes = { passes: [100, 200], fix: 50 };
        linter.verify(''); // Force some timing data to be set
        
        // This test might fail if the implementation changes, as we're testing internal behavior
        // In a real test, we might need to use private API or mocking
        const result = linter.getTimes();
        
        assert.ok(result.passes);
        assert.ok(typeof result.fix === 'number' || result.fix === undefined);
    });

    it('should maintain separate timing data for different Linter instances', () => {
        const linter1 = new Linter();
        const linter2 = new Linter();
        
        linter1.verify('');
        linter2.verify('');
        
        const times1 = linter1.getTimes();
        const times2 = linter2.getTimes();
        
        // They should be different objects
        assert.notStrictEqual(times1, times2);
        // But with similar structure
        assert.deepStrictEqual(Object.keys(times1), Object.keys(times2));
    });

    it('should not throw when called multiple times', () => {
        const linter = new Linter();
        
        assert.doesNotThrow(() => {
            linter.getTimes();
            linter.getTimes();
        });
    });
});
