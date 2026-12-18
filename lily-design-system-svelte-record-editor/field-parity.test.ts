/// <reference types="vite/client" />
// The record editor and the headless Field say the same thing in the same markup (tasks.md P86-T10, P87-T1): the label, the
// words after it, the hint, the error and its prefix, the ids between them and the invalid state. The two are written
// separately, since this package depends on no other; this test is what keeps them from drifting.
import { afterEach, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";
import { flushSync, type Component } from "svelte";
import RecordEditor from "./RecordEditor.svelte";
import Harness from "./FieldHarness.test.svelte";
import { createRecordDraft, required, type RecordField } from "./record-draft.js";

const found = import.meta.glob(
    "../lily-design-system-svelte-headless/components/Field/Field.svelte",
    { eager: true, import: "default" },
) as Record<string, Component<Record<string, unknown>>>;
const Field = Object.values(found)[0];

const words = {
    errorPrefix: "Error:",
    requiredText: "(required)",
    optionalText: "(optional)",
};
const yesNo = [
    { value: "y", label: "Yes" },
    { value: "n", label: "No" },
];

/** An element as Field writes it: the editor's own classes, data and kind of control taken out, its ids renamed. */
function shape(element: Element, id: string): unknown {
    const ids = (value: string) =>
        value.replaceAll(`${id}-hint`, "field-desc").replaceAll(id, "field");
    const attributes = [...element.attributes]
        .filter(({ name }) => !["data-key", "data-kind", "type"].includes(name))
        .map(({ name, value }) => [
            name,
            name === "class" ? value.replace(/\s*record-editor-[\w-]+/g, "").trim() : ids(value),
        ])
        .filter(([name, value]) => name !== "class" || value)
        .sort(([a], [b]) => (a < b ? -1 : 1));
    const children = [...element.childNodes]
        .filter((node) => !(node instanceof Element && node.matches(".record-editor-option")))
        .map((node) =>
            node instanceof Element
                ? shape(node, id)
                : node.nodeType === Node.TEXT_NODE
                  ? node.textContent!.replace(/\s+/g, " ")
                  : "",
        )
        .filter((each) => each !== "" && each !== " ");
    return [element.tagName, attributes, children];
}

afterEach(cleanup);

test("Field is here to compare with", () => expect(Object.keys(found)).toHaveLength(1));

for (const kind of ["text", "set"] as const)
    for (const must of [true, false])
        for (const hint of ["As on the record", undefined])
            for (const wrong of [true, false])
                test(`${kind}, ${must ? "required" : "optional"}, ${hint ? "a hint" : "no hint"}, ${wrong ? "an error" : "no error"}`, () => {
                    const field: RecordField<string> = {
                        key: "name",
                        kind,
                        label: "Name",
                        hint,
                        required: must,
                        options: kind === "set" ? yesNo : undefined,
                        validate: required("Enter the name"),
                    };
                    const draft = createRecordDraft([field], {});
                    const editor = render(RecordEditor, {
                        props: {
                            draft,
                            label: "Edit",
                            confirmLabel: "Done",
                            cancelLabel: "Cancel",
                            ...words,
                        },
                    });
                    if (wrong) draft.confirm();
                    flushSync();
                    const mine = editor.container.querySelector(".record-editor-field")!;
                    const id = mine.querySelector("input")!.id;
                    const theirs = render(Harness, {
                        props: {
                            Field,
                            as: kind === "set" ? "fieldset" : "div",
                            label: "Name",
                            description: hint,
                            error: wrong ? "Enter the name" : undefined,
                            errorPosition: "before",
                            required: must,
                            inputId: "field",
                            ...words,
                        },
                    });
                    flushSync();
                    expect(shape(mine, id)).toEqual(
                        shape(theirs.container.querySelector(".field")!, "field"),
                    );
                });
