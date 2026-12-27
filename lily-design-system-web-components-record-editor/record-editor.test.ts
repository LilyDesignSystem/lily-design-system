import { afterEach, describe, expect, test, vi } from "vitest";
import "./index.js";
import type { RecordEditor } from "./record-editor.js";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordEditorCustomField,
    type RecordField,
} from "./record-draft.js";

type Key = "shortName" | "title" | "vision" | "family" | "organisations" | "date";

const fields: RecordField<Key>[] = [
    { key: "shortName", kind: "fixed", label: "Short name" },
    {
        key: "title",
        kind: "text",
        label: "Title",
        hint: "As people say it",
        validate: required("Enter a title"),
        attributes: { autocomplete: "off" },
    },
    { key: "vision", kind: "paragraph", label: "Vision", attributes: { rows: 5 } },
    {
        key: "family",
        kind: "choice",
        label: "Family",
        options: [
            { value: "", label: "None" },
            { value: "f1", label: "Clinical" },
        ],
        unlistedLabel: (value) => `Unlisted: ${value}`,
    },
    {
        key: "organisations",
        kind: "set",
        label: "Organisations",
        options: [
            { value: "o1", label: "Board one" },
            { value: "o2", label: "Board two" },
        ],
    },
    { key: "date", kind: "date", label: "Last updated", badInputMessage: "Enter a real date" },
];
const values = {
    shortName: "eprs",
    title: "Records",
    vision: "Saved",
    family: "f9",
    organisations: "o2",
    date: "",
};

afterEach(() => {
    document.body.innerHTML = "";
});

