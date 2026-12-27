import { Component, signal, viewChild } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";
import { RecordEditor } from "./record-editor.component";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordDraftResult,
    type RecordField,
} from "./record-draft";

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

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor
      [draft]="draft"
      label="Edit roadmap"
      confirmLabel="Done"
      cancelLabel="Cancel"
      [busy]="busy()"
      (confirmed)="events.push(['confirmed', $event])"
      (invalidated)="events.push(['invalidated', $event])"
      (cancelled)="events.push(['cancelled'])"
    />
  `,
})
class Host {
    draft: RecordDraft<Key> = createRecordDraft(fields, values);
    busy = signal(false);
    events: unknown[][] = [];
    editor = viewChild.required(RecordEditor);
}

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" [custom]="tags">
      <p class="after-fields">after</p>
    </lily-record-editor>
    <ng-template #tags let-f>
      <textarea [id]="f.id" [attr.aria-describedby]="f.describedBy" [value]="f.value" (input)="f.change($any($event.target).value)"></textarea>
    </ng-template>
  `,
})
class CustomHost {
    draft = createRecordDraft<"tags">(
        [{ key: "tags", kind: "list", label: "Tags", hint: "One per line" }],
        {
            tags: "a\nb",
        },
    );
}

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" [custom]="born" />
    <ng-template #born let-f><input class="born" [id]="f.id" /></ng-template>
  `,
})
class BlankHost {
    draft = createRecordDraft<"born">([{ key: "born", kind: "custom", label: "Born" }], {});
}

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor [draft]="draft" label="Edit" [actions]="mine" />
    <ng-template #mine let-a><button class="mine" type="button" (click)="a.confirm()">mine</button></ng-template>
  `,
})
class ActionsHost {
    draft = createRecordDraft(fields, values);
}

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `<lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" />`,
})
class UndrawnHost {
    draft = createRecordDraft<"tags">([{ key: "tags", kind: "list", label: "Tags" }], {});
}

function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const byLabel = <T extends HTMLElement>(text: string) => {
        const label = [...root.querySelectorAll("label")].find(
            (l) => l.textContent!.trim() === text,
        )!;
        return root.querySelector<T>(`#${CSS.escape(label.htmlFor)}`)!;
    };
    const button = (text: string) =>
        [...root.querySelectorAll("button")].find((b) => b.textContent!.trim() === text)!;
    const type = (control: HTMLInputElement | HTMLTextAreaElement, value: string) => {
        control.value = value;
        control.dispatchEvent(new Event("input"));
        fixture.detectChanges();
    };
    const click = (element: HTMLElement) => {
        element.click();
        fixture.detectChanges();
    };
    return { fixture, root, host: fixture.componentInstance, byLabel, button, type, click };
}

