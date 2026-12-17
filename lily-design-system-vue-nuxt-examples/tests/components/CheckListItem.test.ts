import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";

import { defineComponent, h, ref } from "vue";
import CheckListItem from "../../components/CheckListItem.vue";

// v-model:checked on CheckListItem, both ways (tasks.md P96-T43, the Svelte bind:checked of P96-T30).
const Harness = defineComponent({
    props: { initial: { type: Boolean, default: false } },
    setup(props) {
        const checked = ref(props.initial);
        return () => [
            h("ol", [
                h(
                    CheckListItem,
                    {
                        checked: checked.value,
                        "onUpdate:checked": (next: boolean) => (checked.value = next),
                    },
                    { default: () => "Cardiac care" },
                ),
            ]),
            h("p", { id: "bound" }, checked.value ? "on" : "off"),
            h(
                "button",
                { type: "button", onClick: () => (checked.value = !checked.value) },
                "Flip",
            ),
        ];
    },
});

// Wrap CheckListItem in an <ol> for valid HTML context
function renderInList(props: Record<string, unknown>, slotContent?: string) {
    const container = document.createElement("div");
    const ol = document.createElement("ol");
    container.appendChild(ol);
    document.body.appendChild(container);
    const result = render(CheckListItem, {
        props,
        ...(slotContent != null ? { slots: { default: slotContent } } : {}),
        target: ol,
    });
    return { ...result, container };
}

describe("CheckListItem", () => {
    it("renders an li element", () => {
        renderInList({}, "Task");
        const li = document.querySelector("li");
        expect(li).toBeTruthy();
    });

    it("renders a checkbox input", () => {
        renderInList({}, "Task");
        const checkbox = screen.getByRole("checkbox");
        expect(checkbox).toBeTruthy();
    });

    it("renders children as label text", () => {
        renderInList({}, "Buy groceries");
        const label = document.querySelector("label");
        expect(label?.textContent).toContain("Buy groceries");
    });

    it("is unchecked by default", () => {
        renderInList({}, "Task");
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(false);
    });

    it("supports checked prop", () => {
        renderInList({ checked: true }, "Done");
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
    });

    it("supports disabled prop", () => {
        renderInList({ disabled: true }, "Locked");
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.disabled).toBe(true);
    });

    it("spreads additional attributes onto li", () => {
        renderInList({ "data-testid": "item-1" }, "Task");
        const li = document.querySelector("[data-testid='item-1']");
        expect(li).toBeTruthy();
        expect(li?.tagName).toBe("LI");
    });

    it("v-model:checked follows a tick by the user (P96-T43)", async () => {
        const user = userEvent.setup();
        render(Harness);
        expect(document.getElementById("bound")?.textContent).toBe("off");
        await user.click(screen.getByRole("checkbox", { name: "Cardiac care" }));
        expect(document.getElementById("bound")?.textContent).toBe("on");
        await user.click(screen.getByText("Cardiac care"));
        expect(document.getElementById("bound")?.textContent).toBe("off");
    });

    it("v-model:checked sets the checkbox from the caller's state", async () => {
        const user = userEvent.setup();
        render(Harness, { props: { initial: true } });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
        await user.click(screen.getByRole("button", { name: "Flip" }));
        expect(checkbox.checked).toBe(false);
    });

    it("puts name and value on the checkbox, so a ticked item is sent with a form", () => {
        const form = document.body.appendChild(document.createElement("form"));
        const ol = form.appendChild(document.createElement("ol"));
        render(CheckListItem, {
            props: { name: "roadmap", value: "rm-107", checked: true },
            slots: { default: "Eye care" },
            container: ol,
        });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.name).toBe("roadmap");
        expect(checkbox.value).toBe("rm-107");
        expect(new FormData(form).getAll("roadmap")).toEqual(["rm-107"]);
    });

    it("links a description outside the label to the checkbox", () => {
        render(CheckListItem, {
            slots: { default: "Eye care", description: "Owned by the eye team" },
            container: document.body.appendChild(document.createElement("ol")),
        });
        const checkbox = screen.getByRole("checkbox", { name: "Eye care" });
        const description = document.querySelector(".check-list-item-description");
        expect(description?.textContent).toBe("Owned by the eye team");
        expect(description?.closest("label")).toBeNull();
        expect(description?.id).toBeTruthy();
        expect(checkbox.getAttribute("aria-describedby")).toBe(description?.id);
    });

    it("has no description element or aria-describedby without a description", () => {
        renderInList({}, "Eye care");
        expect(document.querySelector(".check-list-item-description")).toBeNull();
        expect(screen.getByRole("checkbox").hasAttribute("aria-describedby")).toBe(false);
    });
});
