import fs from "node:fs";
import path from "node:path";
const installed = new Map();
function record(dir) {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(dir, "package.json"), "utf8"),
    );
    installed.set(`${pkg.name}@${pkg.version}`, {
      name: pkg.name,
      version: pkg.version,
      license: pkg.license ?? "See package LICENSE",
      installed: true,
    });
  } catch {
    /* scope directory or optional absent package */
  }
}
for (const entry of fs.readdirSync("node_modules/.pnpm", {
  withFileTypes: true,
})) {
  if (!entry.isDirectory() || entry.name === "node_modules") continue;
  const modules = path.join("node_modules/.pnpm", entry.name, "node_modules");
  if (!fs.existsSync(modules)) continue;
  for (const name of fs.readdirSync(modules)) {
    const dir = path.join(modules, name);
    if (name.startsWith("@"))
      for (const child of fs.readdirSync(dir)) record(path.join(dir, child));
    else record(dir);
  }
}
const entries = [...installed.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
fs.writeFileSync(
  "docs/dependency-licenses.json",
  JSON.stringify(entries, null, 2) + "\n",
);
