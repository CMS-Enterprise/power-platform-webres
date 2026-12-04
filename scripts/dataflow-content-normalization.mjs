export function normalizeMashupForComparison(value) {
  let output = "";
  let inQuotedText = false;
  let inLineComment = false;
  let blockCommentDepth = 0;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    const next = value[index + 1];

    if (inLineComment) {
      if (char === "\n" || char === "\r") {
        inLineComment = false;
      }
      continue;
    }

    if (blockCommentDepth > 0) {
      if (char === "/" && next === "*") {
        blockCommentDepth += 1;
        index += 1;
      } else if (char === "*" && next === "/") {
        blockCommentDepth -= 1;
        index += 1;
      }
      continue;
    }

    if (inQuotedText) {
      output += char;

      if (char === '"') {
        if (next === '"') {
          output += next;
          index += 1;
        } else {
          inQuotedText = false;
        }
      }

      continue;
    }

    if (char === '"') {
      inQuotedText = true;
      output += char;
      continue;
    }

    if (char === "/" && next === "/") {
      inLineComment = true;
      index += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      blockCommentDepth = 1;
      index += 1;
      continue;
    }

    if (/\s/.test(char)) {
      continue;
    }

    output += char;
  }

  return output;
}
