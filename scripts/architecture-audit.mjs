import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const root = process.cwd();
const ignored = new Set([
  "node_modules",
  ".pnpm-store",
  ".turbo",
  ".git",
  ".migration-backup",
  "test-results",
  "playwright-report",
]);
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      ignored.has(e.name)
        ? []
        : e.isDirectory()
          ? walk(path.join(dir, e.name))
          : [path.join(dir, e.name)],
    );
}
const all = walk(root);
const manifests = [
  "apps/frontend",
  "apps/backend",
  "packages/shared",
  "packages/game-core",
  "packages/database",
].map((dir) => ({
  dir,
  manifest: JSON.parse(
    fs.readFileSync(path.join(root, dir, "package.json"), "utf8"),
  ),
}));
const rootManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const issues = [];
let importsChecked = 0;
const allowed = {
  "@zte/frontend": ["@zte/shared", "@zte/game-core", "@zte/database"],
  "@zte/backend": ["@zte/shared", "@zte/database"],
  "@zte/shared": [],
  "@zte/game-core": ["@zte/shared"],
  "@zte/database": ["@zte/shared"],
};
for (const { dir, manifest } of manifests) {
  for (const [name, range] of Object.entries(manifest.dependencies ?? {}))
    if (
      name.startsWith("@zte/") &&
      (range !== "workspace:*" || !allowed[manifest.name].includes(name))
    )
      issues.push({ file: dir + "/package.json", rule: "workspace-boundary" });
  for (const file of walk(path.join(root, dir, "src")).filter((f) =>
    /\.tsx?$/.test(f),
  )) {
    const text = fs.readFileSync(file, "utf8");
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    const check = (specifier) => {
      importsChecked++;
      const relative = path.relative(root, file).replaceAll("\\", "/");
      if (specifier.startsWith(".")) {
        const target = path.resolve(path.dirname(file), specifier);
        if (!target.startsWith(path.resolve(dir) + path.sep))
          issues.push({
            file: relative,
            rule: "cross-package-relative-import",
          });
        return;
      }
      if (specifier.startsWith("node:")) return;
      const dependency = specifier.startsWith("@")
        ? specifier.split("/").slice(0, 2).join("/")
        : specifier.split("/")[0];
      const test = /\.test\.tsx?$/.test(file);
      if (
        !(dependency in (manifest.dependencies ?? {})) &&
        !(
          test &&
          (dependency in (manifest.devDependencies ?? {}) ||
            dependency in rootManifest.devDependencies)
        )
      )
        issues.push({
          file: relative,
          rule: "undeclared-runtime-dependency",
          dependency,
        });
      if (
        !test &&
        ["@zte/shared", "@zte/game-core"].includes(manifest.name) &&
        [
          "react",
          "@babylonjs/core",
          "@supabase/supabase-js",
          "@zte/database",
        ].includes(dependency)
      )
        issues.push({ file: relative, rule: "impure-domain" });
    };
    function visit(node) {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      )
        check(node.moduleSpecifier.text);
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
const patterns = [
  ["supabase-secret", /sb_secret_[A-Za-z0-9_-]{16,}/],
  [
    "jwt-literal",
    /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,
  ],
  ["private-key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["database-password-url", /postgres(?:ql)?:\/\/[^\s/:]+:[^\s@<>]+@/],
];
let scanned = 0;
for (const file of all.filter(
  (f) =>
    /\.(?:[cm]?js|tsx?|json|ya?ml|sql|md|html|css)$/.test(f) ||
    path.basename(f).startsWith(".env"),
)) {
  const text = fs.readFileSync(file, "utf8");
  scanned++;
  for (const [rule, regex] of patterns)
    if (regex.test(text))
      issues.push({
        file: path.relative(root, file).replaceAll("\\", "/"),
        rule,
      });
}
const envFiles = all
  .filter((f) => path.basename(f).startsWith(".env") && !f.endsWith(".example"))
  .map((f) => path.relative(root, f).replaceAll("\\", "/"));
for (const file of all.filter((f) => f.endsWith(".env.example"))) {
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (/^(?:VITE_)?SUPABASE_\w+=\S+/.test(line))
      issues.push({
        file: path.relative(root, file),
        rule: "nonempty-credential-template",
      });
  }
}
const report = {
  date: new Date().toISOString(),
  workspaces: manifests.map((x) => x.manifest.name),
  importsChecked,
  filesScannedForCredentialPatterns: scanned,
  environmentFilesPresent: envFiles,
  gitHistoryAvailable: fs.existsSync(".git"),
  issues,
  note: "Pattern scan only, not a guarantee of absence of every possible secret. Values are never printed. Real provider connectivity is not tested.",
};
fs.writeFileSync(
  "docs/architecture-checks.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
if (issues.length) process.exitCode = 1;
