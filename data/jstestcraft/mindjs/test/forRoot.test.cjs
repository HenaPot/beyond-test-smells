const assert = require('assert');
const { RoutingModule } = require('/UT/dataset/mindjs/packages/routing/src/routing.module.js');

describe('RoutingModule', function() {
    describe('forRoot', function() {
        it('should return a module configuration with default providers and routerDescriptor', function() {
            const result = RoutingModule.forRoot({});

            assert.strictEqual(typeof result, 'object');
            assert.strictEqual(typeof result.module, 'function');
            assert.deepStrictEqual(result.providers, [
                {
                    provide: 'APP_ROUTER_DESCRIPTOR_RESOLVER',
                    useFactory: result.providers[0].useFactory,
                    multi: true,
                }
            ]);

            const resolvedDescriptor = result.providers[0].useFactory().resolve();
            assert.deepStrictEqual(resolvedDescriptor, {});
        });

        it('should return a module configuration with custom providers and routerDescriptor', function() {
            const customProviders = [{ provide: 'CUSTOM_PROVIDER', useValue: 'customValue' }];
            const customDescriptor = { customKey: 'customValue' };

            const result = RoutingModule.forRoot({ providers: customProviders, routerDescriptor: customDescriptor });

            assert.strictEqual(typeof result, 'object');
            assert.strictEqual(typeof result.module, 'function');
            assert.strictEqual(result.providers.length, 2);

            assert.deepStrictEqual(result.providers[0], customProviders[0]);

            const descriptorResolver = result.providers[1].useFactory();
            const resolvedDescriptor = descriptorResolver.resolve();
            assert.deepStrictEqual(resolvedDescriptor, customDescriptor);
        });

        it('should correctly handle null and undefined inputs', function() {
            const nullResult = RoutingModule.forRoot({ providers: null, routerDescriptor: null });
            assert.deepStrictEqual(nullResult.providers.length, 1);

            const undefinedResult = RoutingModule.forRoot({ providers: undefined, routerDescriptor: undefined });
            assert.deepStrictEqual(undefinedResult.providers.length, 1);
        });

        it('should handle invalid data types gracefully', function() {
            // Test with incorrect data types
            const invalidProvidersResult = RoutingModule.forRoot({ providers: 'notAnArray', routerDescriptor: 'notAnObject' });
            assert.deepStrictEqual(invalidProvidersResult.providers.length, 1);

            // Check that the routerDescriptor remains an empty object
            const descriptorResolver = invalidProvidersResult.providers[0].useFactory();
            const resolvedDescriptor = descriptorResolver.resolve();
            assert.deepStrictEqual(resolvedDescriptor, {});
        });
    });
});