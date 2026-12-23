import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { TransferList } from "./TransferList";

@Component({
    standalone: true,
    imports: [TransferList],
    template: `<lily-transfer-list label="Team members" sourceLabel="Available" targetLabel="Selected" className="extra">
        <ul source role="listbox" aria-label="Available people"><li role="option">Ada</li></ul>
        <p>stray</p>
        <button actions type="button">Add</button>
        <ul target role="listbox" aria-label="Selected people"><li role="option">Grace</li></ul>
    </lily-transfer-list>`,
})
class TestHost {}

describe("TransferList", () => {
    function root() {
        const fixture = TestBed.createComponent(TestHost);
        fixture.detectChanges();
        return fixture.nativeElement.querySelector("div.transfer-list");
    }

    test("renders a labelled group div with the base class and className", () => {
        const el = root();
        expect(el.getAttribute("role")).toBe("group");
        expect(el.getAttribute("aria-label")).toBe("Team members");
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("source, actions and target, in order, each projecting its own content", () => {
        const el = root();
        expect([...el.children].map((c: Element) => c.className)).toEqual([
            "transfer-list-source",
            "transfer-list-actions",
            "transfer-list-target",
        ]);
        expect(el.querySelector(".transfer-list-source").textContent.trim()).toBe("Ada");
        expect(el.querySelector(".transfer-list-actions button").textContent.trim()).toBe("Add");
        expect(el.querySelector(".transfer-list-target").textContent.trim()).toBe("Grace");
        expect(el.textContent).not.toContain("stray");
    });

    test("the two sections are named by sourceLabel and targetLabel", () => {
        const el = root();
        expect(el.querySelector("section.transfer-list-source").getAttribute("aria-label")).toBe(
            "Available",
        );
        expect(el.querySelector("section.transfer-list-target").getAttribute("aria-label")).toBe(
            "Selected",
        );
    });
});

describe("TransferList — focus after a move (P75-T6)", () => {
    const pick = (root: ParentNode) => ({
        button: root.querySelector<HTMLButtonElement>("[data-transfer-to]")!,
        target: root.querySelector<HTMLElement>('.transfer-list-target [role="listbox"]')!,
    });
    function setup() {
        const fixture = TestBed.createComponent(TransferList);
        fixture.componentRef.setInput("label", "Roles");
        fixture.componentRef.setInput("sourceLabel", "Available");
        fixture.componentRef.setInput("targetLabel", "Selected");
        fixture.detectChanges();
        document.body.appendChild(fixture.nativeElement);
        const root = fixture.nativeElement as HTMLElement;
        root.querySelector(".transfer-list-actions")!.innerHTML =
            '<button type="button" data-transfer-to="target">Add</button>';
        root.querySelector(".transfer-list-target")!.innerHTML =
            '<ul role="listbox" tabindex="0" aria-label="Selected"></ul>';
        return pick(root);
    }
    const later = () => new Promise((r) => setTimeout(r, 5));

    test("focus stays on the move button while it still has work", async () => {
        const { button } = setup();
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(button);
    });

    test("focus follows the items when the move leaves the button disabled", async () => {
        const { button, target } = setup();
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("a move button removed during its click still sends focus to the destination", async () => {
        const { button, target } = setup();
        const icon = button.appendChild(document.createElement("span"));
        button.addEventListener("click", () => button.remove());
        button.focus();
        icon.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("a listbox can forward focus to its active option without the fallback taking over", async () => {
        const { button, target } = setup();
        const option = target.appendChild(document.createElement("li"));
        option.setAttribute("role", "option");
        option.tabIndex = -1;
        const filter = document.createElement("input");
        target.before(filter);
        target.addEventListener("focus", () => option.focus());
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(option);
    });
});
