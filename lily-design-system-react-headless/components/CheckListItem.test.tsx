import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import { useState, type ReactNode } from "react";
import CheckListItem from "./CheckListItem";

// Wrap CheckListItem in an <ol> for valid HTML context
function renderInList(props: { children?: ReactNode; [key: string]: unknown }) {
    const { children, ...rest } = props;
    return render(
        <ol>
            <CheckListItem {...rest}>{children}</CheckListItem>
        </ol>,
    );
}

describe("CheckListItem", () => {
    test("renders an li element", () => {
        renderInList({ children: "Task" });
        const li = document.querySelector("li");
        expect(li).toBeTruthy();
    });

    test("renders a checkbox input", () => {
        renderInList({ children: "Task" });
        const checkbox = screen.getByRole("checkbox");
        expect(checkbox).toBeTruthy();
    });

    test("renders children as label text", () => {
        renderInList({ children: "Buy groceries" });
        const label = document.querySelector("label");
        expect(label?.textContent).toContain("Buy groceries");
    });

    test("is unchecked by default", () => {
        renderInList({ children: "Task" });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(false);
    });

    test("supports checked prop", () => {
        renderInList({ children: "Done", checked: true });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
    });

    test("supports disabled prop", () => {
        renderInList({ children: "Locked", disabled: true });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.disabled).toBe(true);
    });

    test("spreads additional attributes onto li", () => {
        renderInList({ children: "Task", "data-testid": "item-1" });
        const li = document.querySelector("[data-testid='item-1']");
        expect(li).toBeTruthy();
        expect(li?.tagName).toBe("LI");
    });

    // P96-T43: the Svelte bind:checked of P96-T30, as checked + onChange.
    function Harness({ initial = false }: { initial?: boolean }) {
        const [checked, setChecked] = useState(initial);
        return (
            <>
                <ol>
                    <CheckListItem
                        checked={checked}
                        onChange={setChecked}
                    >
                        Cardiac care
                    </CheckListItem>
                </ol>
                <p id="bound">{checked ? "on" : "off"}</p>
                <button
                    type="button"
                    onClick={() => setChecked(!checked)}
                >
                    Flip
                </button>
            </>
        );
    }

    test("checked + onChange follow a tick by the user (P96-T43)", async () => {
        const user = userEvent.setup();
        render(<Harness />);
        expect(document.getElementById("bound")?.textContent).toBe("off");
        await user.click(screen.getByRole("checkbox", { name: "Cardiac care" }));
        expect(document.getElementById("bound")?.textContent).toBe("on");
        expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(true);
        await user.click(screen.getByText("Cardiac care"));
        expect(document.getElementById("bound")?.textContent).toBe("off");
    });

    test("checked sets the checkbox from the caller's state", async () => {
        const user = userEvent.setup();
        render(<Harness initial />);
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
        await user.click(screen.getByRole("button", { name: "Flip" }));
        expect(checkbox.checked).toBe(false);
    });

    test("without onChange a tick still toggles the checkbox", async () => {
        const user = userEvent.setup();
        renderInList({ children: "Eye care" });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        await user.click(checkbox);
        expect(checkbox.checked).toBe(true);
    });

    test("puts name and value on the checkbox, so a ticked item is sent with a form", () => {
        render(
            <form>
                <ol>
                    <CheckListItem
                        name="roadmap"
                        value="rm-107"
                        checked
                    >
                        Eye care
                    </CheckListItem>
                    <CheckListItem
                        name="roadmap"
                        value="rm-108"
                    >
                        Ear care
                    </CheckListItem>
                </ol>
            </form>,
        );
        const checkbox = screen.getByRole("checkbox", { name: "Eye care" }) as HTMLInputElement;
        expect(checkbox.name).toBe("roadmap");
        expect(checkbox.value).toBe("rm-107");
        expect(new FormData(checkbox.form!).getAll("roadmap")).toEqual(["rm-107"]);
    });

    test("links a description outside the label to the checkbox", () => {
        renderInList({ children: "Eye care", description: "Owned by the eye team" });
        const checkbox = screen.getByRole("checkbox", { name: "Eye care" });
        const description = document.querySelector(".check-list-item-description");
        expect(description?.textContent).toBe("Owned by the eye team");
        expect(description?.closest("label")).toBeNull();
        expect(description?.id).toBeTruthy();
        expect(checkbox.getAttribute("aria-describedby")).toBe(description?.id);
    });

    test("has no description element or aria-describedby without a description", () => {
        renderInList({ children: "Eye care" });
        expect(document.querySelector(".check-list-item-description")).toBeNull();
        expect(screen.getByRole("checkbox").hasAttribute("aria-describedby")).toBe(false);
    });
});
