// Collapsible from the Roadmaps integration (tasks.md P85-T7, finding 27): the summary can be markup (a heading, a
// chevron and a state badge), not only text.
import { render } from "@testing-library/vue";
import { h } from "vue";
import { expect, test } from "vitest";
import Collapsible from "./Collapsible.vue";

test("the summary slot renders inside <summary> (P85-T7)", () => {
    const { container } = render(Collapsible, {
        slots: {
            summary: () => [h("h3", "Clinic A"), h("span", { class: "tag" }, "Draft")],
            default: "Content",
        },
    });
    expect(container.querySelector("summary h3")!.textContent).toBe("Clinic A");
    expect(container.querySelector("summary .tag")!.textContent).toBe("Draft");
});

test("without the slot the summary prop is the text", () => {
    const { container } = render(Collapsible, {
        props: { summary: "More" },
        slots: { default: "Content" },
    });
    expect(container.querySelector("summary")!.textContent).toBe("More");
});
