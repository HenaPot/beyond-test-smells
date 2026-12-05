# Codebook

The labelling rules: the 12 smells of the Pass A checklist, the problem categories, and how Pass B decides
whether a detector flag is right and whether it is a real problem.

Each smell and category has three fields (after MacQueen et al. 1998, "Codebook development for team-based
qualitative analysis"):
- **Rule:** the source definition applied (cited) and how it is adapted to JavaScript.
- **Borderline cases:** cases the rule doesn't settle by itself, each decided once (yes or no), with the date
  and the pilot item number(s), so the same case is decided the same way every time.
- **Example:** one, not taken from the sample (from `detector-fixtures/`, or made up).

## Filling in the Pass A sheet (`labels/passA_sheet.csv`; full study: `labels/full/passA_sheet.csv`)
- `categories` (full study only): the codes from the table under "Problem categories" that apply, separated by
  `;` (blank = none). A code that isn't in the table stops the pipeline; a new category goes into the table first.
- `problems`: short phrases in the rater's own words, separated by `;` (blank = none seen); in the full study only
  for problems no code fits. Each wording is mapped to a category in `category_map.csv` next to the sheet.
- smell columns: always `y` or `n`, never blank.
- `minutes`: whole minutes per item, including reading.
- `notes`: anything else, optional. Three pilot items say `unblinded in 3.9 check`: their source was seen during
  a check before labelling (a limit of the blinding).
- One page of 20 items per sitting (`output/<study>/passA/page_NN.html`). In the full study a batch is 100 items
  (5 pages); the codebook is final when two batches in a row add no new category. The rater doesn't open
  `output/<study>/sample.csv`.

## Smell rules (Pass A checklist)
Nine smells are ones the detectors flag and that need judgement (Assertion Roulette, Magic Number, Conditional
Test Logic, Exception Handling, Sensitive Equality, Sleepy Test, Duplicate Assert, General Fixture, no assertion
= AromaDr's Unknown Test). Three are smells neither detector implements (Eager Test, Indirect Testing, real files
or network): they come from Panichella et al. (2022), for comparison with their study and as problems no detector
can catch. Simple pattern smells need no judgement to see and are not on the checklist; their flags are checked
in Pass B.

### Assertion Roulette (`assertion_roulette`)
- Sources:
  - Panichella et al. (2022), Table 2. Definition (van Deursen et al. 2001): "A test that has multiple assertion statements that do not provide any description of why they failed." Their rule: "A test must have two or more assertions and neither has any explanatory message accompanying them."
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method contains more than one assertion statement without an explanation/message (parameter in the assertion method)"
- Rule: Panichella et al. (2022): two or more assertions, and none has a message. JS: message = the framework's optional message argument, e.g. `assert.equal(a, b, 'msg')`. An assertion = a call to `assert.*`, `t.*`, `expect(...)`, or `x.should...`.
- Borderline cases: 2026-11-10: two or more assertions; if even one has a message, it's a no (items 6, 41, 42, 121). Assertions inside an `assert.throws` validator count (item 35).
- Example: `detector-fixtures/mocha-assert/assertion-roulette.test.js`

### Eager Test (`eager_test`)
- Sources:
  - Panichella et al. (2022), Table 2. Definition (van Deursen et al. 2001): "A test that checks multiple different functionalities in one case, which makes it hard to read or understand." Their rule: "(1) The test must have more than one assertion and (2) at least one assertions is not on the result of a get method."
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method contains multiple calls to multiple production methods"
- Rule: Panichella et al. (2022), adapted to JS: more than one assertion, at least one is not on a plain read, **and** the assertions check different functionality. Plain read = a property access (`x.name`) or a function that only returns a stored value, in place of Java's get method. Several properties of one result, or the same function with different valid inputs, are one functionality; a normal case plus an error or invalid-input case of the same function are two.
- Borderline cases: 2026-11-07, item 24: count assertions as written: one assertion statement in a loop counts as one, however often it runs. Reading an input from a variable doesn't make the assertion a plain read.
- Example: Made up: `const p = parse('a,b'); assert.equal(p.length, 2); assert.equal(add(1, 2), 3);`

### Magic Number (`magic_number`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "An assertion method that contains a numeric literal as an argument"
- Rule: Peruma et al. (2020): an assertion has a numeric literal as a direct argument. JS: `assert.equal(x, 37)` is a yes. `assert.equal(f(37), y)` is a no: the number is an argument of `f`, not of the assertion. Explained or not is judged in Pass B.
- Borderline cases: 2026-11-07, item 30: numbers inside an array in an assertion are a no; only a number that is itself the argument counts. 2026-11-26 (full study, item 48): supertest's `.expect(200, ...)` is an assertion, so the status code is a yes.
- Example: Made up: `assert.equal(total, 37);`

### Conditional Test Logic (`conditional_test_logic`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method that contains one or more control statements (i.e., if, switch, conditional expression, for, foreach and while statement)"
- Rule: Peruma et al. (2020): the test contains a control statement. JS: `if`, `switch`, `?:`, `for`, `for...of`, `for...in`, `while`, `do...while`, `.forEach`.
- Borderline cases: 2026-11-07, item 34: a control statement in a hook is a no: only the test itself counts. 2026-11-10, items 12 and 66: a project method that loops, e.g. `db.forEach(...)`, counts as a loop.
- Example: `detector-fixtures/mocha-assert/conditional-test-logic.test.js`

### Exception Handling (`exception_handling`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method that contains either a throw statement or a catch clause"
- Rule: Peruma et al. (2020): the test contains a throw statement or a catch clause. JS: a promise's `.catch()` counts as a catch clause. `try/catch` that only calls `done(err)` is a yes. `assert.throws` and `assert.rejects` are a no: they are the framework's way of checking errors.
- Borderline cases: 2026-11-08, item 88: a throw or catch in a hook (e.g. `before`) is a no: only the test itself counts.
- Example: `detector-fixtures/mocha-assert/exception-handling.test.js`

### Sensitive Equality (`sensitive_equality`)
- Sources:
  - Panichella et al. (2022), Table 2. Definition (van Deursen et al. 2001): "When a test checks for equality through the use of the toString method." Their rule: "Any assert that checks the exact value of a String that is returned through a toString call is said to be sensitive."
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method invokes the toString() method of an object"
- Rule: Panichella et al. (2022): an assertion checks the exact string returned by a `toString()` call, on either side of the assertion. JS: `assert.equal(x.toString(), 'a')` and `assert.equal('a', x.toString())` are a yes. A test of `toString` itself is still a yes here; whether it is a problem is judged in Pass B.
- Borderline cases: 2026-11-08, items 78 and 116: only a `toString()` call counts. Other ways of turning a value into a string (e.g. `toISOString()`, `JSON.stringify(obj)`) are a no.
- Example: `detector-fixtures/mocha-assert/sensitive-equality.test.js`

### Uses real files or network (`real_files_or_network`)
- Sources:
  - Panichella et al. (2022), Table 2, two smells (definitions by van Deursen et al. 2001):
    - Mystery Guest: "Test case that accesses external resources such as files and databases, so that it is no longer self-contained." Their rule: "Discarded for automatically generated tests, since tools like EVOSUITE use runners that by definition mocks out all accesses to external resources."
    - Resource Optimism: "A test that makes optimistic assumptions about the state/existence of external resources." Their rule: the same (discarded for automatically generated tests).
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): Mystery Guest: "A test method containing object instances of files and databases classes"
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): Resource Optimism: "A test method utilizes an instance of a File class without calling the method exists(), isFile() or notExists() methods of the object"
- Rule: van Deursen et al. (2001) via Panichella et al. (2022), Mystery Guest and Resource Optimism as one: the test or its setup really touches something outside the test: the file system, a database, or the network. JS: `fs.*`, http(s) requests, real sockets, a real database. A mocked or stubbed version is a no. Difference from Panichella: they discarded these for EvoSuite tests because its runner mocks such access; LLM tests have no such runner.
- Borderline cases: 2026-11-08, item 102: building a path (e.g. `path.resolve(...)`) and passing it to a stub (sinon, proxyquire) is a no: no file is really opened or read. 2026-11-26 (full study, items 48 and 94): supertest (`request(app).get(...)`) starts a real local server and sends a real HTTP request, so it is a yes.
- Example: Made up: `const text = fs.readFileSync('input.json', 'utf8'); assert.ok(text);`

