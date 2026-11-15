// Import necessary modules
const assert = require('assert');
const { getLifecycleConfigs } = require('/UT/dataset/pull-stream/benchmarks/helpers/lifecycle-configs.js');

// Mock prettyBytes and garbage collection (gc)
function prettyBytes(num) {
  return `${num} B`;
}

global.gc = function() {};

// Test suite for getLifecycleConfigs
describe('getLifecycleConfigs', function() {
  let lifecycle;
  let mockNotCountedFn;

  beforeEach(function() {
    mockNotCountedFn = function() { /* mock function */ };
    lifecycle = getLifecycleConfigs(mockNotCountedFn);
  });

  describe('onStart', function() {
    it('should initialize memory tracking variables and call onCycle', function() {
      const spy = this.sandbox.spy(lifecycle, 'onCycle');
      lifecycle.onStart();
      assert.strictEqual(lifecycle.onCycle.calledOnce, true);
      assert.strictEqual(spy.callCount, 1);
    });
  });

  describe('onCycle', function() {
    it('should call calcMemUsage and notCountedFn', function() {
      const spyCalcMemUsage = this.sandbox.spy(lifecycle, 'calcMemUsage');
      const spyNotCountedFn = this.sandbox.spy(mockNotCountedFn);
      lifecycle.onCycle();
      assert.strictEqual(spyCalcMemUsage.calledOnce, true);
      assert.strictEqual(spyNotCountedFn.calledOnce, true);
    });

    it('should update memory tracking variables', function() {
      const initialCountMem = 0;
      lifecycle.onCycle();
      assert.strictEqual(initialCountMem + 1, lifecycle.countMem);
    });
  });

  describe('onComplete', function() {
    it('should log the memory usage statistics', function() {
      const event = {
        target: {
          toString: function() {
            return 'Event Target';
          }
        }
      };
      const consoleSpy = this.sandbox.spy(console, 'log');
      lifecycle.onComplete(event);
      assert.strictEqual(consoleSpy.callCount, 4);  // 3 logs and 1 newline
    });
  });

  // Edge cases and error scenarios
  describe('Error Scenarios and Edge Cases', function() {
    it('should handle null/undefined as notCountedFn', function() {
      const lifecycleWithoutFn = getLifecycleConfigs(null);
      assert.doesNotThrow(() => lifecycleWithoutFn.onCycle());
    });

    it('should handle empty and large memory usage', function() {
      global.process.memoryUsage = function() {
        return { heapUsed: Number.MAX_SAFE_INTEGER };
      };
      lifecycle.onCycle();
      assert.strictEqual(lifecycle.streamingMaxMem, 0);
      assert.strictEqual(lifecycle.streamingMinMem, Number.MAX_VALUE);
    });

    it('should handle very small and negative memory differences', function() {
      global.process.memoryUsage = function() {
        return { heapUsed: -1 }; // Simulating negative usage
      };
      lifecycle.onCycle();
      assert.strictEqual(lifecycle.streamingMaxMem, 0);
    });

    it('should throw error if prettyBytes or gc are not defined', function() {
      delete global.gc;
      assert.throws(() => lifecycle.onCycle(), Error);

      delete global.prettyBytes;
      assert.throws(() => lifecycle.onComplete({ target: { toString: () => '' } }), Error);
    });
  });
});