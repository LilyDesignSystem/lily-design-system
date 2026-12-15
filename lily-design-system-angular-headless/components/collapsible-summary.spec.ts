// Collapsible from the Roadmaps integration (tasks.md P85-T7, finding 27): the summary can be markup (a heading, a
// chevron and a state badge), not only text.
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { expect, test } from "vitest";
import { Collapsible } from "./Collapsible";

@Component({
    standalone: true,
    imports: [Collapsible],
    template: `<lily-collapsible
            ><span summary><h3>Clinic A</h3><span class="tag">Draft</span></span>Content</lily-collapsible
        ><lily-collapsible summary="More">Content</lily-collapsible>`,
})
class Host {}

test("a projected summary renders inside <summary>; without one, the summary text (P85-T7)", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const summaries = (fixture.nativeElement as HTMLElement).querySelectorAll("summary");
    expect(summaries[0].querySelector("h3")!.textContent).toBe("Clinic A");
    expect(summaries[0].querySelector(".tag")!.textContent).toBe("Draft");
    expect(summaries[1].textContent!.trim()).toBe("More");
});
