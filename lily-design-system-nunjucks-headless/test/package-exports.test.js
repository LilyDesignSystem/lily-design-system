// The imports the docs tell an app to write resolve by the package's own name. Node dropped the "./components/" form of an
// export in version 17, so every one of them failed until 2026-12-19.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const scripts = pkg.files.filter((file) => /^components\/.*\.js$/.test(file));

it("lists scripts to check", () => expect(scripts.length).toBeGreaterThan(30));

it.each([...scripts, "components/button/macro.njk"])("%s resolves", (file) => {
    expect(require.resolve(`${pkg.name}/${file}`).endsWith(file)).toBe(true);
});