### Indirect Testing (`indirect_testing`)
- Sources: Panichella et al. (2022), Table 2. Definition (van Deursen et al. 2001): "Tests the class under test using methods from other classes." Their rule: "The presence of any assert that uses a method that is not part of the class under test."
- Rule: Panichella et al. (2022), adapted to JS: an assertion's argument calls a function of the project other than the one the test is about. The function a test is about = the one its name or describe block names; if neither does, the one it calls first. JS built-ins and Node modules don't count.
- Borderline cases: none yet.
- Example: Made up: in a test named 'parse splits text': `assert.equal(greet(parse('a,b')[0]), 'Hello, a');`

### Sleepy Test (`sleepy_test`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method that invokes the Thread.sleep() method"
- Rule: Peruma et al. (2020), adapted to JS: the test waits for time to pass. JS: `setTimeout` or a sleep helper used to wait, in place of `Thread.sleep()`. Mocha's `this.timeout()` and fake timers are a no.
- Borderline cases: 2026-11-10: any waiting inside the test block counts, also a `setTimeout` inside a callback or stub the test defines (items 137, 138, 144); waiting in a hook or the describe block doesn't (items 21, 91, 106, 124). Waiting for a timeout the test passes to the code counts (item 3).
- Example: Made up: `start(); setTimeout(() => { assert.ok(isDone()); done(); }, 500);`

