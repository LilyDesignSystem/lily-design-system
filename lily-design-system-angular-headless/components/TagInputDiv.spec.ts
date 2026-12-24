import { Component, signal } from "@angular/core";
import { describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { LilyFormControl } from "./form-control";
import { TagInputDiv } from "./TagInputDiv";

function make(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TagInputDiv);
    fixture.componentRef.setInput("label", "Tags");
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const field = root.querySelector("input.tag-input-div-field") as HTMLInputElement;
    return { fixture, root, field };
}

function enter(field: HTMLInputElement, init: KeyboardEventInit = {}) {
    const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        ...init,
    });
    field.dispatchEvent(event);
    return event;
}

@Component({
    standalone: true,
    imports: [TagInputDiv],
    template: `<lily-tag-input-div label="Tags" [(value)]="text" (added)="tags.push($event)">
      <span class="tag">one</span>
    </lily-tag-input-div>`,
})
class Host {
    readonly text = signal("  two  ");
    readonly tags: string[] = [];
}

describe("TagInputDiv", () => {
    test("the root is a named group with the base class", () => {
        const { root } = make({ className: "extra" });
        const group = root.querySelector("div.tag-input-div") as HTMLElement;
        expect(group.getAttribute("role")).toBe("group");
        expect(group.getAttribute("aria-label")).toBe("Tags");
        expect(group.classList.contains("extra")).toBe(true);
    });

    test("holds a named text field", () => {
        const { field } = make();
        expect(field.type).toBe("text");
        expect(field.getAttribute("aria-label")).toBe("Tags");
    });

    test("the field takes disabled, placeholder, name and required", () => {
        const { field } = make({ disabled: true, placeholder: "P", name: "n", required: true });
        expect(field.disabled).toBe(true);
        expect(field.placeholder).toBe("P");
        expect(field.name).toBe("n");
        expect(field.required).toBe(true);
    });

    test("projects the consumer's tags before the field, and Enter adds and clears", async () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        await fixture.whenStable();
        const root: HTMLElement = fixture.nativeElement;
        const field = root.querySelector("input") as HTMLInputElement;
        expect(root.querySelector("div.tag-input-div > span.tag")?.nextElementSibling).toBe(field);

        const event = enter(field);
        fixture.detectChanges();
        expect(fixture.componentInstance.tags).toEqual(["two"]);
        expect(fixture.componentInstance.text()).toBe("");
        expect(event.defaultPrevented).toBe(true);
    });

    test("Enter on blank text adds nothing and stays a normal Enter", () => {
        const { fixture, field } = make({ value: "   " });
        const added = vi.fn();
        fixture.componentInstance.added.subscribe(added);
        const event = enter(field);
        expect(added).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(false);
    });

    test("Enter during an IME composition adds nothing", () => {
        const { fixture, field } = make({ value: "one" });
        const added = vi.fn();
        fixture.componentInstance.added.subscribe(added);
        enter(field, { isComposing: true });
        expect(added).not.toHaveBeenCalled();
        expect(fixture.componentInstance.value()).toBe("one");
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    test("a canAdd that returns false rejects the tag and keeps the text", () => {
        const canAdd = vi.fn(() => false);
        const { fixture, field } = make({ value: "too long", canAdd });
        const added = vi.fn();
        fixture.componentInstance.added.subscribe(added);
        const event = enter(field);
        fixture.detectChanges();
        expect(canAdd).toHaveBeenCalledWith("too long");
        expect(added).not.toHaveBeenCalled();
        expect(fixture.componentInstance.value()).toBe("too long");
        // Still the tag field's Enter, never a form submit.
        expect(event.defaultPrevented).toBe(true);
    });

    test("a canAdd that accepts adds and clears", () => {
        const { fixture, field } = make({ value: "ok", canAdd: () => true });
        const added = vi.fn();
        fixture.componentInstance.added.subscribe(added);
        enter(field);
        expect(added).toHaveBeenCalledWith("ok");
        expect(fixture.componentInstance.value()).toBe("");
    });
});

test("cancelled, composing and non-editable actions leave the draft and parser alone", () => {
    const parse = vi.fn((text: string) => text.split(","));
    const add = vi.fn();
    const { field: input } = make({ value: "draft", parse, canAdd: add });
    const enterKey = (extra: KeyboardEventInit = {}) =>
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...extra });
    const cancelled = enterKey();
    cancelled.preventDefault();
    input.dispatchEvent(cancelled);
    expect(input.dispatchEvent(enterKey({ keyCode: 229 }))).toBe(true);
    input.readOnly = true;
    expect(input.dispatchEvent(enterKey())).toBe(true);
    input.readOnly = false;
    const group = document.createElement("fieldset");
    group.disabled = true;
    input.before(group);
    group.append(input);
    expect(input.dispatchEvent(enterKey())).toBe(true);
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEvent, "clipboardData", { value: { getData: () => "a,b" } });
    expect(input.dispatchEvent(pasteEvent)).toBe(true);
    expect(input.value).toBe("draft");
    expect(parse).not.toHaveBeenCalled();
    expect(add).not.toHaveBeenCalled();
    group.disabled = false;
    expect(input.dispatchEvent(enterKey())).toBe(false);
    expect(add).toHaveBeenCalledOnce();
});

