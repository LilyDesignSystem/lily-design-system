// The bill of materials names every dependency, its licence and what may be installed (bin/generate-sbom, tasks.md P41-T5b).
import assert from "node:assert/strict";
import { test } from "node:test";
import lib from "./generate-sbom";

const grid = {
    ecosystem: "npm",
    name: "@lilydesignsystem/x-grid",
    version: "1.2.3",
    licence: "MIT OR Apache-2.0",
    needs: [
        {
            name: "@lilydesignsystem/x-headless",
            range: ">=1 <2",
            kind: "peerDependencies",
            optional: false,
        },
        { name: "x", range: "^5", kind: "peerDependencies", optional: false },
        { name: "y", range: "^1", kind: "peerDependencies", optional: true },
    ],
};
const own = new Map([["npm\t@lilydesignsystem/x-headless", { licence: "MIT" }]]);
const others = new Map([
    ["npm\tx", "MIT"],
    ["npm\ty", "ISC"],
]);

test("the package, what it needs, and how they join", () => {
    const bom = lib.sbom(grid, own, others);
    assert.equal(bom.metadata.component.purl, "pkg:npm/%40lilydesignsystem/x-grid@1.2.3");
    assert.deepEqual(bom.metadata.component.licenses, [{ expression: "MIT OR Apache-2.0" }]);
    assert.deepEqual(
        bom.components.map((c) => [
            c.name,
            c.scope,
            c.licenses[0].license.id,
            c.properties[1].value,
        ]),
        [
            ["@lilydesignsystem/x-headless", "required", "MIT", ">=1 <2"],
            ["x", "required", "MIT", "^5"],
            ["y", "optional", "ISC", "^1"],
        ],
    );
    assert.deepEqual(
        bom.dependencies[0].dependsOn,
        bom.components.map((c) => c["bom-ref"]),
    );
});

test("a dependency with no recorded licence is refused", () => {
    assert.throws(() => lib.sbom(grid, own, new Map()), /needs x, which has no licence/);
});

test("the same commit gives the same documents, one file each", () => {
    const [a, b] = [lib.documents(), lib.documents()];
    assert.deepEqual(a, b);
    assert.equal(new Set(a.map((d) => d.file)).size, a.length);
    assert.ok(a.length > 200);
});
