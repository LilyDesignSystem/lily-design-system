import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView } from "./UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView";

describe("UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView", () => {
    test("renders the span root with the base class", () => {
        const fixture = TestBed.createComponent(
            UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView,
        );
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(
            "span.ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view",
        );
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(
            UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView,
        );
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(
            "span.ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view",
        );
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("ends the hidden label with a no-break space before the value", () => {
        const fixture = TestBed.createComponent(
            UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivView,
        );
        fixture.componentRef.setInput("label", "Number");
        fixture.componentRef.setInput("value", "abc123");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(
            "span.ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view",
        );
        // A plain space at the edge of the hidden span is lost from the text a screen reader reads (tasks.md P96-T41).
        expect(el.querySelector(".screen-reader-span")?.textContent).toBe("Number\u00a0");
        expect(el.textContent).toBe("Number\u00a0abc123");
    });
});