function setup(draft: RecordDraft<Key> = createRecordDraft(fields, values)) {
    const el = document.createElement("lily-record-editor") as RecordEditor<Key>;
    el.setAttribute("label", "Edit roadmap");
    el.setAttribute("confirm-label", "Done");
    el.setAttribute("cancel-label", "Cancel");
    el.draft = draft;
    const events: [string, unknown][] = [];
    for (const type of ["recordconfirm", "recordinvalid", "recordcancel"])
        el.addEventListener(type, (event) => events.push([type, (event as CustomEvent).detail]));
    document.body.append(el);
    const byLabel = <T extends HTMLElement>(text: string) => {
        const label = [...el.querySelectorAll("label")].find(
            (l) => l.textContent!.trim() === text,
        )!;
        return el.querySelector<T>(`#${CSS.escape(label.htmlFor)}`)!;
    };
    const button = (text: string) =>
        [...el.querySelectorAll("button")].find((b) => b.textContent!.trim() === text)!;
    const type = (control: HTMLInputElement | HTMLTextAreaElement, value: string) => {
        control.value = value;
        control.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return { el, draft, events, byLabel, button, type };
}

describe("RecordEditor", () => {
    test("a named form with a labelled control per field, the hint linked, the fixed field read-only", () => {
        const { el, byLabel } = setup();
        const form = el.querySelector("form")!;
        expect(form.className).toBe("record-editor");
        expect(form.getAttribute("aria-label")).toBe("Edit roadmap");
        const title = byLabel<HTMLInputElement>("Title");
        expect(title.value).toBe("Records");
        expect(title.getAttribute("aria-describedby")).toBe(
            el.querySelector(".record-editor-hint")!.id,
        );
        expect(title.getAttribute("autocomplete")).toBe("off");
        expect(byLabel("Vision").tagName).toBe("TEXTAREA");
        expect(byLabel("Vision").getAttribute("rows")).toBe("5");
        expect(el.querySelector(".record-editor-fixed")!.textContent).toBe("eprs");
        expect(el.querySelector("fieldset legend")!.textContent).toBe("Organisations");
        const boxes = [...el.querySelectorAll<HTMLInputElement>("fieldset input")];
        expect(boxes.map((box) => box.checked)).toEqual([false, true]);
    });

    test("a retired choice stays shown as unlisted, distinct from none, and goes once another is picked", () => {
        const { byLabel } = setup();
        const select = byLabel<HTMLSelectElement>("Family");
        expect(select.value).toBe("f9");
        expect(select.selectedOptions[0].textContent).toBe("Unlisted: f9");
        select.value = "f1";
        select.dispatchEvent(new Event("change"));
        expect(select.querySelector("[data-unlisted]")).toBeNull();
    });

    test("Done returns only the changed fields", () => {
        const { el, events, byLabel, button, type } = setup();
        type(byLabel("Vision"), "");
        el.querySelectorAll<HTMLInputElement>("fieldset input")[0].click();
        button("Done").click();
        expect(events).toEqual([
            [
                "recordconfirm",
                {
                    kind: "done",
                    patch: { vision: "", organisations: "o1\no2" },
                    base: { vision: "Saved", organisations: "o2" },
                },
            ],
        ]);
    });

    test("an invalid confirmation links the error and focuses the first invalid field, after it is linked", () => {
        const { el, events, byLabel, button, type } = setup();
        const title = byLabel<HTMLInputElement>("Title");
        type(title, "");
        const describedAtFocus: (string | null)[] = [];
        title.addEventListener("focus", () =>
            describedAtFocus.push(title.getAttribute("aria-describedby")),
        );
        button("Done").click();
        expect(events[0][0]).toBe("recordinvalid");
        expect(document.activeElement).toBe(title);
        expect(title.getAttribute("aria-invalid")).toBe("true");
        expect(title.closest(".record-editor-field")!.hasAttribute("data-invalid")).toBe(true);
        const error = el.querySelector(".record-editor-error")!;
        expect(error.textContent).toBe("Enter a title");
        // Between the label (and hint) and the control, so it is read before the value.
        expect(error.nextElementSibling).toBe(title);
        expect(describedAtFocus[0]).toContain(error.id);
        expect(error.closest("[aria-live], [role=alert]")).toBeNull();
        // Fixed, the error goes and the link with it.
        type(title, "Back");
        button("Done").click();
        expect(el.querySelector(".record-editor-error")).toBeNull();
        expect(title.hasAttribute("aria-invalid")).toBe(false);
        expect(title.getAttribute("aria-describedby")).toBe(
            el.querySelector(".record-editor-hint")!.id,
        );
    });

    test("Enter in a text field confirms (native submission)", () => {
        const { el, events, byLabel, type } = setup();
        type(byLabel("Title"), "Records!");
        el.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true }));
        expect(events[0]).toEqual([
            "recordconfirm",
            { kind: "done", patch: { title: "Records!" }, base: { title: "Records" } },
        ]);
    });

    test("Cancel discards only this draft", () => {
        const { draft, events, byLabel, button, type } = setup();
        type(byLabel("Title"), "Records more");
        button("Cancel").click();
        expect(events).toEqual([["recordcancel", null]]);
        expect(draft.draft.title).toBe("Records");
        expect(byLabel<HTMLInputElement>("Title").value).toBe("Records");
    });

    test("busy ignores confirm and cancel, and keeps the buttons focusable", () => {
        const { el, events, button } = setup();
        el.busy = true;
        const done = button("Done");
        expect(done.hasAttribute("disabled")).toBe(false);
        expect(done.getAttribute("aria-disabled")).toBe("true");
        expect(el.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
        done.click();
        button("Cancel").click();
        expect(events).toEqual([]);
        el.busy = false;
        expect(done.hasAttribute("aria-disabled")).toBe(false);
    });

    test("a change from outside the form (draft.change) shows in the control, and typing keeps the same control", () => {
        const { draft, byLabel, type } = setup();
        const title = byLabel<HTMLInputElement>("Title");
        type(title, "Typed");
        expect(byLabel("Title")).toBe(title);
        draft.change("title", "From code");
        expect(title.value).toBe("From code");
        draft.change("organisations", "o1");
        const boxes = [...document.querySelectorAll<HTMLInputElement>("fieldset input")];
        expect(boxes.map((box) => box.checked)).toEqual([true, false]);
    });

    test("a new draft builds the form again", () => {
        const { el, byLabel } = setup();
        el.draft = createRecordDraft(fields, { ...values, title: "Other" });
        expect(byLabel<HTMLInputElement>("Title").value).toBe("Other");
    });

    test("focusFirst skips the fixed field", () => {
        const { el, byLabel } = setup();
        el.focusFirst();
        expect(document.activeElement).toBe(byLabel("Title"));
    });

    test("renderCustom draws a list field with its id and describedBy, and hears later changes", () => {
        const draft = createRecordDraft<"tags">(
            [
                {
                    key: "tags",
                    kind: "list",
                    label: "Tags",
                    hint: "One per line",
                    validate: required("Add a tag"),
                },
            ],
            { tags: "a\nb" },
        );
        const el = document.createElement("lily-record-editor") as RecordEditor<"tags">;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        const after = document.createElement("p");
        after.className = "after-fields";
        el.append(after);
        const seen: RecordEditorCustomField<"tags">[] = [];
        el.renderCustom = (field) => {
            const area = document.createElement("textarea");
            area.id = field.id;
            area.value = field.value;
            area.addEventListener("input", () => field.change(area.value));
            return {
                node: area,
                update: (next) => {
                    seen.push(next);
                    if (area.value !== next.value) area.value = next.value;
                    if (next.describedBy) area.setAttribute("aria-describedby", next.describedBy);
                },
            };
        };
        el.draft = draft;
        document.body.append(el);
        const label = el.querySelector("label")!;
        const tags = el.querySelector<HTMLTextAreaElement>(`#${CSS.escape(label.htmlFor)}`)!;
        expect(tags.value).toBe("a\nb");
        expect(seen.at(-1)!.describedBy).toBe(el.querySelector(".record-editor-hint")!.id);
        draft.change("tags", "c");
        expect(tags.value).toBe("c");
        draft.change("tags", "");
        el.confirm();
        expect(seen.at(-1)!.invalid).toBe(true);
        expect(seen.at(-1)!.error).toBe("Add a tag");
        expect(document.activeElement).toBe(tags);
        expect(el.querySelector(".record-editor .after-fields")).toBe(after);
        expect(after.parentElement!.className).toBe("record-editor-fields");
        expect(after.parentElement!.nextElementSibling!.className).toBe("record-editor-actions");
    });

    test("cancel and reset clear what a custom field holds but its value does not", () => {
        const draft = createRecordDraft<"born">(
            [{ key: "born", kind: "custom", label: "Born" }],
            {},
        );
        const el = document.createElement("lily-record-editor") as RecordEditor<"born">;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        const updated: string[] = [];
        el.renderCustom = (field) => {
            const box = document.createElement("input");
            box.id = field.id;
            return { node: box, update: (next) => updated.push(next.value) };
        };
        el.draft = draft;
        document.body.append(el);
        const born = () => el.querySelector<HTMLInputElement>("input")!;
        born().value = "31";
        el.confirm();
        expect(born().value).toBe("31");
        el.cancel();
        expect(born().value).toBe("");
        born().value = "30";
        draft.reset({});
        expect(born().value).toBe("");
        expect(el.querySelectorAll("input")).toHaveLength(1);
        draft.change("born", "x");
        expect(updated.at(-1)).toBe("x");
    });

    test("renderActions replaces the buttons, needs no labels, and hears busy", () => {
        const el = document.createElement("lily-record-editor") as RecordEditor<Key>;
        el.setAttribute("label", "Edit");
        const busy: boolean[] = [];
        el.renderActions = (actions) => {
            const mine = document.createElement("button");
            mine.className = "mine";
            mine.type = "button";
            mine.addEventListener("click", () => actions.confirm());
            return { node: mine, update: (next) => busy.push(next.busy) };
        };
        el.draft = createRecordDraft(fields, values);
        let confirmed = 0;
        el.addEventListener("recordconfirm", () => confirmed++);
        document.body.append(el);
        expect(el.querySelector(".record-editor-actions")).toBeNull();
        el.querySelector<HTMLButtonElement>(".mine")!.click();
        expect(confirmed).toBe(1);
        el.busy = true;
        expect(busy.at(-1)).toBe(true);
    });

    test("a custom field with nothing to draw it, or default buttons without labels, is a defect", () => {
        const el = document.createElement("lily-record-editor") as RecordEditor<"tags">;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        document.body.append(el);
        expect(
            () =>
                (el.draft = createRecordDraft<"tags">(
                    [{ key: "tags", kind: "list", label: "Tags" }],
                    {},
                )),
        ).toThrow(/no renderCustom/);
        const unlabelled = document.createElement("lily-record-editor") as RecordEditor<Key>;
        document.body.append(unlabelled);
        expect(() => (unlabelled.draft = createRecordDraft(fields, values))).toThrow(
            /confirm-label/,
        );
    });

    test("a form reset goes back to the opening values", () => {
        const { el, byLabel, type } = setup();
        const title = byLabel<HTMLInputElement>("Title");
        const vision = byLabel<HTMLTextAreaElement>("Vision");
        type(title, "Typed");
        type(vision, "Typed too");
        el.querySelector("form")!.reset();
        expect(title.value).toBe("Records");
        expect(vision.value).toBe("Saved");
    });

    test("subscribes only while connected", () => {
        const { el, draft, byLabel } = setup();
        const title = byLabel<HTMLInputElement>("Title");
        el.remove();
        draft.change("title", "While away");
        expect(title.value).toBe("Records");
        document.body.append(el);
        expect(byLabel<HTMLInputElement>("Title").value).toBe("While away");
    });

    test("ships no style and no English", () => {
        const { el } = setup();
        expect(el.querySelector("style, [style]")).toBeNull();
        expect(el.textContent).not.toMatch(/\b(Save|Submit|Required|Error)\b/);
    });
});

