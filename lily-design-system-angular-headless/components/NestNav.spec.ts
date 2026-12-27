import { Component, signal } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { NestNav } from "./NestNav";
import { NestList } from "./NestList";
import { NestListItem } from "./NestListItem";
import { NestButton } from "./NestButton";
import { NestBackButton } from "./NestBackButton";

@Component({
    standalone: true,
    imports: [NestNav, NestList, NestListItem, NestButton, NestBackButton],
    template: `
            <lily-nest-nav label="Services" [(path)]="path">
                <ol lily-nest-list>
                    <li lily-nest-list-item><a href="#urgent">Urgent care</a></li>
                    <li lily-nest-list-item value="appointments">
                        <button lily-nest-button>Appointments</button>
                        <ol lily-nest-list label="Appointments" className="deeper" data-test="x">
                            <li lily-nest-list-item>
                                <button lily-nest-back-button label="Back to all services">All services</button>
                            </li>
                            <li lily-nest-list-item><a href="#all">All appointments</a></li>
                        </ol>
                    </li>
                </ol>
            </lily-nest-nav>
    `,
})
class Menu {
    readonly path = signal<string[]>([]);
}

let fixture: ComponentFixture<Menu>;
const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
};
async function setup() {
    fixture = TestBed.createComponent(Menu);
    document.body.appendChild(fixture.nativeElement);
    await settle();
}

describe("NestNav", () => {
    test("focus skips an unavailable Back and returns to a usable parent link", async () => {
        await setup();
        try {
            const open = find<HTMLButtonElement>("button.nest-button");
            const back = find<HTMLButtonElement>("button.nest-back-button");
            back.setAttribute("aria-disabled", "true");
            open.click();
            await settle();
            expect(document.activeElement).toBe(find('a[href="#all"]'));
            expect(fixture.componentInstance.path()).toEqual(["appointments"]);
            back.removeAttribute("aria-disabled");
            open.disabled = true;
            back.click();
            await settle();
            expect(document.activeElement).toBe(find('a[href="#urgent"]'));
            expect(fixture.componentInstance.path()).toEqual([]);
        } finally {
            fixture.destroy();
            fixture.nativeElement.remove();
        }
    });

    test("shows one level at a time, with focus following", async () => {
        await setup();
        expect(find("nav.nest-nav").getAttribute("aria-label")).toBe("Services");
        const deeper = find(".nest-list.deeper");
        expect(deeper.hidden).toBe(true);
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        const open = find<HTMLButtonElement>("button.nest-button");
        const back = find<HTMLButtonElement>("button.nest-back-button");
        expect(back.getAttribute("type")).toBe("button");
        expect(back.getAttribute("aria-label")).toBe("Back to all services");
        open.click();
        await settle();
        expect(fixture.componentInstance.path()).toEqual(["appointments"]);
        expect(deeper.hidden).toBe(false);
        expect(document.activeElement).toBe(back);
        back.click();
        await settle();
        expect(fixture.componentInstance.path()).toEqual([]);
        expect(document.activeElement).toBe(open);
        fixture.componentInstance.path.set(["appointments"]);
        await settle();
        expect(deeper.hidden).toBe(false);
        fixture.destroy();
        fixture.nativeElement.remove();
    });
});
