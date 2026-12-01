// node --test .claude/hooks/point-to-canonical.test.mjs (tasks.md P60-T4)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { decide } from "./point-to-canonical.mjs";

const root = "/work/lily-design-system";
const edit = (file_path, tool_name = "Edit") => ({
    hook_event_name: "PreToolUse",
    tool_name,
    tool_input: { file_path },
});

test("the site's copy of the button contract asks, naming the source and the sync", () => {
    const answer = decide(
        edit(`${root}/lilydesignsystem.github.io/src/routes/components/button/AGENTS.md`),
    );
    assert.equal(answer.hookSpecificOutput.permissionDecision, "ask");
    assert.match(
        answer.hookSpecificOutput.permissionDecisionReason,
        /edit components\/button\/AGENTS\.md instead/,
    );
    assert.match(
        answer.hookSpecificOutput.permissionDecisionReason,
        /bin\/sync-site-component-docs/,
    );
});

test("the copies of index.md and spec/index.md ask too, for Write as well as Edit", () => {
    for (const rel of ["index.md", "spec/index.md"]) {
        const answer = decide(
            edit(
                `${root}/lilydesignsystem.github.io/src/routes/components/date-field/${rel}`,
                "Write",
            ),
        );
        assert.match(
            answer.hookSpecificOutput.permissionDecisionReason,
            new RegExp(`components/date-field/${rel.replace(".", "\\.")}`),
        );
    }
});

test("the canonical source passes untouched", () => {
    assert.equal(decide(edit(`${root}/components/button/AGENTS.md`)), null);
});

test("an unrelated file passes untouched, including the site page that is generated another way", () => {
    assert.equal(decide(edit(`${root}/tasks.md`)), null);
    assert.equal(
        decide(
            edit(`${root}/lilydesignsystem.github.io/src/routes/components/button/+page.svelte`),
        ),
        null,
    );
    assert.equal(decide({ tool_name: "Bash", tool_input: { command: "echo hi" } }), null);
});

test("run as a hook: prints the decision for a copy and nothing for a source", () => {
    const script = fileURLToPath(new URL("./point-to-canonical.mjs", import.meta.url));
    const run = (event) =>
        execFileSync("node", [script], { input: JSON.stringify(event) }).toString();
    const out = JSON.parse(
        run(edit(`${root}/lilydesignsystem.github.io/src/routes/components/button/AGENTS.md`)),
    );
    assert.equal(out.hookSpecificOutput.permissionDecision, "ask");
    assert.equal(run(edit(`${root}/components/button/AGENTS.md`)), "");
});
