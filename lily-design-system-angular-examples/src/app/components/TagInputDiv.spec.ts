import { Component, signal } from "@angular/core";
import { describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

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
