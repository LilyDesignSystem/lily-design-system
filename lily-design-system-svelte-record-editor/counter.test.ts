// characterCount and the counter snippet (tasks.md P86-T6): a text or paragraph field shows its count against a
// limit, measured as maxLength measures, and the control's aria-describedby names the count.
import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Harness from "./RecordEditorCounterHarness.test.svelte";
import {
    createRecordDraft,
    maxLength,
    type RecordDraft,
    type RecordField,
} from "./record-draft.js";

type Key = "summary" | "note";
const fields: RecordField<Key>[] = [
    {
        key: "summary",
        kind: "text",
        label: "Summary",
        hint: "One line",
        characterCount: { max: 10 },
    },
    {
        key: "note",
        kind: "paragraph",
        label: "Note",
        characterCount: { max: 5, unit: "codepoint" },
        validate: maxLength(5, "Note must be 5 characters or fewer", { unit: "codepoint" }),
    },
];
const newDraft = (values = { summary: "Hi", note: "" }) =>
    createRecordDraft(fields, values) as unknown as RecordDraft<string>;

describe("counter", () => {
    test("draws each count below its control, named by the control's aria-describedby", () => {
        const { container } = render(Harness, { props: { draft: newDraft() } });
        const summary = screen.getByRole("textbox", { name: "Summary" });
        const box = container.querySelector(`#${summary.id}-counter`) as HTMLElement;
        expect(box.className).toBe("record-editor-counter");
        expect(box.textContent).toBe("8 left of 10");
        expect(summary.getAttribute("aria-describedby")).toBe(
            `${summary.id}-hint ${summary.id}-counter`,
        );
        // The counter comes after the control in the field.
        expect(
            summary.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    test("follows typing, counts grapheme clusters by default and code points when asked", async () => {
        const user = userEvent.setup();
        const { container } = render(Harness, { props: { draft: newDraft() } });
        const summary = screen.getByRole("textbox", { name: "Summary" });
        await user.type(summary, " 👍🏽");
        expect(container.querySelector(`#${summary.id}-counter`)!.textContent).toBe("6 left of 10");
        const note = screen.getByRole("textbox", { name: "Note" });
        await user.type(note, "👍🏽abcd");
        const box = container.querySelector(`#${note.id}-counter`)!;
        expect(box.textContent).toBe("Over by 1");
        expect(box.querySelector("[data-over-limit]")).not.toBeNull();
    });

    test("the count and maxLength agree on what is over", async () => {
        const user = userEvent.setup();
        render(Harness, { props: { draft: newDraft() } });
        await user.type(screen.getByRole("textbox", { name: "Note" }), "abcdef");
        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByText("Note must be 5 characters or fewer")).toBeTruthy();
    });

    test("a field with characterCount and no counter snippet throws", () => {
        expect(() => render(Harness, { props: { draft: newDraft(), withCounter: false } })).toThrow(
            'field "summary" has characterCount and no counter snippet draws it',
        );
    });
});

describe("characterCount in createRecordDraft", () => {
    test("only text and paragraph fields count", () => {
        expect(() =>
            createRecordDraft(
                [{ key: "when", kind: "date", label: "When", characterCount: { max: 3 } }],
                {},
            ),
        ).toThrow('field "when" is date; only text and paragraph fields count characters');
    });

    test("a max that is not a whole number of 0 or more throws at once", () => {
        for (const max of [-1, 2.5, Number.NaN])
            expect(() =>
                createRecordDraft(
                    [{ key: "t", kind: "text", label: "T", characterCount: { max } }],
                    {},
                ),
            ).toThrow(RangeError);
    });
});