@Component({
    standalone: true,
    imports: [TagInputDiv],
    template: `<form><lily-tag-input-div label="Tags" [(value)]="text" [parse]="parse" [canAdd]="offer" [inputAttributes]="attributes()"><input value="Accessory"></lily-tag-input-div></form><form id="other-tags"></form>`,
})
class ResetHost {
    readonly text = signal("");
    readonly attributes = signal<{ form?: string }>({});
    readonly parse = (text: string) => text.split(/[,\n]/);
    readonly offer = vi.fn((tag: string) => tag !== "Keep");
}

function resetPage(initial: string) {
    const fixture = TestBed.createComponent(ResetHost);
    const page = fixture.componentInstance;
    page.text.set(initial);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector(".tag-input-div-field");
    const edit = (text: string) => {
        input.value = text;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        fixture.detectChanges();
    };
    const settle = async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        fixture.detectChanges();
        expect(page.text()).toBe(input.value);
    };
    return { input, edit, settle, offer: page.offer, fixture };
}

test.each([
    { initial: "", offered: [], rest: "" },
    { initial: "Original", offered: ["Original"], rest: "" },
    { initial: "One\nKeep,Two", offered: ["One", "Keep", "Two"], rest: "Keep" },
])(
    "Enter immediately after reset uses $initial and the reset never replays",
    async ({ initial, offered, rest }) => {
        const { input, edit, settle, offer } = resetPage(initial);
        await edit("Discarded");
        input.form!.reset();
        expect(enter(input).defaultPrevented).toBe(offered.length > 0);
        await settle();
        expect(offer.mock.calls.map(([tag]) => tag)).toEqual(offered);
        expect(input.value).toBe(rest);
    },
);

test("a cancelled reset keeps the draft and a later edit supersedes a successful reset", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("Current");
    input.form!.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    input.form!.reset();
    enter(input);
    input.form!.reset();
    await edit("New");
    await settle();
    expect(input.value).toBe("New");
    enter(input);
    expect(offer.mock.calls).toEqual([["Current"], ["New"]]);
});

test("a rejected paste after reset stays in the restored draft", async () => {
    const { input, edit, settle, offer } = resetPage("AB");
    await edit("Discarded");
    input.form!.reset();
    input.setSelectionRange(1, 1);
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => "One,Keep" } });
    expect(input.dispatchEvent(event)).toBe(false);
    await settle();
    expect(offer.mock.calls).toEqual([["One"], ["Keep"]]);
    expect(input.value).toBe("AKeepB");
});

test("reset follows the tag field's own form without writing to a projected control", async () => {
    const { fixture, input, edit, settle } = resetPage("Original");
    const first = input.form!;
    const accessory = first.querySelector("input")!;
    await edit("Discarded");
    first.reset();
    await settle();
    expect(accessory.value).toBe("Accessory");
    fixture.componentInstance.attributes.set({ form: "other-tags" });
    fixture.detectChanges();
    await edit("Moved");
    first.reset();
    await settle();
    expect(input.value).toBe("Moved");
    input.form!.reset();
    await settle();
    expect(input.value).toBe("Original");
});

test("accepting a restored tag clears the field even if the previous model was empty", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("");
    input.form!.reset();
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["Original"]]);
    expect(input.value).toBe("");
});

test("a rejected draft survives a second immediate Enter without replaying accepted tags", async () => {
    const { input, edit, settle, offer } = resetPage("One,Keep");
    await edit("Discarded");
    input.form!.reset();
    enter(input);
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["One"], ["Keep"], ["Keep"]]);
    expect(input.value).toBe("Keep");
});

test("an add callback can start a new draft during the first Enter after reset", async () => {
    const { input, edit, settle, offer } = resetPage("Original");
    await edit("Discarded");
    offer.mockImplementationOnce(() => {
        input.value = "Next";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
    });
    input.form!.reset();
    enter(input);
    await settle();
    expect(offer.mock.calls).toEqual([["Original"]]);
    expect(input.value).toBe("Next");
});

@Component({
    standalone: true,
    imports: [ReactiveFormsModule, LilyFormControl, TagInputDiv],
    template: `<form [formGroup]="form">
        <lily-tag-input-div label="First" formControlName="first" (added)="added.push($event)" />
        <lily-tag-input-div label="Second" formControlName="second" (added)="added.push($event)" />
    </form>`,
})
class ManagedTags {
    readonly form = new FormGroup({
        first: new FormControl("First"),
        second: new FormControl("Second", { nonNullable: true }),
    });
    readonly added: string[] = [];
}

test.each([false, true])(
    "the form owns nullable and nonnullable reset values, immediate Enter %s",
    async (submit) => {
        const fixture = TestBed.createComponent(ManagedTags);
        fixture.detectChanges();
        const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
        const [first, second] = form.querySelectorAll("input");
        for (const input of [first, second]) {
            input.value = "Discarded";
            input.dispatchEvent(new Event("input", { bubbles: true }));
        }
        fixture.detectChanges();
        form.reset();
        if (submit) {
            expect(enter(first).defaultPrevented).toBe(false);
            expect(enter(second).defaultPrevented).toBe(true);
        }
        await new Promise((resolve) => setTimeout(resolve, 5));
        fixture.detectChanges();
        expect(fixture.componentInstance.added).toEqual(submit ? ["Second"] : []);
        expect(fixture.componentInstance.form.value).toEqual({
            first: null,
            second: submit ? "" : "Second",
        });
        expect(first.value).toBe("");
        expect(second.value).toBe(submit ? "" : "Second");
    },
);
