import assert from "node:assert/strict";
import test from "node:test";
import { normalizeMashupForComparison } from "./dataflow-content-normalization.mjs";

test("ignores whitespace and line comments outside quoted text", () => {
  const documented = `
    section Section1;
    // Explain why this query exists.
    shared Query = let Value = 1 in Value;
  `;
  const compact = "section Section1; shared Query=let Value=1 in Value;";

  assert.equal(
    normalizeMashupForComparison(documented),
    normalizeMashupForComparison(compact),
  );
});

test("ignores block comments, including nested comments", () => {
  const documented = `shared Query = let
    /* outer comment
       /* nested comment */
    */
    Value = 1
  in Value;`;
  const compact = "shared Query=let Value=1 in Value;";

  assert.equal(
    normalizeMashupForComparison(documented),
    normalizeMashupForComparison(compact),
  );
});

test("preserves comment markers inside text values", () => {
  const source = 'shared Url = "https://example.test/path/*value*/";';
  const changed = 'shared Url = "https://example.test/path/*changed*/";';

  assert.notEqual(
    normalizeMashupForComparison(source),
    normalizeMashupForComparison(changed),
  );
  assert.match(normalizeMashupForComparison(source), /\/\*value\*\//);
});

test("preserves comment markers and escaped quotes inside quoted identifiers", () => {
  const source = 'shared #"Query // name ""one""" = 1;';
  const changed = 'shared #"Query // name ""two""" = 1;';

  assert.notEqual(
    normalizeMashupForComparison(source),
    normalizeMashupForComparison(changed),
  );
});

test("retains substantive M changes", () => {
  const before = "shared Query = let Value = 1 in Value;";
  const after = "shared Query = let Value = 2 in Value;";

  assert.notEqual(
    normalizeMashupForComparison(before),
    normalizeMashupForComparison(after),
  );
});
