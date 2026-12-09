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

test("ignores multiline block comments", () => {
  const documented = `shared Query = let
    /* Explain why this value exists.
       This comment spans multiple lines. */
    Value = 1
  in Value;`;
  const compact = "shared Query=let Value=1 in Value;";

  assert.equal(
    normalizeMashupForComparison(documented),
    normalizeMashupForComparison(compact),
  );
});

test("ends a block comment at the first closing marker", () => {
  const before = "shared Query = /* explain the /* marker */ 1;";
  const after = "shared Query = /* explain the /* marker */ 2;";

  assert.notEqual(
    normalizeMashupForComparison(before),
    normalizeMashupForComparison(after),
  );
  assert.equal(
    normalizeMashupForComparison(before),
    normalizeMashupForComparison("shared Query = 1;"),
  );
});

test("preserves unterminated block comments as substantive content", () => {
  const valid = "section Section1; shared Query = 1;";
  const invalid = `${valid} /* unfinished`;

  assert.notEqual(
    normalizeMashupForComparison(valid),
    normalizeMashupForComparison(invalid),
  );
  assert.match(normalizeMashupForComparison(invalid), /\/\* unfinished/);
});

test("preserves token boundaries when removing comments", () => {
  const separated = `shared Query = let
    x = true,
    notx = true
  in not/* explanation */x;`;
  const joined = `shared Query = let
    x = true,
    notx = true
  in notx;`;

  assert.notEqual(
    normalizeMashupForComparison(separated),
    normalizeMashupForComparison(joined),
  );
});

test("recognizes every M line-comment terminator", () => {
  for (const terminator of ["\r", "\n", "\u0085", "\u2028", "\u2029"]) {
    const documented = `// Explain the query.${terminator}shared Query = 1;`;
    const compact = "shared Query=1;";

    assert.equal(
      normalizeMashupForComparison(documented),
      normalizeMashupForComparison(compact),
      `failed for U+${terminator.codePointAt(0).toString(16).padStart(4, "0")}`,
    );
  }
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