describe("RecordEditor", () => {
    test("a named form with a labelled control per field, the hint linked, the fixed field read-only", () => {
        const { root, byLabel } = setup();
        const form = root.querySelector("form")!;
        expect(form.className).toContain("record-editor");
        expect(form.getAttribute("aria-label")).toBe("Edit roadmap");
        const title = byLabel<HTMLInputElement>("Title");
        expect(title.value).toBe("Records");
        expect(title.getAttribute("aria-describedby")).toBe(
            root.querySelector(".record-editor-hint")!.id,
        );
        expect(title.getAttribute("autocomplete")).toBe("off");
        expect(byLabel("Vision").tagName).toBe("TEXTAREA");
        expect(byLabel("Vision").getAttribute("rows")).toBe("5");
        expect(root.querySelector(".record-editor-fixed")!.textContent).toBe("eprs");
        expect(root.querySelector("fieldset legend")!.textContent).toBe("Organisations");
        const boxes = [...root.querySelectorAll<HTMLInputElement>("fieldset input")];
        expect(boxes.map((box) => box.checked)).toEqual([false, true]);
    });

    test("a retired choice stays shown as unlisted, distinct from none", () => {
        const { byLabel } = setup();
        const select = byLabel<HTMLSelectElement>("Family");
        expect(select.value).toBe("f9");
        expect(select.selectedOptions[0].textContent!.trim()).toBe("Unlisted: f9");
    });

    test("Done returns only the changed fields", () => {
        const { root, host, byLabel, button, type, click } = setup();
        type(byLabel("Vision"), "");
        click(root.querySelectorAll<HTMLInputElement>("fieldset input")[0]);
        click(button("Done"));
        expect(host.events).toEqual([
            [
                "confirmed",
                {
                    kind: "done",
                    patch: { vision: "", organisations: "o1\no2" },
                    base: { vision: "Saved", organisations: "o2" },
                },
            ],
        ]);
    });

    test("an invalid confirmation links the error and focuses the first invalid field, after it is linked", async () => {
        const { fixture, root, host, byLabel, button, type, click } = setup();
        const title = byLabel<HTMLInputElement>("Title");
        type(title, "");
        const describedAtFocus: (string | null)[] = [];
        title.addEventListener("focus", () =>
            describedAtFocus.push(title.getAttribute("aria-describedby")),
        );
        click(button("Done"));
        await fixture.whenStable();
        expect(host.events[0][0]).toBe("invalidated");
        expect((host.events[0][1] as RecordDraftResult<Key>).kind).toBe("invalid");
        expect(document.activeElement).toBe(title);
        expect(title.getAttribute("aria-invalid")).toBe("true");
        const error = root.querySelector(".record-editor-error")!;
        expect(error.textContent!.trim()).toBe("Enter a title");
        expect(describedAtFocus[0]).toContain(error.id);
        // Not a live region: focus reads it, once.
        expect(error.closest("[aria-live], [role=alert]")).toBeNull();
    });

    test("Enter in a text field confirms (native submission)", () => {
        const { fixture, root, host, byLabel, type } = setup();
        type(byLabel("Title"), "Records!");
        root.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true }));
        fixture.detectChanges();
        expect(host.events[0][0]).toBe("confirmed");
        expect((host.events[0][1] as { patch: object }).patch).toEqual({ title: "Records!" });
    });

    test("Cancel discards only this draft", () => {
        const { host, byLabel, button, type, click } = setup();
        type(byLabel("Title"), "Records more");
        click(button("Cancel"));
        expect(host.events).toEqual([["cancelled"]]);
        expect(host.draft.draft.title).toBe("Records");
        expect(byLabel<HTMLInputElement>("Title").value).toBe("Records");
    });

    test("busy ignores confirm and cancel, and keeps the buttons focusable", () => {
        const { fixture, root, host, button, click } = setup();
        host.busy.set(true);
        fixture.detectChanges();
        const done = button("Done");
        expect(done.hasAttribute("disabled")).toBe(false);
        expect(done.getAttribute("aria-disabled")).toBe("true");
        expect(root.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
        click(done);
        click(button("Cancel"));
        expect(host.events).toEqual([]);
    });

    test("a change from outside the form (draft.change) shows in the control", () => {
        const { fixture, host, byLabel } = setup();
        host.draft.change("title", "From code");
        fixture.detectChanges();
        expect(byLabel<HTMLInputElement>("Title").value).toBe("From code");
    });

    test("focusFirst skips the fixed field", async () => {
        const { fixture, host, byLabel } = setup();
        host.editor().focusFirst();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(document.activeElement).toBe(byLabel("Title"));
    });

    test("the custom template draws a list field with its id and describedBy, and content follows the fields", () => {
        const fixture = TestBed.createComponent(CustomHost);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const label = root.querySelector("label")!;
        const tags = root.querySelector<HTMLTextAreaElement>(`#${CSS.escape(label.htmlFor)}`)!;
        expect(tags.value).toBe("a\nb");
        expect(tags.getAttribute("aria-describedby")).toBe(
            root.querySelector(".record-editor-hint")!.id,
        );
        expect(root.querySelector(".record-editor .after-fields")).toBeTruthy();
    });

    test("cancel and reset clear what a custom field holds but its value does not", () => {
        const fixture = TestBed.createComponent(BlankHost);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const born = () => root.querySelector<HTMLInputElement>(".born")!;
        const press = (name: string) => {
            root.querySelector<HTMLButtonElement>(`.record-editor-${name}`)!.click();
            fixture.detectChanges();
        };
        born().value = "31";
        press("confirm");
        expect(born().value).toBe("31");
        press("cancel");
        expect(born().value).toBe("");
        born().value = "30";
        fixture.componentInstance.draft.reset({});
        fixture.detectChanges();
        expect(born().value).toBe("");
    });

    test("an actions template replaces the buttons and needs no labels", () => {
        const fixture = TestBed.createComponent(ActionsHost);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        expect(root.querySelector(".mine")).toBeTruthy();
        expect(root.querySelector(".record-editor-actions")).toBeNull();
    });

    test("a custom field with no template to draw it is a defect", () => {
        const fixture = TestBed.createComponent(UndrawnHost);
        expect(() => fixture.detectChanges()).toThrow(/no custom template/);
    });

    test("ships no style and no English", () => {
        const { root } = setup();
        expect(root.querySelector("style, [style]")).toBeNull();
        expect(root.textContent).not.toMatch(/\b(Save|Submit|Required|Error)\b/);
    });
});

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `<lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" />`,
})
class ConditionalHost {
    editor = viewChild.required(RecordEditor);
    draft = createRecordDraft<"never" | "takes" | "medicine" | "notes">(
        [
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
        ],
        {},
    );
}