### Duplicate Assert (`duplicate_assert`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method that contains more than one assertion statement with the same parameters"
- Rule: Peruma et al. (2020): the test has two or more assertions with the same method and the same arguments.
- Borderline cases: 2026-11-12, item 14: a different message is a different argument, so two assertions that differ only in their message are a no.
- Example: `detector-fixtures/mocha-assert/duplicate-assert.test.js`

### General Fixture (`general_fixture`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "Not all fields instantiated within the setUp method of a test class are utilized by all test methods in the same test class"
- Rule: adapted from Peruma et al. (2020) to one test at a time: a `before` or `beforeEach` hook creates something this test doesn't use. JS: variables assigned in `before`/`beforeEach` count. `after`/`afterEach` don't. If there is no hook, it's a no. Difference from tsDetect: it looks at all tests in a class; Pass A shows one test.
- Borderline cases: 2026-11-07, item 33: a function defined outside any hook and not used by the test is a no: only what a hook creates counts.
- Example: Made up: `beforeEach(() => { a = 1; b = 2; }); it('uses a', () => { assert.equal(a, 1); });`

### No assertion at all (`no_assertion`)
- Sources:
  - Peruma et al. (2020), tsDetect, Table 1 (detection rule): "A test method that does not contain a single assertion statement and @Test(expected) annotation parameter"
- Rule: Peruma et al. (2020), Unknown Test, adapted to JS: nothing in the test checks a result: no call to `assert.*`, `t.*`, `expect(...)` or `x.should...`, directly or in a helper the test calls. `assert.throws` replaces `@Test(expected)`, and counts as an assertion. A pending stub or an empty test is a yes. An assertion in commented-out code doesn't count.
- Borderline cases: 2026-11-12, items 49 and 132: assertions in a helper function the test calls count, so the test has assertions (no).
- Example: `detector-fixtures/mocha-assert/no-assertion.test.js`

## Other smells in the sources (not on the checklist)
Peruma et al. (2020), tsDetect, Table 1 (detection rules):
- Constructor Initialization: "A test class that contains a constructor declaration"
- Default Test: "A test class is named either ‘ExampleUnitTest’ or ‘ExampleInstrumentedTest’"
- Empty Test: "A test method that does not contain a single executable statement"
- Ignored Test: "A test method or class that contains the @Ignore annotation"
- Lazy Test: "Multiple test methods calling the same production method"
- Redundant Print: "A test method that invokes either the print or println or printf or write method of the System class"
- Redundant Assertion: "A test method that contains an assertion statement in which the expected and actual parameters are the same"

## Problem categories
A problem that recurs in the `problems` column becomes a category. Which wording goes to which category:
`labels/category_map.csv`. "Smell (RQ1.3)" = the detector smell(s) that should catch the category ("none" = no
detector smell covers it); the harm type is defined under "Pass B".

