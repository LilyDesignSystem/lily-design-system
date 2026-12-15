// Collapsible from the Roadmaps integration (tasks.md P85-T7, finding 27): the summary can be markup (a heading, a
// chevron and a state badge), not only text.
import { render } from "@solidjs/testing-library";
import { expect, test } from "vitest";
import Collapsible from "./Collapsible";

test("a markup summary renders inside <summary> (P85-T7)", () => {
    const { container } = render(() => (
        <Collapsible
            summary={
                <>
                    <h3>Clinic A</h3>
                    <span class="tag">Draft</span>
                </>
            }
        >
            Content
        </Collapsible>
    ));
    expect(container.querySelector("summary h3")!.textContent).toBe("Clinic A");
    expect(container.querySelector("summary .tag")!.textContent).toBe("Draft");
});
