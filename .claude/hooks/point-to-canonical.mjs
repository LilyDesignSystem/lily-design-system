#!/usr/bin/env node
// An opt-in Claude Code PreToolUse hook (tasks.md P60-T4, spec/lessons/dhcw-design-system-factory). When an edit targets a
// docs-site copy of a component's Markdown, it asks first and names the canonical file and the generator, because
// bin/sync-site-component-docs overwrites the copy. It covers the file-editing tools only: a shell command that writes the
// copy is out of its scope, and bin/sync-site-component-docs --check (in bin/test) still catches the drift.
//
// Not enabled by default. To try it, add to .claude/settings.local.json (yours, untracked):
//   "hooks": { "PreToolUse": [{ "matcher": "Edit|Write|MultiEdit|NotebookEdit",
//     "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/point-to-canonical.mjs\"" }] }] }
// Tests: node --test .claude/hooks/point-to-canonical.test.mjs

import { readFileSync } from "node:fs";
import path from "node:path";

const SITE_COPY =
    /(?:^|\/)lilydesignsystem\.github\.io\/src\/routes\/components\/([a-z0-9-]+)\/(index\.md|AGENTS\.md|spec\/index\.md)$/;

/** The answer for one hook event: an "ask" decision for a site copy, or null to let the edit through untouched. */
export function decide(event) {
    const file = event?.tool_input?.file_path ?? event?.tool_input?.notebook_path;
    if (typeof file !== "string") return null;
    const normalised = file.split(path.sep).join("/");
    const match = normalised.match(SITE_COPY);
    if (!match) return null;
    const [, slug, relative] = match;
    const source = `components/${slug}/${relative}`;
    return {
        hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "ask",
            permissionDecisionReason:
                `This is a generated copy: edit ${source} instead, then run bin/sync-site-component-docs. ` +
                "An edit here is overwritten by the next sync, and bin/sync-site-component-docs --check fails until then.",
        },
    };
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const event = JSON.parse(readFileSync(0, "utf-8") || "{}");
    const answer = decide(event);
    if (answer) process.stdout.write(JSON.stringify(answer));
}