| Category | Rule (one line) | Smell (RQ1.3) | Harm type |
|---|---|---|---|
| `assertion_in_callback` | an assertion sits inside a callback, promise chain or helper, so it only runs if that code is reached | none | misses bugs |
| `too_many_comments` | comments make the test harder to read | SNUTS Overcommented Test | hard to maintain |
| `test_does_too_much` | many steps or calls around few assertions; closer to integration ("higher-order") testing | SNUTS Verbose Statement (partly) | hard to diagnose |
| `undescriptive_names` | a describe/it name or assertion message is wrong, broken or vague: it doesn't say what is checked, or says something the test doesn't do | SNUTS Anonymous Test, Identical Test Description | hard to maintain |
| `setup_cleanup_in_test` | setup or cleanup outside a hook: inside the test or in the describe body | none | hard to maintain |
| `many_cases_in_one_test` | several inputs/cases in one test (loop or repeated blocks); a parametrized-test candidate | Conditional Test Logic (loops only, AromaDr) | hard to diagnose |
| `function_defined_in_test` | a function is defined inside a test or describe block | none | hard to maintain |
| `hard_to_read` | hard to read for another reason (stubs, calculations in an assertion) | none | hard to maintain |
| `empty_test` | the test has no executable statement | AromaDr Empty Test, SNUTS Comments Only Test, AromaDr Unknown Test | misses bugs |
| `weak_assertion` | the assertion passes too easily ("frail") | none | misses bugs |
| `does_not_test_project` | runs code but none of the project's (placeholder or stand-in) | none | misses bugs |
| `console_logging` | prints with `console.log` | AromaDr Redundant Print | hard to maintain |
| `commented_out_code` | executable code left commented out | none | hard to maintain |
| `calls_nonexistent` | uses a library the project doesn't install, or a function the project doesn't have | none | false alarms |
| `mock_misses_code` | a stub or mock is set up but never reaches the code under test | none | misses bugs |
| `assertion_checks_wrong_thing` | passes or fails for a reason unrelated to the behaviour named (e.g. any crash satisfies `assert.throws(fn, Error)`) | none | misses bugs |
| `own_copy_of_project_code` | defines its own copy of project code instead of using it | none | misses bugs |
| `touches_private_internals` | reads or writes private fields (`_data`, `_queue`, ...) | none | hard to maintain |
| `wrong_arguments` | calls a project function with arguments its signature doesn't take | none | misses bugs |
| `expected_value_from_output` | expected values guessed or copied from what the code returned | none | misses bugs |
| `assertion_may_not_run` | an assertion is skipped by a condition, or errors are swallowed | Conditional Test Logic, Exception Handling | misses bugs |
| `depends_on_other_test` | needs an earlier test in the file to have run | none | false alarms |
| `random_input` | uses random input | none | false alarms |
| `undefined_variable` | uses a variable or constant that is never defined (typo, missing import), so the test crashes before it checks anything | none | false alarms |
| `skipped_test` | the test is switched off (`it.skip`, `xit`, `test.skip`), so it never runs | AromaDr Ignored Test | misses bugs |

### Borderline cases (categories)
Decided 2026-11-13 from the pilot's disagreements between the two raters; they apply from the full study (the
pilot labels stay as they are).
- `undescriptive_names`: a name that says something the test doesn't check (item 117), is garbled or
  ungrammatical (item 125), or doesn't say what is expected (item 46) is a yes. A `describe` that only names the
  unit under test (`describe('jsonfile.readFile')`, items 110, 128, 130) or a generic module name
  (`describe('GeoPoint Module')`, items 88, 163) is a no when the `it` name says what is expected.
- `setup_cleanup_in_test`: a stub or mock installed inside the test instead of a hook (item 134) is a yes; setup
  or cleanup in the `describe` body, outside any hook (item 84), is a yes; closing and reopening what the test
  checks, e.g. a database reopened to test persistence (item 74), is a no. 2026-11-26 (full study, items 165, 179,
  224, 229, 288, 296): creating objects in the `describe` body (`new Error(...)`, `jest.fn()`, an AST, an instance)
  is setup outside a hook, a yes; plain constant data there (strings, paths, a table of inputs) is a no.
