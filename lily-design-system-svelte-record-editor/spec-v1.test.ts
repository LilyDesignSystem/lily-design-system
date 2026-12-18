// The v1 rules of spec/record-editor that no other test covered (tasks.md P86-T5): the exports every public prop and
// callback needs, Enter in a paragraph is a line break (only a single-line field confirms), and closeIcon replaces the
// built-in close icon.
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import * as api from "./index.js";
import type {
    RecordAttributeValue,
    RecordDraftOptions,
    RecordEditorDone,
    RecordEditorInvalid,
} from "./index.js";

describe("exports (spec 2.1)", () => {
    test("resolveAttributes and the documented functions are exported", () => {
        for (const name of [
            "RecordEditor",
            "RecordEditorFields",
            "RecordEditorDialog",
            "createRecordDraft",
            "required",
            "maxCodePoints",
            "maxLength",
            "maxItemCodePoints",
            "notAfterToday",
            "localToday",
            "itemsOf",
            "valueOf",
            "resolveAttributes",
            "RECORD_FIELD_KINDS",
            "measureText",
            "textLength",
        ])
            expect(api, name).toHaveProperty(name);
        expect(api.resolveAttributes({ rows: 4, max: () => "2026-12-17" })).toEqual({
            rows: 4,
            max: "2026-12-17",
        });
    });

    test("the callback and option types are exported (a type error fails svelte-check)", () => {
        const options: RecordDraftOptions<"title"> = { baseline: {} };
        const done: RecordEditorDone<"title"> = {
            kind: "done",
            patch: {},
            base: {},
            intent: "another",
        };
        const invalid: RecordEditorInvalid<"title"> = {
            kind: "invalid",
            first: "title",
            errors: {},
            fieldIds: {},
        };
        const value: RecordAttributeValue = true;
        expect([options.baseline, done.intent, invalid.first, value]).toEqual([
            {},
            "another",
            "title",
            true,
        ]);
    });
});

describe("RecordEditor (spec 2.5, rule 16)", () => {
    test("Enter in a paragraph is a line break and does not confirm", async () => {
        const user = userEvent.setup();
        const onconfirm = vi.fn();
        const draft = api.createRecordDraft(
            [{ key: "vision", kind: "paragraph", label: "Vision" }],
            {
                vision: "One",
            },
        );
        render(api.RecordEditor, {
            // testing-library cannot infer the generic K; the existing tests widen the draft the same way.
            props: {
                draft: draft as unknown as api.RecordDraft<string>,
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
                onconfirm,
            },
        });
        const vision = screen.getByRole("textbox", { name: "Vision" }) as HTMLTextAreaElement;
        await user.type(vision, "{Enter}Two");
        expect(onconfirm).not.toHaveBeenCalled();
        expect(vision.value).toBe("One\nTwo");
    });
});

describe("RecordEditorDialog (spec 2.6, rule 20)", () => {
    const body = createRawSnippet(() => ({ render: () => "<p>Body</p>" }));

    test("closeIcon replaces the built-in icon; the button keeps its name", () => {
        const closeIcon = createRawSnippet(() => ({
            render: () => '<svg data-own-icon="x"></svg>',
        }));
        render(api.RecordEditorDialog, {
            props: { open: true, heading: "Edit", closeLabel: "Close", children: body, closeIcon },
        });
        const close = screen.getByRole("button", { name: "Close" });
        expect(close.querySelector("[data-own-icon]")).not.toBeNull();
        expect(close.querySelectorAll("svg")).toHaveLength(1);
    });

    test("without closeIcon the built-in icon is drawn", () => {
        render(api.RecordEditorDialog, {
            props: { open: true, heading: "Edit", closeLabel: "Close", children: body },
        });
        const close = screen.getByRole("button", { name: "Close" });
        expect(close.querySelector("svg")).not.toBeNull();
        expect(close.querySelector("[data-own-icon]")).toBeNull();
    });
});
