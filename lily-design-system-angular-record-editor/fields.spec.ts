// The parts Angular gained from the Svelte editor (tasks.md P86-T6): sections, groups, read-only, the fields in your own form,
// the error summary, counts, the error prefix, controls beside a field, intents and attributes given as functions.
import { Component, signal, viewChild, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordDraftResult,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft";
import { RecordEditor } from "./record-editor.component";
import { RecordEditorFields } from "./record-editor-fields.component";

interface Handle {
    focusField(key: string): void;
    focusFirst(): void;
    fieldId(key: string): string;
    reject(errors: Record<string, string>, formErrors?: string): string | undefined;
    confirm(): RecordDraftResult<string>;
    badInput(): string[];
}
/** What a test gives a host: an input's value, a template switched on, or an output's listener. */
type Given = Partial<{
    draft: RecordDraft<string>;
    confirmLabel: string;
    cancelLabel: string;
    sections: RecordEditorSection<string>[];
    fields: readonly string[];
    readOnly: boolean;
    errorPrefix: string;
    requiredText: string;
    optionalText: string;
    custom: boolean;
    adjacent: boolean;
    counter: boolean;
    errorSummary: boolean;
    actions: boolean;
    confirmed: (result: unknown) => void;
    invalidated: (result: unknown) => void;
}>;
@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor
      [draft]="given().draft!"
      label="Edit"
      [confirmLabel]="given().confirmLabel"
      [cancelLabel]="given().cancelLabel"
      [sections]="given().sections"
      [readOnly]="given().readOnly ?? false"
      [errorPrefix]="given().errorPrefix"
      [requiredText]="given().requiredText"
      [optionalText]="given().optionalText"
      [custom]="given().custom ? custom : undefined"
      [adjacent]="given().adjacent ? adjacent : undefined"
      [counter]="given().counter ? counter : undefined"
      [errorSummary]="given().errorSummary ? errorSummary : undefined"
      [actions]="given().actions ? actions : undefined"
      (confirmed)="given().confirmed?.($event)"
      (invalidated)="given().invalidated?.($event)"
    />
    <ng-template #custom let-field><p>told {{ field.readOnly }}</p></ng-template>
    <ng-template #adjacent let-field><button type="button" (click)="field.change('Hello')">Fill</button></ng-template>
    <ng-template #counter let-counter><p>{{ counter.count }} of {{ counter.max }}</p></ng-template>
    <ng-template #errorSummary let-summary>
      <ul>
        @for (message of summary.formErrors; track message) {<li>{{ message }}</li>}
        @for (error of summary.errors; track error.key) {<li><a [href]="'#' + error.id">{{ error.label }}: {{ error.message }}</a></li>}
      </ul>
    </ng-template>
    <ng-template #actions let-actions>
      <button type="button" (click)="actions.confirm('another')">Save and add</button>
      <button type="button" (click)="actions.confirm($event)">Save</button>
    </ng-template>
  `,
})
class EditorHost {
    readonly given = signal<Given>({});
    readonly editor = viewChild.required(RecordEditor);
}
@Component({
    standalone: true,
    imports: [RecordEditorFields],
    template: `<div lilyRecordEditorFields class="mine" data-step="1" [draft]="given().draft!" [fields]="given().fields"></div>`,
})
class FieldsHost {
    readonly given = signal<Given>({});
    readonly editor = viewChild.required(RecordEditorFields);
}
@Component({
    standalone: true,
    imports: [RecordEditorFields],
    template: `
    <div lilyRecordEditorFields [draft]="given().draft!" [fields]="['name', 'hours']"></div>
    <div lilyRecordEditorFields [draft]="given().draft!" [fields]="['notes', 'name']" idPrefix="right"></div>
  `,
})
class PairHost {
    readonly given = signal<Given>({});
}
function mount<T extends { given: { set(given: Given): void } }>(host: Type<T>, given: Given) {
    const fixture = TestBed.createComponent(host);
    fixture.componentInstance.given.set(given);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    return { fixture, container: fixture.nativeElement as HTMLElement };
}
/** Runs a step, then lets Angular draw and focus. */
async function act<T>(step: () => T): Promise<T> {
    const result = step();
    TestBed.tick();
    return result;
}
const text = (element: Element | null | undefined) =>
    element?.textContent?.replace(/\s+/g, " ").trim();
const yesNo = [
    { value: "", label: "Choose" },
    { value: "yes", label: "Yes" },
];
const fields: RecordField<string>[] = [
    {
        key: "name",
        kind: "text",
        label: "Name",
        hint: "As on the record",
        validate: required("Enter the name"),
    },
    { key: "takes", kind: "choice", label: "Any medicines?", options: yesNo },
    {
        key: "medicine",
        kind: "text",
        label: "Which medicine?",
        visibleWhen: (draft) => draft.takes === "yes",
    },
    {
        key: "hours",
        kind: "group",
        label: "Opening hours",
        hint: "On weekdays",
        validate: (_value, { draft }) =>
            draft.start && draft.end && draft.end <= draft.start ? "Must end later" : undefined,
    },
    { key: "start", kind: "time", label: "From", partOf: "hours" },
    { key: "end", kind: "time", label: "To", partOf: "hours" },
    { key: "notes", kind: "paragraph", label: "Notes", validate: required("Enter notes") },
];
const sections = [
    { key: "who", legend: "Who", fields: ["name"] },
    { key: "what", legend: "What", fields: ["takes", "medicine", "hours"], collapsible: true },
    { key: "more", legend: "More", fields: ["notes"], collapsible: true },
];
const box = (name: string) => {
    const label = [...document.querySelectorAll("label")].find((each) => text(each) === name)!;
    return (label.querySelector("input") ??
        document.getElementById(label.htmlFor)) as HTMLInputElement;
};
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((each) => text(each) === name)!;
const described = (element: HTMLElement) =>
    (element.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => text(document.getElementById(id)))
        .join(" ");
const section = (key: string) =>
    document.querySelector<HTMLDetailsElement>('[data-section="' + key + '"]')!;
const save = () => act(() => button("Save").click());
function setup(given: Given = {}, values = {}, some = fields) {
    const draft = createRecordDraft(some, values);
    const { fixture, container } = mount(EditorHost, {
        draft,
        confirmLabel: "Save",
        cancelLabel: "Cancel",
        ...given,
    });
    return {
        draft,
        container,
        ref: { current: fixture.componentInstance.editor() as unknown as Handle },
    };
}
const filled = { name: "Ada", notes: "Seen" };

afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
});

describe("sections", () => {
    test("are a named fieldset, or a closed details, around their fields", async () => {
        setup({ sections });
        expect([section("who").tagName, text(section("who").querySelector("legend"))]).toEqual([
            "FIELDSET",
            "Who",
        ]);
        expect([section("what").tagName, section("what").open]).toEqual(["DETAILS", false]);
        expect(
            section("what").querySelector('[role="group"]')!.getAttribute("aria-labelledby"),
        ).toBe(section("what").querySelector("summary")!.id);
        expect(section("what").contains(box("To"))).toBe(true);
    });

    test("open for an error, on a part of a group too, and for focusField; a closed one keeps its draft", async () => {
        const { draft, ref } = setup({ sections }, filled);
        await act(() => void ref.current.reject({ end: "Closed by then" }));
        expect(document.activeElement).toBe(box("To"));
        expect([section("what").open, section("more").open]).toEqual([true, false]);
        expect(section("what").hasAttribute("data-invalid")).toBe(true);
        await act(() => ref.current.focusField("notes"));
        expect([document.activeElement, section("more").open]).toEqual([box("Notes"), true]);
        section("more").open = false;
        await act(() => draft.change("notes", "Later"));
        expect([section("more").open, draft.draft.notes]).toEqual([false, "Later"]);
    });

    test("with no visible field are not drawn, and must hold every field once", async () => {
        const alone = [
            { key: "a", legend: "A", fields: ["name", "takes"] },
            { key: "b", legend: "B", fields: ["medicine"] },
            { key: "c", legend: "C", fields: ["hours", "notes"] },
        ];
        const { draft } = setup({ sections: alone });
        expect(section("b")).toBeNull();
        await act(() => draft.change("takes", "yes"));
        expect(section("b")).not.toBeNull();
        expect(() => setup({ sections: alone.slice(1) })).toThrow(/expected "name"/);
    });
});

describe("a group", () => {
    test("has one name, hint and error, which describes each part, and focus goes to the first", async () => {
        setup({}, { ...filled, start: "09:00", end: "08:00" });
        const group = document.querySelector<HTMLElement>('[data-key="hours"]')!;
        expect(text(group.querySelector("legend"))).toBe("Opening hours");
        expect(described(group)).toBe("On weekdays");
        await save();
        expect(group.querySelectorAll(".record-editor-error")).toHaveLength(1);
        for (const name of ["From", "To"]) {
            expect(box(name).getAttribute("aria-invalid")).toBe("true");
            expect(described(box(name))).toBe("Must end later");
        }
        expect(document.activeElement).toBe(box("From"));
        expect(box("Name").getAttribute("aria-invalid")).toBeNull();
    });
});

describe("read-only", () => {
    test("shows each value as text named by its label, with no controls, labels or confirmation", async () => {
        const onConfirm = vi.fn();
        const { container } = setup(
            {
                readOnly: true,
                confirmLabel: undefined,
                cancelLabel: undefined,
                confirmed: onConfirm,
            },
            { ...filled, takes: "yes", start: "09:00" },
        );
        const form = container.querySelector("form")!;
        expect(form.hasAttribute("data-read-only")).toBe(true);
        expect(container.querySelectorAll("input, textarea, select, button")).toHaveLength(0);
        const value = (key: string) =>
            container.querySelector<HTMLElement>('[data-key="' + key + '"] .record-editor-value')!;
        expect(["name", "takes", "start"].map((key) => value(key).textContent)).toEqual([
            "Ada",
            "Yes",
            "09:00",
        ]);
        expect(value("name").getAttribute("aria-labelledby")).toBe(
            value("name").id + "-label " + value("name").id,
        );
        await act(() => form.requestSubmit());
        expect(onConfirm).not.toHaveBeenCalled();
    });

    test("a custom field is told, and no counter is needed", async () => {
        const some: RecordField<string>[] = [
            { key: "tags", kind: "custom", label: "Tags" },
            { key: "bio", kind: "text", label: "Bio", characterCount: { max: 5 } },
        ];
        setup({ readOnly: true, custom: true }, {}, some);
        expect(document.body.textContent).toContain("told true");
    });
});

describe("RecordEditorFields", () => {
    test("is the fields alone, and confirm, reject and badInput work from your own form", async () => {
        const ref = { current: null as unknown as Handle };
        const draft = createRecordDraft(
            fields.map((field) => ({ ...field, badInputMessage: "Enter a time" })),
            { notes: "Seen" },
        );
        const { container, fixture } = mount(FieldsHost, { draft });
        ref.current = fixture.componentInstance.editor() as unknown as Handle;
        const root = container.firstElementChild as HTMLElement;
        expect([[...root.classList].sort(), root.dataset["step"]]).toEqual([
            ["mine", "record-editor-fields"],
            "1",
        ]);
        expect(container.querySelector("form, button")).toBeNull();
        await act(() => void ref.current.confirm());
        expect(document.activeElement).toBe(box("Name"));
        expect(described(box("Name"))).toBe("As on the record Enter the name");
        await act(() => draft.change("name", "Ada"));
        expect(ref.current.confirm()).toMatchObject({ kind: "done", patch: { name: "Ada" } });
        Object.defineProperty(box("To"), "validity", { value: { badInput: true } });
        expect(ref.current.badInput()).toEqual(["end"]);
        expect(await act(() => ref.current.reject({ notes: "Too long" }))).toBe("notes");
        expect(document.activeElement!.id).toBe(ref.current.fieldId("notes"));
        await act(() => ref.current.focusFirst());
        expect(document.activeElement).toBe(box("Name"));
    });

    test("two on one draft share its values, with no id twice; a list naming a part or a stranger is a defect", async () => {
        const draft = createRecordDraft(fields, {});
        const { container } = mount(PairHost, { draft });
        const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
        expect(new Set(ids).size).toBe(ids.length);
        const [first, second] =
            container.querySelectorAll<HTMLInputElement>('[data-key="name"] input');
        first.value = "Ada";
        first.dispatchEvent(new Event("input"));
        TestBed.tick();
        expect([second.value, second.id]).toEqual(["Ada", "right-name"]);
        for (const [list, message] of [
            [["end"], /name the group/],
            [["nope"], /not a field/],
        ] as const)
            expect(() => mount(FieldsHost, { draft, fields: list })).toThrow(message);
    });
});

describe("errors and extras", () => {
    test("your error summary lists each error with its field's id, and takes the focus", async () => {
        const onInvalid = vi.fn();
        const { ref } = setup({ invalidated: onInvalid, errorSummary: true });
        await save();
        const summary = document.querySelector(".record-editor-error-summary")!;
        expect(document.activeElement).toBe(summary);
        const links = [...summary.querySelectorAll("a")];
        expect(links.map((link) => link.textContent)).toEqual([
            "Name: Enter the name",
            "Notes: Enter notes",
        ]);
        expect(links.map((link) => document.getElementById(link.hash.slice(1)))).toEqual([
            box("Name"),
            box("Notes"),
        ]);
        expect(onInvalid.mock.calls[0][0].fieldIds).toEqual({
            name: box("Name").id,
            notes: box("Notes").id,
        });
        await act(() => void ref.current.reject({}, "Not saved"));
        expect([document.activeElement, text(summary)]).toEqual([summary, "Not saved"]);
    });

    test("the prefix goes before each error, a control sits beside a field, and a count describes it", async () => {
        const some: RecordField<string>[] = [
            {
                key: "bio",
                kind: "text",
                label: "Bio",
                characterCount: { max: 5 },
                validate: required("Enter a bio"),
            },
        ];
        const { draft, ref } = setup(
            { errorPrefix: "Gwall:", counter: true, adjacent: true },
            {},
            some,
        );
        await act(() => void ref.current.reject({}, "Not saved"));
        expect(text(document.querySelector(".record-editor-error-summary"))).toBe(
            "Gwall: Not saved",
        );
        await save();
        expect(described(box("Bio"))).toBe("0 of 5 Gwall: Enter a bio");
        await act(() => button("Fill").click());
        expect([draft.draft["bio"], box("Bio").value]).toEqual(["Hello", "Hello"]);
        expect(described(box("Bio"))).toContain("5 of 5");
        expect(() => setup({}, {}, some)).toThrow(/no counter template/);
    });

    test("a field says whether it must be answered, in your words after its label, and only then", async () => {
        const some: RecordField<string>[] = [
            { key: "name", kind: "text", label: "Name", required: true },
            { key: "nick", kind: "text", label: "Nickname" },
            { key: "days", kind: "set", label: "Days", options: yesNo, required: true },
            { key: "hours", kind: "group", label: "Opening hours" },
            { key: "start", kind: "time", label: "From", partOf: "hours" },
            { key: "agree", kind: "checkbox", label: "I agree", required: true },
            { key: "code", kind: "fixed", label: "Code", required: true },
            { key: "seen", kind: "text", label: "Seen", readOnly: true, required: true },
        ];
        const drawn = () => {
            const form = [...document.querySelectorAll("form")].pop()!;
            const all = [...form.querySelectorAll<HTMLElement>(".field")];
            return {
                labels: all.map((field) =>
                    field
                        .querySelector("legend, label, .record-editor-label")!
                        .textContent!.replace(/\s+/g, " ")
                        .trim(),
                ),
                required: all.filter((f) => f.dataset["required"]).map((f) => f.dataset["key"]),
            };
        };
        setup({}, {}, some);
        expect(drawn()).toEqual({
            labels: some.map(({ label }) => label),
            required: ["name", "days", "agree"],
        });
        setup({ requiredText: "(required)", optionalText: "(optional)" }, {}, some);
        expect(drawn().labels).toEqual([
            "Name (required)",
            "Nickname (optional)",
            "Days (required)",
            "Opening hours (optional)",
            "From",
            "I agree (required)",
            "Code",
            "Seen",
        ]);
        const marks = [...document.querySelectorAll(".record-editor-required")];
        expect(marks.map((mark) => mark.className)).toEqual(
            Array(3).fill("field-required record-editor-required"),
        );
    });

    test("a named action's intent comes back; a click event passed on is none", async () => {
        const onConfirm = vi.fn();
        setup({ confirmed: onConfirm, actions: true }, filled);
        await act(() => button("Save and add").click());
        await save();
        expect(onConfirm.mock.calls.map(([result]) => result.intent)).toEqual([
            "another",
            undefined,
        ]);
    });

    test("an attribute given as a function is read again on focus, and an option keeps its language", async () => {
        let today = "2026-12-18";
        const some: RecordField<string>[] = [
            { key: "when", kind: "date", label: "When", attributes: { max: () => today } },
            {
                key: "lang",
                kind: "set",
                label: "Languages",
                options: [{ value: "cy", label: "Cymraeg", lang: "cy" }],
            },
        ];
        setup({}, {}, some);
        expect(box("When").max).toBe("2026-12-18");
        today = "2026-12-19";
        await act(() => box("When").focus());
        expect(box("When").max).toBe("2026-12-19");
        expect(box("Cymraeg").closest("label")!.lang).toBe("cy");
    });
});
