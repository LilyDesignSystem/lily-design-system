import { Component, signal } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { DrillNav } from "./DrillNav";
import { DrillList } from "./DrillList";
import { DrillListItem } from "./DrillListItem";
import { DrillButton } from "./DrillButton";
import { DrillBackButton } from "./DrillBackButton";

@Component({
    standalone: true,
    imports: [DrillNav, DrillList, DrillListItem, DrillButton, DrillBackButton],
    template: `
            <lily-drill-nav label="Services" [(path)]="path">
                <ol lily-drill-list>
                    <li lily-drill-list-item><a href="#urgent">Urgent care</a></li>
                    <li lily-drill-list-item value="appointments">
                        <button lily-drill-button>Appointments</button>
                        <ol lily-drill-list label="Appointments" className="deeper" data-test="x">
                            <li lily-drill-list-item>
                                <button lily-drill-back-button label="Back to all services">All services</button>
                            </li>
                            <li lily-drill-list-item><a href="#all">All appointments</a></li>
                        </ol>
                    </li>
                </ol>
            </lily-drill-nav>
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

describe("DrillNav", () => {
    test("shows one level at a time, with focus following", async () => {
        await setup();
        expect(find("nav.drill-nav").getAttribute("aria-label")).toBe("Services");
        const deeper = find(".drill-list.deeper");
        expect(deeper.hidden).toBe(true);
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        const open = find<HTMLButtonElement>("button.drill-button");
        const back = find<HTMLButtonElement>("button.drill-back-button");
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
