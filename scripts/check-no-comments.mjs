import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import ts from "typescript";

const roots = ["src", "scripts", "next.config.ts", "eslint.config.mjs"];
const scriptKinds = new Map([
  [".ts", ts.ScriptKind.TS],
  [".tsx", ts.ScriptKind.TSX],
  [".js", ts.ScriptKind.JS],
  [".mjs", ts.ScriptKind.JS],
]);

const listFiles = (path) =>
  statSync(path).isDirectory()
    ? readdirSync(path).flatMap((name) => listFiles(join(path, name)))
    : scriptKinds.has(extname(path))
      ? [path]
      : [];

const violations = [];

for (const file of roots.flatMap(listFiles)) {
  const text = readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, scriptKinds.get(extname(file)));
  const seen = new Set();
  const report = (ranges) => {
    for (const range of ranges ?? []) {
      if (!seen.has(range.pos)) {
        seen.add(range.pos);
        const { line } = source.getLineAndCharacterOfPosition(range.pos);
        violations.push(`${file}:${line + 1}: comment`);
      }
    }
  };
  const visit = (node) => {
    if (node.kind !== ts.SyntaxKind.JsxText) {
      report(ts.getLeadingCommentRanges(text, node.getFullStart()));
      report(ts.getTrailingCommentRanges(text, node.getEnd()));
    }
    for (const child of node.getChildren(source)) {
      visit(child);
    }
  };
  visit(source);
}

if (violations.length > 0) {
  console.error(violations.join("\n"));
  process.exit(1);
}
console.log("No comments found.");
