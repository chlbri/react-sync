---
name: analyze-tests
description:
  Measure the inline length of `test()` candidates to decide whether each should be
  formatted as a **single-line** or **multi-line** test. Use when determining the
  correct format for new or refactored `test()` calls in `*.test.ts` files.
---

# Analyze Tests

Measure the inline length of `test()` candidates to decide whether each should be
formatted as a **single-line** or **multi-line** test.

## Usage

1. Open `.agents/skills/analyze-tests/analyze_tests.py`.
2. Replace the `tests` list with the candidate inline forms (one string per test,
   written as it would appear on a single line).
3. Adjust `indent` to match the nesting level (4 spaces per `describe` level).
4. Run:

```bash
python3 .agents/skills/analyze-tests/analyze_tests.py
```

The script reads the threshold from the repository root formatter configuration
(`fmt.printWidth` in the root `vite.config.ts`, or `printWidth` in `.prettierrc.yml`)
and falls back to `80`.

## Output

Each line shows the total character count, a `SINGLE`/`MULTI` mark, and a preview of
the test string:

```
 69 [SINGLE] (printWidth 85): test('#02 => is defined', () => expect(scheduler).
 89 [MULTI ] (printWidth 85): test('#02 => initial status is "idle"', () => exp
```

## Decision rule

| Mark     | Format to use                                                                           |
| -------- | --------------------------------------------------------------------------------------- |
| `SINGLE` | `test('...', () => expect(...));` on one line — no blank line with an adjacent `SINGLE` |
| `MULTI`  | `() => { … }` block form — exactly one blank line before **and** after                  |

A test is `SINGLE` when `len(indent + inline_form) <= printWidth`; otherwise it is
`MULTI` and must use the block form.

## When to use

Run this before editing a test file whenever you need to determine the correct format
for new or refactored `test()` calls (see
`.github/instructions/organize-tests.instructions.md` § 3).
