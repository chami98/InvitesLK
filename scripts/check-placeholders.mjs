// Fails the build if copy that guests can see still contains "[...]" placeholders.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

// "[Bride's parents]" or "[Name]": capitalised or multi-word, unlike [href] or text-[0.6rem].
const PLACEHOLDER = /(^|[\s("'“>])\[\s*(?:[A-Z][^\][=:]*|[a-z]+[ '’][^\][=:]*)\]/;

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });

const problems = [];
for (const file of ["app", "components", "lib"].flatMap(files)) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (node) => {
    const isText =
      ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node);
    if (isText && PLACEHOLDER.test(node.text.replaceAll("&apos;", "'"))) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      problems.push(`${file}:${line + 1}  ${node.text.trim().replace(/\s+/g, " ").slice(0, 80)}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

if (problems.length) {
  console.error(`Unfilled placeholders found:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("No unfilled placeholders.");
