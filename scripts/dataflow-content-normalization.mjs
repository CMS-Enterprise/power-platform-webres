const LINE_TERMINATORS = new Set(["\r", "\n", "\u0085", "\u2028", "\u2029"]);
const MULTI_CHARACTER_OPERATORS = ["...", "=>", "<=", ">=", "<>", "??", ".."];

export function normalizeMashupForComparison(value) {
  const tokens = [];

  for (let index = 0; index < value.length; ) {
    const char = value[index];
    const next = value[index + 1];

    if (isWhitespace(char)) {
      index += 1;
      continue;
    }

    if (char === "/" && next === "/") {
      index += 2;
      while (index < value.length && !LINE_TERMINATORS.has(value[index])) {
        index += 1;
      }
      continue;
    }

    if (char === "/" && next === "*") {
      const start = index;
      index += 2;
      while (
        index < value.length &&
        !(value[index] === "*" && value[index + 1] === "/")
      ) {
        index += 1;
      }
      if (index < value.length) {
        index += 2;
      } else {
        tokens.push(value.slice(start));
      }
      continue;
    }

    if (char === '"' || (char === "#" && next === '"')) {
      const start = index;
      index += char === "#" ? 2 : 1;

      while (index < value.length) {
        if (value[index] !== '"') {
          index += 1;
          continue;
        }

        if (value[index + 1] === '"') {
          index += 2;
          continue;
        }

        index += 1;
        break;
      }

      tokens.push(value.slice(start, index));
      continue;
    }

    if (isWordCharacter(char)) {
      const start = index;
      index += 1;
      while (index < value.length && isWordCharacter(value[index])) {
        index += 1;
      }
      tokens.push(value.slice(start, index));
      continue;
    }

    const operator = MULTI_CHARACTER_OPERATORS.find((candidate) =>
      value.startsWith(candidate, index),
    );
    if (operator) {
      tokens.push(operator);
      index += operator.length;
      continue;
    }

    tokens.push(char);
    index += 1;
  }

  return JSON.stringify(tokens);
}

function isWhitespace(char) {
  return char !== undefined && (/\s/u.test(char) || char === "\u0085");
}

function isWordCharacter(char) {
  return char !== undefined && /[\p{L}\p{M}\p{N}\p{Pc}]/u.test(char);
}