describe("visibleWhen (tasks.md P86-T6)", () => {
    const keys = () =>
        [...document.querySelectorAll<HTMLElement>("[data-key]")].map((el) => el.dataset.key);
    const medicine = () => document.querySelector<HTMLInputElement>('[data-key="medicine"] input')!;
    afterEach(() => document.querySelectorAll("div[id^=root]").forEach((el) => el.remove()));

    test("a follow-up appears in its place, keeps its draft while hidden, and leaves with its error", () => {
        const fixture = TestBed.createComponent(ConditionalHost);
        document.body.append(fixture.nativeElement);
        fixture.detectChanges();
        const draft = fixture.componentInstance.draft;
        expect(keys()).toEqual(["takes", "notes"]);
        draft.change("takes", "yes");
        fixture.detectChanges();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        draft.confirm();
        fixture.detectChanges();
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
        fixture.detectChanges();
        draft.change("takes", "no");
        fixture.detectChanges();
        expect(keys()).toEqual(["takes", "notes"]);
        expect(document.querySelector(".record-editor-error")).toBeNull();
        draft.change("takes", "yes");
        fixture.detectChanges();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        expect(medicine().value).toBe("Aspirin");
        expect(document.querySelector(".record-editor-error")).toBeNull();
    });

    test("focusFirst passes over a hidden first field", async () => {
        const fixture = TestBed.createComponent(ConditionalHost);
        document.body.append(fixture.nativeElement);
        fixture.detectChanges();
        const draft = fixture.componentInstance.draft;
        fixture.componentInstance.editor().focusFirst();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(document.activeElement).toBe(document.querySelector('[data-key="takes"] select'));
    });
});

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `<lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" (confirmed)="done.push($event)" />`,
})
class LockedHost {
    editor = viewChild.required(RecordEditor);
    done: unknown[] = [];
    draft = createRecordDraft<"id" | "seen" | "status" | "langs" | "notes">(
        [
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
        ],
        { id: "A1", seen: "2026-12-01", status: "paused", langs: "cy" },
    );
}

