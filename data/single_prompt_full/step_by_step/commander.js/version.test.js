const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.version', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Stub _exit to prevent actual process exit
    command._exit = sinon.stub();
    // Stub output methods
    command._outputConfiguration = {
      writeOut: sinon.stub()
    };
  });

  describe('get version', function() {
    it('should return undefined when version not set', function() {
      assert.strictEqual(command.version(), undefined);
    });

    it('should return current version string', function() {
      const versionStr = '1.0.0';
      command.version(versionStr);
      assert.strictEqual(command.version(), versionStr);
    });
  });

  describe('set version', function() {
    it('should set version and return command', function() {
      const versionStr = '2.3.4';
      const result = command.version(versionStr);
      assert.strictEqual(command._version, versionStr);
      assert.strictEqual(result, command);
    });

    it('should handle empty version string', function() {
      command.version('');
      assert.strictEqual(command._version, '');
    });
  });

  describe('version option', function() {
    it('should create -V,--version option by default', function() {
      command.version('1.0.0');
      const option = command.options.find(opt => 
        opt.short === '-V' && opt.long === '--version'
      );
      assert(option);
      assert.strictEqual(option.description, 'output the version number');
    });

    it('should allow custom flags and description', function() {
      command.version('1.0.0', '-v,--vers', 'custom description');
      const option = command.options.find(opt => 
        opt.short === '-v' && opt.long === '--vers'
      );
      assert(option);
      assert.strictEqual(option.description, 'custom description');
    });

    it('should output version and exit when option used', function() {
      const versionStr = '3.2.1';
      command.version(versionStr);
      
      // Find the version option
      const option = command.options.find(opt => opt.long === '--version');
      // Simulate option being used
      command.emit(`option:${option.name()}`);
      
      assert(command._outputConfiguration.writeOut.calledWith(`${versionStr}\n`));
      assert(command._exit.calledWith(0, 'commander.version', versionStr));
    });

    it('should only create one version option on multiple calls', function() {
      command.version('1.0.0');
      const firstOptionCount = command.options.length;
      command.version('2.0.0');
      assert.strictEqual(command.options.length, firstOptionCount);
    });
  });

  describe('edge cases', function() {
    it('should handle non-string version by converting to string', function() {
      command.version(123);
      assert.strictEqual(command._version, '123');
    });

    it('should handle empty flags by using default', function() {
      command.version('1.0', '');
      const option = command.options.find(opt => opt.short === '-V');
      assert(option);
    });

    it('should handle empty description by using default', function() {
      command.version('1.0', '-v', '');
      const option = command.options.find(opt => opt.short === '-v');
      assert.strictEqual(option.description, 'output the version number');
    });
  });
});
