import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { MagyarorszagTajSzamView } from "./MagyarorszagTajSzamView";

describe("MagyarorszagTajSzamView", () => {
    test("renders the span root with the base class", () => {
        const fixture = TestBed.createComponent(MagyarorszagTajSzamView);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("span.magyarorszag-taj-szam-view");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(MagyarorszagTajSzamView);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("span.magyarorszag-taj-szam-view");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("ends the hidden label with a no-break space before the value", () => {
        const fixture = TestBed.createComponent(MagyarorszagTajSzamView);
        fixture.componentRef.setInput("label", "Number");
        fixture.componentRef.setInput("value", "abc123");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("span.magyarorszag-taj-szam-view");
        // A plain space at the edge of the hidden span is lost from the text a screen reader reads (tasks.md P96-T41).
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe("Number\u00a0");
        expect(el.textContent).toBe("Number\u00a0abc123");
    });
});