describe("visibleWhen (tasks.md P86-T6)", () => {
    const conditional: RecordField<"never" | "takes" | "medicine" | "notes">[] = [
        { key: "never", kind: "text", label: "Never", visibleWhen: () => false },
        {
            key: "takes",
            kind: "choice",
            label: "Do you take any medicines?",
            options: [
                { value: "", label: "Choose" },
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
            ],
        },
        {
            key: "medicine",
            kind: "text",
            label: "Which medicine?",
            visibleWhen: (draft) => draft.takes === "yes",
            validate: required("Enter the medicine"),
        },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];
    const keys = () =>
        [...document.querySelectorAll<HTMLElement>("[data-key]")].map((el) => el.dataset.key);
    const medicine = () => document.querySelector<HTMLInputElement>('[data-key="medicine"] input')!;

    test("a follow-up appears in its place, keeps its draft while hidden, and leaves with its error", () => {
        const draft = createRecordDraft(conditional, {});
        const el = document.createElement("lily-record-editor") as RecordEditor<
            "never" | "takes" | "medicine" | "notes"
        >;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        el.draft = draft;
        document.body.append(el);
        expect(keys()).toEqual(["takes", "notes"]);
        draft.change("takes", "yes");
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        draft.confirm();
        // Field's hooks beside the editor's own, so every theme's Field rules, spacing included, style it (P93-T3).
        const invalid = document.querySelector('[data-key="medicine"]')!;
        expect(invalid.className).toBe("field record-editor-field");
        // The themes space the fields through this wrapper, and can pin the actions outside it.
        expect(invalid.parentElement!.className).toBe("record-editor-fields");
        expect(document.querySelector(".record-editor-fields .record-editor-actions")).toBeNull();
        expect(invalid.querySelector("label")!.className).toBe("field-label record-editor-label");
        expect(invalid.querySelector("p")!.className).toBe("field-error record-editor-error");
        expect(document.querySelector(".record-editor-error")!.textContent).toContain(
            "Enter the medicine",
        );
        medicine().value = "Aspirin";
        medicine().dispatchEvent(new Event("input", { bubbles: true }));
        draft.change("takes", "no");
        expect(keys()).toEqual(["takes", "notes"]);
        expect(document.querySelector(".record-editor-error")).toBeNull();
        draft.change("takes", "yes");
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        expect(medicine().value).toBe("Aspirin");
        expect(document.querySelector(".record-editor-error")).toBeNull();
    });

    test("focusFirst passes over a hidden first field", () => {
        const draft = createRecordDraft(conditional, {});
        const el = document.createElement("lily-record-editor") as RecordEditor<
            "never" | "takes" | "medicine" | "notes"
        >;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        el.draft = draft;
        document.body.append(el);
        el.focusFirst();
        expect(document.activeElement).toBe(document.querySelector('[data-key="takes"] select'));
    });
});