- `too_many_comments`, 2026-11-30 (full study, after the second rater's labels): the pilot's reading holds.
  Comments that narrate the steps the code already shows count, even when there are only 2–4 of them; comments that
  explain what the code doesn't say (why a step is there, units, where a value comes from) don't.
- `expected_value_from_output`, 2026-11-30 (full study): a rater may check the project's source code to see that
  an expected value is wrong (the page cuts long functions short); a label made that way stands.

## Pass B
Pass B checks each detector flag on a sampled test: is the smell really there by its definition (`present`)?
If yes, is it a real problem (`real_problem`: real / not real / undecided, with a `reason`)? If no, why does the
detector disagree (`why_disagree`: threshold, word matching, framework not understood, indirect code, rule
differs, other)? In the full study, `real_problem` is judged on a random 50 flags per detector smell when it has
more (`real_sample` = 1 in the sheet), and reported as an estimate with its n.

### Harm types
Each smell and category has one harm type. A confirmed smell is a real problem when (1) its harm type happens in
this test and (2) the test could be written better without losing what it checks. The grouping is the study's
own; each type restates the harm the source definitions name (e.g. van Deursen et al. 2001: Eager Test "makes
it hard to read or understand", Assertion Roulette gives no "description of why they failed").
- **misses bugs**: the test can't fail when the code is wrong;
- **false alarms**: fails when the code is fine (timing, real files or network, exact text formatting);
- **hard to diagnose**: when it fails you can't tell why;
- **hard to maintain**: hard to read or change.

| Smell | Harm type | Why (the harm the definition names) |
|---|---|---|
| Assertion Roulette | hard to diagnose | "do not provide any description of why they failed" |
| Eager Test | hard to maintain | "makes it hard to read or understand" |
| Magic Number | hard to maintain | an unexplained number hides what is checked |
| Conditional Test Logic | misses bugs | branches or loops may skip assertions |
| Exception Handling | misses bugs | a try/catch can swallow the failure |
| Sensitive Equality | false alarms | fails when only the text format changes |
| Uses real files or network | false alarms | fails when the file or network isn't there |
| Indirect Testing | hard to diagnose | a failure points at the wrong class |
| Sleepy Test | false alarms | timing makes it fail at random |
| Duplicate Assert | hard to maintain | the same check twice adds nothing |
| General Fixture | hard to maintain | setup that most tests don't use |
| No assertion at all | misses bugs | nothing can fail |
| Anonymous Test (SNUTS) | hard to maintain | the name doesn't say what is tested |
| Comments Only Test (SNUTS) | misses bugs | nothing runs |
| Identical Test Description (SNUTS) | hard to diagnose | a failure can't be told apart from its twin |
| Non-Functional Statement (SNUTS) | hard to maintain | code that does nothing |
| Overcommented Test (SNUTS) | hard to maintain | comments bury the code |
| Verbose Statement (SNUTS) | hard to maintain | too long to read |
| Empty Test (AromaDr) | misses bugs | nothing runs |
| Redundant Print (AromaDr) | hard to maintain | output noise |
| Ignored Test (AromaDr) | misses bugs | the test never runs |
| Suboptimal Assert (SNUTS) | hard to maintain | a general assertion hides what is checked |

### Borderline cases (Pass B, 2026-11-12)
- **Real problem, Assertion Roulette with Node `assert` or tape:** not real when each assertion is on its own
  line (the failure names the line and both values); real when one assertion without a message runs in a loop,
  so the failure doesn't say which value failed (item 25).
- **Real problem, setup or cleanup inside the test:** a flag (e.g. Conditional Test Logic) is real when the
  flagged code *is* the setup or cleanup (item 4); when the flagged code does something else and the cleanup
  only sits inside it, it is not real, with a note that the cleanup is a separate problem (items 4, 8).
- **Real problem, try/catch that hands the error to `done(err)`:** not real: nothing is swallowed (item 4). Real
  when the catch also catches `assert.fail`'s own error, so the test passes when nothing was thrown (items 103,
  128).
- **Real problem, Conditional Test Logic over a fixed list:** a loop over a list defined in the test runs every
  assertion, so not real (items 8, 13).
- **Pending stub** (`it('name')` with no body): Empty Test and Unknown Test present; real problem undecided:
  it checks nothing, but Mocha reports it as pending, not as passed (items 52, 70, 159, 167).
- **Present, Anonymous Test:** the paper's threshold, fewer than two words; a two-word name is a no (threshold;
  items 25, 30, 53, 83).
