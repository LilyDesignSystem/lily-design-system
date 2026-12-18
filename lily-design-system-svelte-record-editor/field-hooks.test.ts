/// <reference types="vite/client" />
// RecordEditor fields carry Field's hooks (tasks.md P93-T3): each field renders `field record-editor-field`, its label
// `field-label`, its hint `field-description`, its error `field-error` with `field-error-prefix`, a set is a
// <fieldset>, and `adjacent` sits with the control in `record-editor-control-row`. Every reference theme's Field rules
// then match a record-editor field.
import { describe, expect, test } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet, flushSync } from "svelte";
import RecordEditor from "./RecordEditor.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";

type Key = "code" | "title" | "tags";
const fields: RecordField<Key>[] = [
    { key: "code", kind: "fixed", label: "Code", hint: "Set by the system" },
    {
        key: "title",
        kind: "text",
        label: "Title",
        hint: "As people say it",
        validate: required("Enter a title"),
    },
    {
        key: "tags",
        kind: "set",
        label: "Tags",
        hint: "Any that apply",
        options: [
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" },
        ],
    },
];

const adjacent = createRawSnippet(() => ({ render: () => '<button type="button">Today</button>' }));

function setup(withAdjacent = false) {
    const draft = createRecordDraft(fields, { code: "R1", title: "", tags: "" });
    const result = render(RecordEditor, {
        props: {
            draft: draft as unknown as RecordDraft<string>,
            label: "Edit",
            confirmLabel: "Done",
            cancelLabel: "Cancel",
            errorPrefix: "Error:",
            ...(withAdjacent ? { adjacent } : {}),
        },
    });
    draft.confirm();
    flushSync();
    const field = (key: Key) =>
        result.container.querySelector(`[data-key="${key}"]`) as HTMLElement;
    return { ...result, field };
}

describe("Field's hooks", () => {
    test("each field, label, hint, error and prefix has Field's class beside its own", () => {
        const { field } = setup();
        for (const key of ["code", "title", "tags"] as const) {
            expect(field(key).classList.contains("field"), key).toBe(true);
            expect(field(key).classList.contains("record-editor-field"), key).toBe(true);
            expect(
                field(key).querySelector(".field-label.record-editor-label"),
                key,
            ).not.toBeNull();
            expect(
                field(key).querySelector(".field-description.record-editor-hint"),
                key,
            ).not.toBeNull();
        }
        const error = field("title").querySelector(".field-error.record-editor-error")!;
        expect(error.textContent).toBe("Error: Enter a title");
        expect(
            error.querySelector(".field-error-prefix.record-editor-error-prefix")?.textContent,
        ).toBe("Error:");
        expect(field("tags").tagName).toBe("FIELDSET");
        expect(field("tags").querySelector("legend.field-label")?.textContent).toBe("Tags");
    });

    test("adjacent sits with the control in record-editor-control-row; without it there is no row", () => {
        const { field } = setup(true);
        const row = field("title").querySelector(".record-editor-control-row")!;
        expect(row.querySelector("input")?.id).toBeTruthy();
        expect(row.querySelector("button")?.textContent).toBe("Today");
        document.body.innerHTML = "";
        const plain = setup(false);
        expect(plain.field("title").querySelector(".record-editor-control-row")).toBeNull();
    });
});

// Each theme's own rules for Field's hooks; a rule that names a hook matches the record editor's element.
// The reference themes as text (vite.config.js lets Vitest load them).
const themes = import.meta.glob("../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const hooks = [
    "field",
    "field-label",
    "field-description",
    "field-error",
    "field-error-prefix",
] as const;

test("every reference theme's Field rules match a record-editor field", () => {
    const names = Object.keys(themes);
    expect(names.length).toBe(74);
    const { field } = setup();
    const element = {
        field: field("title"),
        "field-label": field("title").querySelector("label")!,
        "field-description": field("title").querySelector(".record-editor-hint")!,
        "field-error": field("title").querySelector(".record-editor-error")!,
        "field-error-prefix": field("title").querySelector(".record-editor-error-prefix")!,
    };
    for (const name of names) {
        // Each selector list once per theme, comments out, the record-editor alternatives taken out, so a match is
        // through Field's class and not the record editor's own.
        const selectors = [
            ...themes[name].replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]*)\{/g),
        ].map(([, s]) => s.trim().replace(/,\s*\.record-editor-[\w-]+/g, ""));
        for (const hook of hooks) {
            const pattern = new RegExp(`^:where\\(([^()]*,\\s*)?\\.${hook}(?![\\w-])[^()]*\\)$`);
            const plain = selectors.filter((s) => pattern.test(s));
            expect(plain.length, `${name} has a plain rule for .${hook}`).toBeGreaterThan(0);
            for (const selector of plain)
                expect(element[hook].matches(selector), `${name}: ${selector}`).toBe(true);
        }
    }
    // Two seconds alone, but it reads all 74 themes: over the default five on a busy machine.
}, 30_000);
