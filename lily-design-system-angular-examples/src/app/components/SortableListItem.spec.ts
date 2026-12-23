import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { SortableListItem } from "./SortableListItem";

@Component({
    standalone: true,
    imports: [SortableListItem],
    template: `<ul><li lily-sortable-list-item moveUpLabel="Move Milk up" moveDownLabel="Move Milk down">Milk</li></ul>`,
})
class Host {}

@Component({
    standalone: true,
    imports: [SortableListItem],
    template: `<ul><li lily-sortable-list-item moveUpLabel="Move Milk up" moveDownLabel="Move Milk down" moveFirstLabel="Move Milk to the top" moveLastLabel="Move Milk to the bottom" [first]="ends" [last]="ends" (moveFirst)="log.push('first')" (moveLast)="log.push('last')">Milk</li></ul>`,
})
class EndsHost {
    ends = false;
    log: string[] = [];
}

describe("SortableListItem", () => {
    function row(onMoveDown: () => void) {
        const fixture = TestBed.createComponent(SortableListItem);
        fixture.componentRef.setInput("moveUpLabel", "Up");
        fixture.componentRef.setInput("moveDownLabel", "Down");
        fixture.componentInstance.moveDown.subscribe(onMoveDown);
        fixture.detectChanges();
        const [up, down] = fixture.nativeElement.querySelectorAll(
            "button",
        ) as NodeListOf<HTMLButtonElement>;

        return { up, down };
    }

    test("Enter and Space report one move each and keep the button ready for another", async () => {
        const user = userEvent.setup();
        const move = vi.fn();
        const { down } = row(move);
        down.focus();
        await user.keyboard("{Enter}");
        expect(move).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(move).toHaveBeenCalledTimes(2);
        expect(document.activeElement).toBe(down);
        expect(down.getAttribute("aria-label")).toBe("Down");
    });

    test("respects focus moved by a consumer during the move callback", async () => {
        const { up, down } = row(() => up.focus());
        down.focus();
        down.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("a later focus change wins over a delayed render", async () => {
        const { up, down } = row(vi.fn());
        down.focus();
        down.click();
        await Promise.resolve();
        up.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("a prevented click does not report a move or change focus", async () => {
        const move = vi.fn();
        const { up, down } = row(move);
        up.focus();
        down.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        down.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(move).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(up);
    });

    test("is the native li with two named move buttons; its moves are tested in SortableList's spec", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const li = (fixture.nativeElement as HTMLElement).querySelector("ul > li")!;
        expect(li.className).toContain("sortable-list-item");
        const buttons = li.querySelectorAll("button");
        expect(buttons).toHaveLength(2);
        expect(buttons[0].className).toBe("sortable-list-item-up");
        expect(buttons[1].className).toBe("sortable-list-item-down");
    });

    test("move to the top and the bottom: two more buttons around up and down, emitting and keeping focus (P77-T3)", async () => {
        const fixture = TestBed.createComponent(EndsHost);
        fixture.detectChanges();
        const li = (fixture.nativeElement as HTMLElement).querySelector("ul > li")!;
        const buttons = Array.from(li.querySelectorAll("button"));
        expect(buttons.map((b) => b.className)).toEqual([
            "sortable-list-item-first",
            "sortable-list-item-up",
            "sortable-list-item-down",
            "sortable-list-item-last",
        ]);
        document.body.append(fixture.nativeElement as HTMLElement);
        buttons[0].focus();
        buttons[0].click();
        buttons[3].click();
        expect(fixture.componentInstance.log).toEqual(["first", "last"]);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(buttons[3]);
        (fixture.nativeElement as HTMLElement).remove();
    });

    test("at the ends move to the top and the bottom are aria-disabled and do nothing (P77-T3)", () => {
        const fixture = TestBed.createComponent(EndsHost);
        fixture.componentInstance.ends = true;
        fixture.detectChanges();
        const li = (fixture.nativeElement as HTMLElement).querySelector("ul > li")!;
        const top = li.querySelector<HTMLButtonElement>(".sortable-list-item-first")!;
        const bottom = li.querySelector<HTMLButtonElement>(".sortable-list-item-last")!;
        expect(top.getAttribute("aria-disabled")).toBe("true");
        expect(bottom.getAttribute("aria-disabled")).toBe("true");
        top.click();
        bottom.click();
        expect(fixture.componentInstance.log).toEqual([]);
    });
});
