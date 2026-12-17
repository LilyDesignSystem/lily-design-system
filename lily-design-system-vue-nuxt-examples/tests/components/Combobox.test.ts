import { fireEvent, render, screen, waitFor } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/Combobox.vue";

describe("Combobox", () => {
    test("renders a combobox input", () => {
        render(Subject, {
            props: { label: "Fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, {
            props: { label: "Search fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox", { name: "Search fruit" })).toBeTruthy();
    });

    test("listbox hidden when closed", () => {
        render(Subject, {
            props: { label: "Fruit", open: false },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    test("listbox shown when open", () => {
        render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("has aria-expanded", () => {
        render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        render(Subject, {
            props: {
                label: "Person",
                describedBy: "person-desc person-error",
                invalid: true,
                "data-testid": "cb",
            },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = screen.getByTestId("cb");
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        render(Subject, {
            props: { label: "Fruit" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        const input = screen.getByRole("combobox");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "F", "data-testid": "cb" },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        expect(screen.getByTestId("cb")).toBeTruthy();
    });

    test("Escape closes the listbox", async () => {
        const { emitted } = render(Subject, {
            props: { label: "Fruit", open: true },
            slots: { default: "<div role='option'>Apple</div>" },
        });
        await fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
        expect(emitted()["update:open"]).toEqual([[false]]);
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        const { rerender } = render(Subject, {
            props: {
                label: "Medicine",
                open: true,
                resultCount: 4,
                resultsLabel: (n: number) => `${n} matches`,
                noResultsLabel: "No matches",
                statusDelay: 0,
            },
        });
        // waitFor, not a fixed sleep: under a loaded CI machine a 10 ms sleep could finish before the status timer.
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent?.trim()).toBe("4 matches"));
        await rerender({ resultCount: 0 });
        await waitFor(() => expect(status.textContent?.trim()).toBe("No matches"));
    });
});
