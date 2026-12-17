import { Component, signal } from "@angular/core";
import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { CheckListItem } from "./CheckListItem";

// CheckListItem is an attribute-selector component (`li[lily-check-list-item]`): its host is the
// native <li> the consumer writes, not a wrapper element, so tests mount it via a
// small host template rather than `TestBed.createComponent(CheckListItem)` directly (the
// latter has no <li> to attach to and falls back to a bare <div>).
@Component({
    standalone: true,
    imports: [CheckListItem],
    template: `<li lily-check-list-item [className]="className"></li>`,
})
class TestHost {
    className = "";
}

// [(checked)] on CheckListItem, both ways (tasks.md P96-T43, the Svelte bind:checked of P96-T30).
@Component({
    standalone: true,
    imports: [CheckListItem],
    template: `<ol><li lily-check-list-item [(checked)]="checked">Cardiac care</li></ol>
        <p id="bound">{{ checked() ? "on" : "off" }}</p>
        <button type="button" (click)="checked.set(!checked())">Flip</button>`,
})
class BindHost {
    checked = signal(false);
}

@Component({
    standalone: true,
    imports: [CheckListItem],
    template: `<form>
        <ol>
            <li lily-check-list-item name="roadmap" value="rm-107" [checked]="true" [description]="description">Eye care</li>
            <li lily-check-list-item name="roadmap" value="rm-108">Ear care</li>
        </ol>
    </form>`,
})
class FormHost {
    description: string | undefined = undefined;
}

describe("CheckListItem", () => {
    test("the host is the li itself — no wrapper element — with the base class", () => {
        const fixture = TestBed.createComponent(TestHost);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("li");
        expect(el.tagName).toBe("LI");
        expect(el.classList.contains("check-list-item")).toBe(true);
    });

    test("appends the className input to the host class list", () => {
        const fixture = TestBed.createComponent(TestHost);
        fixture.componentInstance.className = "extra";
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("li");
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("holds a labelled checkbox", () => {
        const fixture = TestBed.createComponent(CheckListItem);
        fixture.componentRef.setInput("checked", true);
        fixture.componentRef.setInput("disabled", true);
        fixture.detectChanges();
        const el = fixture.nativeElement;
        const box = el.querySelector("label input[type=checkbox]");
        expect(box.checked).toBe(true);
        expect(box.disabled).toBe(true);
    });

    test("[(checked)] follows a tick by the user (P96-T43)", () => {
        const fixture = TestBed.createComponent(BindHost);
        fixture.detectChanges();
        const el: HTMLElement = fixture.nativeElement;
        const box = el.querySelector<HTMLInputElement>("input[type=checkbox]")!;
        expect(el.querySelector("#bound")?.textContent).toBe("off");
        box.click();
        fixture.detectChanges();
        expect(el.querySelector("#bound")?.textContent).toBe("on");
        el.querySelector("label")!.click();
        fixture.detectChanges();
        expect(el.querySelector("#bound")?.textContent).toBe("off");
    });

    test("[(checked)] sets the checkbox from the caller's state", () => {
        const fixture = TestBed.createComponent(BindHost);
        fixture.componentInstance.checked.set(true);
        fixture.detectChanges();
        const el: HTMLElement = fixture.nativeElement;
        const box = el.querySelector<HTMLInputElement>("input[type=checkbox]")!;
        expect(box.checked).toBe(true);
        el.querySelector("button")!.click();
        fixture.detectChanges();
        expect(box.checked).toBe(false);
    });

    test("puts name and value on the checkbox, so a ticked item is sent with a form", () => {
        const fixture = TestBed.createComponent(FormHost);
        fixture.detectChanges();
        const el: HTMLElement = fixture.nativeElement;
        const box = el.querySelector<HTMLInputElement>("input[type=checkbox]")!;
        expect(box.name).toBe("roadmap");
        expect(box.value).toBe("rm-107");
        expect(new FormData(el.querySelector("form")!).getAll("roadmap")).toEqual(["rm-107"]);
    });

    test("links a description outside the label to the checkbox", () => {
        const fixture = TestBed.createComponent(FormHost);
        fixture.componentInstance.description = "Owned by the eye team";
        fixture.detectChanges();
        const el: HTMLElement = fixture.nativeElement;
        const box = el.querySelector<HTMLInputElement>("input[type=checkbox]")!;
        const description = el.querySelector(".check-list-item-description");
        expect(description?.textContent).toBe("Owned by the eye team");
        expect(description?.closest("label")).toBeNull();
        expect(description?.id).toBeTruthy();
        expect(box.getAttribute("aria-describedby")).toBe(description?.id);
    });

    test("has no description element or aria-describedby without a description", () => {
        const fixture = TestBed.createComponent(FormHost);
        fixture.detectChanges();
        const el: HTMLElement = fixture.nativeElement;
        expect(el.querySelector(".check-list-item-description")).toBeNull();
        expect(el.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
    });
});
