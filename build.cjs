const fs = require("node:fs");
const assert = require("node:assert/strict");
const manifest = require("./manifest.json");
const pkg = require("./package.json");

assert.equal(manifest.version, pkg.version);
assert.equal(manifest.id, pkg.name);
for (const name of ["main.js", "styles.css"]) {
  const source = fs.readFileSync("src/" + name);
  if (process.argv.includes("--check")) {
    assert(fs.readFileSync(name).equals(source), name + " differs from source");
  } else {
    fs.writeFileSync(name, source);
  }
}
