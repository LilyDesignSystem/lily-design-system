// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { expect, test } from "vitest";
import { Splitter } from "./Splitter";

@Component({
    standalone: true,
    imports: [Splitter],
    template: `<lily-splitter label="Resize" [step]="5" [(value)]="value" (commit)="commits.push($event)" />`,
})
class Host {
    value = 50;
    commits: number[] = [];
}

test("an arrow press moves by step and emits commit with the settled value", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const separator = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
        '[role="separator"]',
    )!;
    separator.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(55);
    expect(fixture.componentInstance.commits).toEqual([55]);
});
