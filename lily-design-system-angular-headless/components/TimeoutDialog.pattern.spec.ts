// The shared dialog contract (tasks.md P50-T31). The dialog's own events do not reach the host element, so an app learns
// that the warning was dismissed from `openChange`.
import { TestBed } from "@angular/core/testing";
import { expect, test } from "vitest";

import { runPattern } from "../../shared/pattern-tester";
import { TimeoutDialog as Subject } from "./TimeoutDialog";

test("meets the dialog contract and reports that it was dismissed", async () => {
    const fixture = TestBed.createComponent(Subject);
    fixture.componentRef.setInput("label", "Session about to expire");
    fixture.detectChanges();
    const settle = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
    };
    const reported: boolean[] = [];
    fixture.componentInstance.open.subscribe((open) => reported.push(open));
    await runPattern("dialog", {
        root: fixture.nativeElement,
        hook: "timeout-dialog",
        settle,
        open: async () => {
            fixture.componentRef.setInput("open", false);
            await settle();
            fixture.componentRef.setInput("open", true);
            await settle();
        },
    });
    expect(reported).toEqual([false, false]);
});
