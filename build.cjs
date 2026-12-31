const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const check = process.argv.includes("--check");
if (check) {
  const manifest = require("./manifest.json");
  const pkg = require("./package.json");
  assert.equal(manifest.version, pkg.version);
  assert.equal(manifest.id, pkg.name);
}

// Keep source filenames distinct from the release files removed by clean builds.
for (const [input, output] of [["src/palette.js", "main.js"], ["src/palette.css", "styles.css"]]) {
  const source = fs.readFileSync(path.join(__dirname, input));
  const target = path.join(__dirname, output);
  if (check) {
    assert(fs.readFileSync(target).equals(source), output + " differs from source");
  } else {
    fs.writeFileSync(target, source);
  }
}