- **Present, Identical Test Description:** only twins in the same `describe` block count; the same name in
  another `describe` of the file is a no (rule differs; items 51, 75, 79, 93).
- **Real problem, Non-Functional Statement:** an empty arrow function passed as a dummy input or callback is
  present but not real (items 72, 129, 147).
- **Real problem, Redundant Print:** a print guarded by an environment variable (`TEST_VERBOSE`) or one that only
  reports a failed cleanup is present but not real (items 4, 14, 25).
- **Present, Identical Test Description, 2026-11-27 (full study):** a twin in another `describe` block that has
  the same name is a no by the one-block rule (rule differs), though Mocha then prints the same full title twice;
  the repeated describe name is noted as a separate problem (crawler-url-parser, items 80, 252, 504, 607, 843, 1077).
- **Present, Suboptimal Assert, 2026-11-27 (full study):** only where the test's framework has the more specific
  matcher. q's tests run on jasmine 1.3, which has `toBeUndefined` and `toBeNull` but no `toHaveLength`, so
  `expect(x.length).toBe(0)` there is a no (items 276, 767, 860).

### Detector smells not on the checklist
Pass B judges these against the definitions in the papers the tools build on (SNUTS.js: Oliveira et al. 2024,
which takes three smells from Silva 2022; AromaDr: Jorge et al. 2021, which AromaDr, Silva et al. 2025, cites). `Tool:` = what the tool checks, from its code (SNUTS: lines in
`snuts-patch/src/common/detectors/singlePassRunner.js`); `Paper:` = the definition Pass B judges against.
- Anonymous Test (SNUTS). Tool: the test name (a string literal) has 2 words or fewer (lines 328-335). Paper: Oliveira et al. 2024, §2.1.1, p. 721: the name isn't descriptive enough to say what the test is for; threshold: fewer than two words (§4, p. 725).
- Comments Only Test (SNUTS). Tool: the test body has no statement, i.e. it is empty or holds only comments
  (lines 47-57, 337-340). Paper: Oliveira et al. 2024, §2.1.5, pp. 721–722: the test or test block is entirely commented out. (The tool flags empty bodies instead: a fully commented-out test is invisible to it.)
- Identical Test Description (SNUTS). Tool: an `it`/`test` name already used earlier in the same file, in any
  describe block (lines 372-377). Paper: Silva 2022, §5.1, pp. 9–10: "a repetição da descrição de dois ou mais it em um escopo de um bloco describe" (two or more `it` with the same description in one `describe` block). The Jest community's ESLint rule `jest/no-identical-title` uses the same scope: "two test suites or two test cases at the same level of a test suite"; the same name in a sibling suite "is fine". The tool compares across the whole file.
- Non-Functional Statement (SNUTS). Tool: any empty block `{}` without a comment, anywhere in the file, e.g.
  `() => {}` (lines 226-235). Paper: Silva 2022, §4.3, p. 8: "uso de uma instrução não funcional, por exemplo, pass do Python ou uma função de escopo vazio no JavaScript" (a statement that does nothing, e.g. a function with an empty body), adapted from the Python detector TEMPY (Fernandes et al. 2022). The tool checks the whole file.