describe("readOnly on one field (tasks.md P86-T6)", () => {
    const locked: RecordField<"id" | "seen" | "status" | "langs" | "notes">[] = [
        {
            key: "id",
            kind: "text",
            label: "Identifier",
            hint: "Given by the clinic",
            readOnly: true,
        },
        { key: "seen", kind: "date", label: "Last seen", readOnly: true },
        {
            key: "status",
            kind: "choice",
            label: "Status",
            readOnly: true,
            options: [{ value: "open", label: "Open" }],
            unlistedLabel: (value) => `Retired: ${value}`,
        },
        {
            key: "langs",
            kind: "set",
            label: "Languages",
            readOnly: true,
            options: [
                { value: "cy", label: "Cymraeg", lang: "cy" },
                { value: "en", label: "English", lang: "en" },
            ],
        },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];
    const saved = { id: "A1", seen: "2026-12-01", status: "paused", langs: "cy" };

    test("shows the value as text named by its label, between fields that are still edited", () => {
        const draft = createRecordDraft(locked, saved);
        const done: unknown[] = [];
        const el = document.createElement("lily-record-editor") as RecordEditor<
            "id" | "seen" | "status" | "langs" | "notes"
        >;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        el.draft = draft;
        el.addEventListener("recordconfirm", (event) => done.push((event as CustomEvent).detail));
        document.body.append(el);
        const field = (key: string) => document.querySelector<HTMLElement>(`[data-key="${key}"]`)!;
        const value = (key: string) =>
            field(key).querySelector<HTMLElement>(".record-editor-value")!;
        expect(document.querySelectorAll("input, select")).toHaveLength(0);
        expect(document.querySelectorAll("textarea")).toHaveLength(1);
        expect(field("id").hasAttribute("data-read-only")).toBe(true);
        expect(field("notes").hasAttribute("data-read-only")).toBe(false);
        expect(value("id").textContent).toBe("A1");
        expect(value("id").getAttribute("aria-labelledby")).toBe(
            `${value("id").id}-label ${value("id").id}`,
        );
        expect(document.getElementById(`${value("id").id}-label`)!.textContent).toBe("Identifier");
        expect(document.getElementById(`${value("id").id}-hint`)!.textContent!.trim()).toBe(
            "Given by the clinic",
        );
        expect(field("id").className).toBe("field record-editor-field");
        expect(field("id").querySelector("p")!.className).toBe(
            "field-description record-editor-hint",
        );
        expect(value("seen").textContent).toBe("2026-12-01");
        expect(value("status").textContent).toBe("Retired: paused");
        const items = [...value("langs").querySelectorAll("li")];
        expect(items.map((item) => [item.textContent, item.lang])).toEqual([["Cymraeg", "cy"]]);
        // A read-only date has no control to ask about unreadable input.
        draft.change("notes", "Seen");
        el.confirm();
        expect(done).toEqual([{ kind: "done", patch: { notes: "Seen" }, base: { notes: "" } }]);
        el.focusFirst();
        expect(document.activeElement).toBe(document.querySelector("textarea"));
    });
});