describe("readOnly on one field (tasks.md P86-T6)", () => {
    test("shows the value as text named by its label, between fields that are still edited", async () => {
        const fixture = TestBed.createComponent(LockedHost);
        document.body.replaceChildren(fixture.nativeElement);
        fixture.detectChanges();
        const draft = fixture.componentInstance.draft;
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
        fixture.detectChanges();
        document
            .querySelector("form")!
            .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        expect(fixture.componentInstance.done).toEqual([
            { kind: "done", patch: { notes: "Seen" }, base: { notes: "" } },
        ]);
        fixture.componentInstance.editor().focusFirst();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(document.activeElement).toBe(document.querySelector("textarea"));
    });
});

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `<lily-record-editor [draft]="draft()" label="Edit" confirmLabel="Done" cancelLabel="Cancel" />`,
})
class FormErrorHost {
    readonly editor = viewChild.required(RecordEditor<"tel" | "email">);
    readonly draft = signal<RecordDraft<"tel" | "email">>(
        createRecordDraft<"tel" | "email">([{ key: "tel", kind: "text", label: "Telephone" }], {}),
    );
}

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
        const fixture = TestBed.createComponent(FormErrorHost);
        fixture.componentInstance.draft.set(draft);
        document.body.replaceChildren(fixture.nativeElement);
        fixture.detectChanges();
        const box = () => document.querySelector<HTMLElement>(".record-editor-error-summary");
        expect(box()).toBeNull();
        document
            .querySelector("form")!
            .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        fixture.detectChanges();
        await vi.waitFor(() => expect(box()).not.toBeNull());
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        expect(box()!.tabIndex).toBe(-1);
        expect(box()!.querySelector(".record-editor-error")!.textContent!.trim()).toBe(
            "Enter a telephone number or an email",
        );
        expect(box()!.nextElementSibling!.className).toBe("record-editor-fields");
        fixture.componentInstance
            .editor()
            .reject({ email: "Taken" }, "Somebody else has changed this record");
        fixture.detectChanges();
        await vi.waitFor(() =>
            expect(
                [...box()!.querySelectorAll("p")].map((message) => message.textContent!.trim()),
            ).toEqual(["Somebody else has changed this record"]),
        );
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        fixture.componentInstance.editor().reject({ email: "Taken" });
        fixture.detectChanges();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(document.querySelectorAll("input")[1]),
        );
        expect(box()).toBeNull();
    });
});

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `
    <lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" errorPrefix="Error:" [custom]="outline" />
    <ng-template #outline let-f>
      <textarea [id]="f.id" [attr.data-label]="f.label" [attr.data-hint]="f.hint" [attr.data-hint-id]="f.hintId" [attr.data-error-id]="f.errorId" [attr.data-error-prefix]="f.errorPrefix"></textarea>
    </ng-template>
  `,
})
class OwnLabelHost {
    draft = createRecordDraft<"outline">(
        [{ key: "outline", kind: "custom", label: "Outline", hint: "One per row", ownLabel: true }],
        {},
    );
    editor = viewChild.required(RecordEditor);
}

@Component({
    standalone: true,
    imports: [RecordEditor],
    template: `<lily-record-editor [draft]="draft" label="Edit" confirmLabel="Done" cancelLabel="Cancel" errorPrefix="Gwall:" />`,
})
class PrefixHost {
    draft = createRecordDraft(fields, values);
}

describe("ownLabel and errorPrefix (tasks.md P85-T4)", () => {
    test("an ownLabel field draws its own label, hint and error; the editor draws none and passes their ids", async () => {
        const fixture = TestBed.createComponent(OwnLabelHost);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const wrapper = root.querySelector('[data-key="outline"]')!;
        expect(wrapper.querySelector(".record-editor-label, .record-editor-hint")).toBeNull();
        const control = wrapper.querySelector("textarea")!;
        expect({ ...control.dataset }).toEqual({
            label: "Outline",
            hint: "One per row",
            hintId: `${control.id}-hint`,
            errorId: `${control.id}-error`,
            errorPrefix: "Error:",
        });
        expect(fixture.componentInstance.editor().reject({ outline: "Too deep" })).toBe("outline");
        fixture.detectChanges();
        expect(wrapper.querySelector(".record-editor-error")).toBeNull();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(wrapper.querySelector("textarea")),
        );
    });

    test("errorPrefix is put before each error, in its own span, and described by the control", () => {
        const fixture = TestBed.createComponent(PrefixHost);
        fixture.detectChanges();
        const root: HTMLElement = fixture.nativeElement;
        const title = root.querySelector<HTMLInputElement>('[data-key="title"] input')!;
        title.value = "";
        title.dispatchEvent(new Event("input", { bubbles: true }));
        root.querySelector<HTMLButtonElement>(".record-editor-confirm")!.click();
        fixture.detectChanges();
        const error = root.querySelector('[data-key="title"] .record-editor-error')!;
        expect(error.querySelector(".record-editor-error-prefix")!.textContent).toBe("Gwall:");
        expect(error.textContent!.replace(/\s+/g, " ").trim()).toBe("Gwall: Enter a title");
        expect(title.getAttribute("aria-describedby")).toContain(error.id);
    });
});