- Overcommented Test (SNUTS). Tool: more than 5 distinct comments inside the test function (lines 179-208, 366-368). Paper: Oliveira et al. 2024, §2.1.2, p. 721: the test is excessively commented; threshold: more than 5 comments (§4, p. 725).
- Verbose Statement (SNUTS). Tool: any block with more than 13 statements, anywhere in the file (lines 220-224). Paper: Spadini et al. 2020, Tab. 1, p. 4 (Verbose Test, after Meszaros 2007): "A test that is too long and hard to understand", measured as the number of statements (Tab. 2); severity thresholds 13 (medium), 19 (high), 30 (very high) statements (Tab. 3, p. 6). Silva 2022 (§4.3, p. 8; App. B, Tab. 5) takes the threshold 13 from Spadini et al. The tool checks any block, not only tests.
- Empty Test (AromaDr). Tool: the test body is empty or fully commented out. Paper: Jorge et al. 2021, §2.1, p. 38: "a test method with no executable statements" (tsDetect, Peruma et al. 2020: "A test method that does not contain a single executable statement").
- Redundant Print (AromaDr). Tool: `console.log` and similar calls in the test. Paper: Jorge et al. 2021, §2.1, p. 38: "a test method with print statements, but test cases are executed with little or no human intervention".
- Ignored Test (AromaDr). Tool: a test skipped with `.skip`. Paper: Jorge et al. 2021, §2.1, p. 38: "a test method is suppressed from running" (tsDetect, Peruma et al. 2020: "A test method or class that contains the @Ignore annotation").
- Suboptimal Assert (SNUTS). Tool: a Jest `expect(x).toBe(...)` or `expect(x).not.toBe(...)` with `null`, `undefined` or `void`, `expect(x.length).toBe(n)`, or `expect(...)` with a comparison as its argument, e.g. `expect(a === b)` (lines 313-326). Paper: Wang et al. 2022 (PyNose), §III and Tab. II, p. 8: "A test case contains at least one of the suboptimal asserts", a less specific assertion where a more specific one exists, e.g. `assertEqual(X, None)` instead of `assertIsNone(X)`; the specific ones are "aimed at making the tests more specific and simplify the understanding of the testing logic". Silva 2022 (§3) takes it into JavaScript from PyNose. Jest's specific matchers: `toBeNull()`, `toBeUndefined()`, `toHaveLength(n)`, `toBe(b)`.

### What each tool flags (from the tools' code)
| Smell | Detector | What the tool checks |
|---|---|---|
| Anonymous Test | SNUTS | The test's name has 2 words or fewer. |
| Assertion Roulette | AromaDr | Several assertions, and at least one has no failure message. |
| Comments Only Test | SNUTS | The test body has no statement (empty, or comments only). |
| Complex Snapshot | SNUTS | A Jest snapshot longer than 50 lines. |
| Conditional Test Logic | both | SNUTS: any `if` in the file, even outside tests; loops ignored. AromaDr: `if`/loop logic in the test. |
| Duplicate Assert | AromaDr | The same assertion repeated with the same values. |
| Empty Test | AromaDr | The test body is empty or fully commented out. |
| Exception Handling | AromaDr | `try`/`catch`/`throw` instead of the framework's exception assertions. |
| General Fixture | SNUTS | Setup (`beforeEach`/`before`) creates things a test doesn't use. |
| Identical Test Description | SNUTS | A test name used before in the same file (any describe block). |
| Ignored Test | AromaDr | A test skipped with `.skip`. |
| Magic Number Test | AromaDr | An assertion compares against a number literal. |
| Non-Functional Statement | SNUTS | An empty block `{}` anywhere in the file, e.g. `() => {}`. |
| Only Test | SNUTS | `.only` left in, so the other tests silently don't run. |
| Overcommented Test | SNUTS | More than 5 comments in the test. |
| Redundant Print | AromaDr | `console.log` and similar calls left in the test. |
| Sensitive Equality | SNUTS | Equality checked through `toString()`, only on the expected value (so it misses `assert.equal(x.toString(), 'a')`, in Jest too). |
| Sleepy Test | AromaDr | The test waits with `setTimeout`. |
| Suboptimal Assert | SNUTS | A weaker Jest matcher where a precise one exists, e.g. `toBe(null)`. Jest only. |
| Test Without Description | SNUTS | An empty test name. |
| Transcripting Test | SNUTS | Print calls inside the test (like Redundant Print). |
| Unknown Test | AromaDr | No assertion found. Unpatched, it only knows `expect()`, so it fires on every Mocha + `assert` test. |
| Verbose Statement | SNUTS | A block with more than 13 statements, anywhere in the file. |
| Verify In Setup | SNUTS | Assertions in setup code. |

Unpatched, neither detector finds a test called `tape(…)`: both only know tests called `it`/`test`.
