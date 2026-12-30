import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { CalendarTableTH } from "./CalendarTableTH";

@Component({
    standalone: true,
    imports: [CalendarTableTH],
    template: `<table>
        <thead>
            <tr>
                <th
                    lily-calendar-table-th
                    [sortable]="sortable()"
                    [sort]="sort()"
                    [sortOrder]="order()"
                    (sortChange)="asked.push($event)"
                >
                    Name
                </th>
            </tr>
        </thead>
    </table>`,
})
class Host {
    sortable = signal(false);
    sort = signal<"ascending" | "descending" | "none" | undefined>(undefined);
    order = signal<number | undefined>(undefined);
    asked: string[] = [];
}

@Component({
    standalone: true,
    imports: [CalendarTableTH],
    template: `<table>
        <thead>
            <tr>
                <th
                    lily-calendar-table-th
                    [attr.aria-sort]="'ascending'"
                    [attr.data-sort-order]="1"
                >
                    Name
                </th>
            </tr>
        </thead>
    </table>`,
})
class Own {}

describe("CalendarTableTH sorting", () => {
    test("adds a button only when sortable, and asks for the next direction", () => {
        const fixture = TestBed.createComponent(Host);
        const host = fixture.componentInstance;
        fixture.detectChanges();
        const th: HTMLTableCellElement = fixture.nativeElement.querySelector("th");
        expect(th.hasAttribute("aria-sort")).toBe(false);
        expect(th.querySelector("button")).toBeNull();
        expect(th.textContent!.trim()).toBe("Name");

        host.sort.set("descending");
        host.order.set(2);
        fixture.detectChanges();
        expect(th.getAttribute("aria-sort")).toBe("descending");
        expect(th.getAttribute("data-sort-order")).toBe("2");

        host.sort.set(undefined);
        host.sortable.set(true);
        fixture.detectChanges();
        expect(th.getAttribute("aria-sort")).toBe("none");
        const button = th.querySelector("button")!;
        expect(button.type).toBe("button");
        expect(button.className).toBe("calendar-table-th-sort-button");
        expect(button.textContent!.trim()).toBe("Name");
        for (const sort of ["none", "ascending", "descending"] as const) {
            host.sort.set(sort);
            fixture.detectChanges();
            button.click();
        }
        expect(host.asked).toEqual(["ascending", "descending", "none"]);
    });

    test("leaves a consumer's own aria-sort and data-sort-order alone", () => {
        const fixture = TestBed.createComponent(Own);
        fixture.detectChanges();
        const th: HTMLTableCellElement = fixture.nativeElement.querySelector("th");
        expect(th.getAttribute("aria-sort")).toBe("ascending");
        expect(th.getAttribute("data-sort-order")).toBe("1");
    });

    test("takes back only what it wrote", () => {
        const fixture = TestBed.createComponent(Host);
        const host = fixture.componentInstance;
        host.sort.set("ascending");
        fixture.detectChanges();
        host.sort.set(undefined);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector("th").hasAttribute("aria-sort")).toBe(false);
    });
});