describe("an error of the form as a whole (tasks.md P86-T6)", () => {
    test("is shown above the fields and takes focus, before any field's own error", async () => {
        const draft = createRecordDraft<"tel" | "email">(
            [
                { key: "tel", kind: "text", label: "Telephone" },
                { key: "email", kind: "text", label: "Email" },
            ],
            {},
            {
                validate: ({ tel, email }) =>
                    tel === "" && email === "" ? "Enter a telephone number or an email" : undefined,
            },
        );
        const el = document.createElement("lily-record-editor") as RecordEditor<"tel" | "email">;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        el.draft = draft;
        document.body.append(el);
        const box = () => document.querySelector<HTMLElement>(".record-editor-error-summary");
        expect(box()).toBeNull();
        el.confirm();
        await vi.waitFor(() => expect(box()).not.toBeNull());
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        expect(box()!.tabIndex).toBe(-1);
        expect(box()!.querySelector(".record-editor-error")!.textContent!.trim()).toBe(
            "Enter a telephone number or an email",
        );
        expect(box()!.nextElementSibling!.className).toBe("record-editor-fields");
        el.reject({ email: "Taken" }, "Somebody else has changed this record");
        await vi.waitFor(() =>
            expect(
                [...box()!.querySelectorAll("p")].map((message) => message.textContent!.trim()),
            ).toEqual(["Somebody else has changed this record"]),
        );
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        el.reject({ email: "Taken" });
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(document.querySelectorAll("input")[1]),
        );
        expect(box()).toBeNull();
    });
});

