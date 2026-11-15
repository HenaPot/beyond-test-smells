"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtractTestsFromTypeScriptJestASTService = void 0;
const models_1 = require("../../domain/models");
class ExtractTestsFromTypeScriptJestASTService {
    findAllMethodInvocations;
    getLiteralValue;
    getAllStatements;
    testMethods = ['it', 'test', 'it.only', 'test.only', 'it.skip', 'test.skip', 'xit', 'xtest', 'tape', 'tape.only', 'tape.skip']; // patch: + tape
    describeMethods = ['describe', 'describe.skip', 'xdescribe'];
    assertMethods = ['expect'];
    printMethods = ['console.log', 'console.error', 'console.warn', 'console.info', 'console.debug', 'print'];
    sleepMethods = ['setTimeout', 'setInterval'];
    loopMethods = ['forEach'];
    disableAnnotations = ['test.skip', 'it.skip', 'xtest', 'xit', 'describe.skip', 'xdescribe', 'tape.skip']; // patch: + tape.skip
    constructor(findAllMethodInvocations, getLiteralValue, getAllStatements) {
        this.findAllMethodInvocations = findAllMethodInvocations;
        this.getLiteralValue = getLiteralValue;
        this.getAllStatements = getAllStatements;
    }
    execute(ast) {
        const testSuitesMap = new Map([
            ['File Level Test Suite', {
                    isExclusive: false,
                    isIgnored: false,
                    name: 'File Level Test Suite',
                    tests: [],
                }],
        ]);
        const methodInvocations = this.findAllMethodInvocations.execute(ast);
        // patch: require('tape')('name', fn) is a tape test
        methodInvocations.forEach(invocation => {
            if (!invocation.identifier && this.isRequireTapeCall(invocation.node))
                invocation.identifier = 'tape';
        });
        const describeInvocations = methodInvocations.filter(invocation => this.describeMethods.includes(invocation.identifier));
        describeInvocations.forEach(describeInvocation => {
            const suiteName = describeInvocation.parameterNodes?.[0] ? this.getLiteralValue.execute(describeInvocation.parameterNodes?.[0]) : '';
            const suiteFunction = describeInvocation.parameterNodes?.[1];
            if (suiteName && suiteFunction) {
                testSuitesMap.set(suiteName, {
                    isExclusive: false,
                    isIgnored: this.disableAnnotations.includes(describeInvocation.identifier),
                    name: suiteName,
                    tests: [],
                });
            }
        });
        const testInvocations = methodInvocations.filter(invocation => this.testMethods.includes(invocation.identifier) || this.isSubtest(invocation)); // patch: + t.test subtests
        testInvocations.forEach(testInvocation => {
            const testName = testInvocation.parameterNodes?.[0] ? this.getLiteralValue.execute(testInvocation.parameterNodes?.[0]) : '';
            const testFunction = testInvocation.parameterNodes?.[1];
            const asserts = testFunction ? this.extractAsserts(testFunction) : [];
            const test = {
                asserts,
                endLine: testInvocation.node.span[2],
                events: testFunction ? this.extractEvents(testFunction) : [],
                isExclusive: false,
                isIgnored: this.disableAnnotations.includes(testInvocation.identifier),
                name: testName,
                startLine: testInvocation.node.span[0],
                startColumn: testInvocation.node.span[1],
                endColumn: testInvocation.node.span[3],
                statements: testFunction ? this.extractStatements(testFunction) : [],
            };
            const parentDescribe = this.findParentDescribe(testInvocation, describeInvocations);
            if (parentDescribe) {
                const parentSuiteName = parentDescribe.parameterNodes?.[0] ? this.getLiteralValue.execute(parentDescribe.parameterNodes[0]) : '';
                if (parentSuiteName && testSuitesMap.has(parentSuiteName)) {
                    testSuitesMap.get(parentSuiteName)?.tests.push(test);
                }
                else {
                    testSuitesMap.get('File Level Test Suite')?.tests.push(test);
                }
            }
            else {
                testSuitesMap.get('File Level Test Suite')?.tests.push(test);
            }
        });
        return Array.from(testSuitesMap.values()).filter(({ tests }) => tests.length > 0);
    }
    extractAsserts(node) {
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        const jestAsserts = methodInvocations
            .filter(invocation => this.assertMethods.includes(invocation.identifier))
            .map(assertInvocation => {
            if (!assertInvocation.parameterNodes?.length || !assertInvocation.chained?.identifier)
                return null;
            const literalActual = this.getLiteralValue.execute(assertInvocation.parameterNodes[0]);
            const matcher = assertInvocation.chained.identifier;
            const literalExpected = assertInvocation.chained.parameterNodes && assertInvocation.chained.parameterNodes.length > 0
                ? this.getLiteralValue.execute(assertInvocation.chained.parameterNodes[0])
                : undefined;
            return {
                literalActual,
                literalExpected,
                matcher,
                endLine: assertInvocation.node.span[2],
                startLine: assertInvocation.node.span[0],
                startColumn: assertInvocation.node.span[1],
                endColumn: assertInvocation.node.span[3],
            };
        })
            .filter((assert) => assert !== null);
        return [...jestAsserts, ...this.extractFrameworkAsserts(node)]; // patch
    }