describe("ownLabel and errorPrefix (tasks.md P85-T4)", () => {
    test("an ownLabel field draws its own label, hint and error; the editor draws none and passes their ids", async () => {
        const el = document.createElement("lily-record-editor") as RecordEditor<"outline">;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Done");
        el.setAttribute("cancel-label", "Cancel");
        el.setAttribute("error-prefix", "Error:");
        const draft = createRecordDraft<"outline">(
            [
                {
                    key: "outline",
                    kind: "custom",
                    label: "Outline",
                    hint: "One per row",
                    ownLabel: true,
                },
            ],
            {},
        );
        const seen: RecordEditorCustomField<"outline">[] = [];
        el.renderCustom = (field) => {
            seen.push(field);
            const area = document.createElement("textarea");
            area.id = field.id;
            return { node: area, update: () => {} };
        };
        el.draft = draft;
        document.body.append(el);
        const wrapper = document.querySelector('[data-key="outline"]')!;
        expect(wrapper.querySelector(".record-editor-label, .record-editor-hint")).toBeNull();
        const id = wrapper.querySelector("textarea")!.id;
        expect(seen[0]).toMatchObject({
            label: "Outline",
            hint: "One per row",
            hintId: `${id}-hint`,
            errorId: `${id}-error`,
            errorPrefix: "Error:",
        });
        expect(el.reject({ outline: "Too deep" })).toBe("outline");
        expect(wrapper.querySelector(".record-editor-error")).toBeNull();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(wrapper.querySelector("textarea")),
        );
    });

    test("errorPrefix is put before each error, in its own span, and described by the control", () => {
        const { el, byLabel, button, type } = setup();
        el.setAttribute("error-prefix", "Gwall:");
        type(byLabel<HTMLInputElement>("Title"), "");
        button("Done").click();
        const title = byLabel<HTMLInputElement>("Title");
        const error = el.querySelector('[data-key="title"] .record-editor-error')!;
        expect(error.querySelector(".record-editor-error-prefix")!.textContent).toBe("Gwall:");
        expect(error.textContent!.replace(/\s+/g, " ").trim()).toBe("Gwall: Enter a title");
        expect(title.getAttribute("aria-describedby")).toContain(error.id);
    });
});