    // ---- Patch (pilot step 4c): framework support for Node assert, tape and chai. ----
    // Jest's expect(...).matcher(...) is still handled by the original code above; the forms below are
    // added. Each one becomes the same assert shape (literalActual, literalExpected, matcher), plus the
    // assertion's message where the framework has one, which AssertionRoulette reads.
    nodeAssertOneArg = ['ok', 'ifError', 'assert'];
    tapeNonAsserts = ['plan', 'end', 'comment', 'test', 'teardown', 'timeoutAfter', 'skip', 'todo', 'on', 'once', 'onFinish', 'onFailure'];
    tapeOneArg = ['ok', 'true', 'assert', 'notOk', 'false', 'notok', 'error', 'ifError', 'ifErr', 'iferror'];
    tapeNoArg = ['pass', 'fail'];
    isRequireTapeCall(node) {
        // The invocation finder reports a call twice (from its statement and from the call itself); count it once.
        if (node.type === 'call_expression') return false;
        const call = node.children?.find(({ type }) => type === 'call_expression');
        const callee = call?.children?.[0];
        return callee?.type === 'call_expression'
            && /^require\(['"]tape['"]\)$/.test(this.getLiteralValue.execute(callee).replace(/\s/g, ''));
    }
    isSubtest(invocation) {
        const fn = invocation.parameterNodes?.[1];
        return /^[A-Za-z_$][\w$]*\.test$/.test(invocation.identifier || '') && !this.describeMethods.includes(invocation.identifier)
            && ['function', 'function_expression', 'arrow_function'].includes(fn?.type);
    }
    firstParamName(fn) {
        if (!fn?.children) return '';
        if (fn.children[0]?.type === 'identifier') return this.getLiteralValue.execute(fn.children[0]);
        const params = fn.children.find(({ type }) => type === 'formal_parameters');
        const first = params?.children?.find(({ type }) => !['(', ',', ')'].includes(type));
        const findIdentifier = (n) => n?.type === 'identifier' ? n : (n?.children || []).map(findIdentifier).find(Boolean);
        const id = findIdentifier(first);
        return id ? this.getLiteralValue.execute(id) : '';
    }
    argNodes(argumentsNode) {
        return (argumentsNode?.children || []).filter(({ type }) => !['(', ',', ')'].includes(type));
    }
    flattenChain(node) {
        if (node.type === 'call_expression') {
            const chain = this.flattenChain(node.children[0]);
            const last = chain[chain.length - 1];
            if (last.args) return [{ name: this.getLiteralValue.execute(node), expr: node }];
            last.args = this.argNodes(node.children.find(({ type }) => type === 'arguments'));
            last.expr = node;
            return chain;
        }
        if (node.type === 'member_expression') {
            const property = node.children.find(({ type }) => type === 'property_identifier');
            if (property) {
                const chain = this.flattenChain(node.children[0]);
                chain.push({ name: this.getLiteralValue.execute(property), expr: node });
                return chain;
            }
        }
        return [{ name: this.getLiteralValue.execute(node), expr: node }];
    }
    toAssert(statement, actual, expected, matcher, message) {
        return {
            literalActual: actual ? this.getLiteralValue.execute(actual) : undefined,
            literalExpected: expected ? this.getLiteralValue.execute(expected) : undefined,
            matcher,
            message: message ? this.getLiteralValue.execute(message) : undefined,
            endLine: statement.span[2],
            startLine: statement.span[0],
            startColumn: statement.span[1],
            endColumn: statement.span[3],
        };
    }
    classifyAssert(statement, chain, testParam) {
        const names = chain.map(({ name }) => name);
        const root = chain[0];
        const last = chain[chain.length - 1];
        const byArity = (method, args, arity) => this.toAssert(statement, args[0], arity >= 2 ? args[1] : undefined, method, args[arity]);
        if (root.name === 'assert' && last.args) {
            const method = chain.length === 1 ? 'assert' : last.name;
            const arity = this.nodeAssertOneArg.includes(method) ? 1 : method === 'fail' ? 0 : 2;
            return byArity(method, last.args, arity);
        }
        if (testParam && root.name === testParam && chain.length === 2 && last.args && !this.tapeNonAsserts.includes(last.name)) {
            const arity = this.tapeOneArg.includes(last.name) ? 1 : this.tapeNoArg.includes(last.name) ? 0 : 2;
            return byArity(last.name, last.args, arity);
        }
        if (root.name === 'expect' && root.args && names.slice(1).includes('to')) {
            return this.toAssert(statement, root.args[0], last.args?.[0], names.slice(1).join('.'), root.args[1] || last.args?.[1]);
        }
        const should = names.indexOf('should');
        if (should >= 1 && should < chain.length - 1) {
            return this.toAssert(statement, chain[should - 1].expr, last.args?.[0], names.slice(should).join('.'), last.args?.[1]);
        }
        return null;
    }
    extractFrameworkAsserts(fn) {
        const testParam = this.firstParamName(fn);
        const asserts = [];
        const visit = (node) => {
            if (['expression_statement', 'return_statement'].includes(node.type)) {
                let expression = node.children?.find(({ type }) => !['return', ';'].includes(type));
                while (expression && ['await_expression', 'parenthesized_expression'].includes(expression.type)) {
                    expression = expression.children.find(({ type }) => !['await', '(', ')'].includes(type));
                }
                if (expression && ['call_expression', 'member_expression'].includes(expression.type)) {
                    const assert = this.classifyAssert(node, this.flattenChain(expression), testParam);
                    if (assert) asserts.push(assert);
                }
            }
            (node.children || []).forEach(visit);
        };
        visit(fn);
        return asserts;
    }
    // ---- end of patch ----
    extractEvents(node) {
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        const events = [];
        methodInvocations.forEach(invocation => {
            if (this.printMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.print,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else if (this.sleepMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.sleep,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else if (this.assertMethods.includes(invocation.identifier)) {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.assert,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
            else {
                events.push({
                    name: invocation.identifier,
                    type: models_1.TestEventTypeModel.unknown,
                    endLine: invocation.node.span[2],
                    startLine: invocation.node.span[0],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
        });
        return events;
    }
    extractStatements(node) {
        const statements = [];
        const methodInvocations = this.findAllMethodInvocations.execute(node);
        const standardStatements = this.getAllStatements.execute(node);
        statements.push(...standardStatements);
        methodInvocations.forEach(invocation => {
            const isLoopMethod = this.loopMethods.some(loopMethod => invocation.identifier.includes(loopMethod));
            if (isLoopMethod) {
                statements.push({
                    type: models_1.TestStatementTypeModel.loop,
                    startLine: invocation.node.span[0],
                    endLine: invocation.node.span[2],
                    startColumn: invocation.node.span[1],
                    endColumn: invocation.node.span[3],
                });
            }
        });
        return statements.sort((a, b) => a.startLine - b.startLine);
    }
    findParentDescribe(testInvocation, describeInvocations) {
        const testStartLine = testInvocation.node.span[0];
        const testEndLine = testInvocation.node.span[2];
        let parentDescribe = null;
        let closestDistance = Infinity;
        for (const describeInvocation of describeInvocations) {
            const describeStartLine = describeInvocation.node.span[0];
            const describeEndLine = describeInvocation.node.span[2];
            if (describeStartLine < testStartLine && describeEndLine > testEndLine) {
                const distance = testStartLine - describeStartLine;
                if (distance < closestDistance) {
                    closestDistance = distance;
                    parentDescribe = describeInvocation;
                }
            }
        }
        return parentDescribe;
    }
}
exports.ExtractTestsFromTypeScriptJestASTService = ExtractTestsFromTypeScriptJestASTService;
//# sourceMappingURL=extract-tests-from-typescript-jest-ast.js.map