import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Roadmap from "./examples/roadmap.svelte";

describe("the roadmap example", () => {
    test("edits product details, keeps the retired family, and stages only what changed", async () => {
        const user = userEvent.setup();
        render(Roadmap);
        await user.click(screen.getByRole("button", { name: "Edit product details" }));
        const family = screen.getByRole("combobox", { name: "Family" }) as HTMLSelectElement;
        expect(family.selectedOptions[0].textContent).toBe(
            "A family no longer listed (retired-family)",
        );
        await user.click(screen.getByRole("checkbox", { name: "Betsi Cadwaladr" }));
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(screen.getByRole("status").textContent).toBe(
            JSON.stringify({ organisations: "betsi-cadwaladr\ncardiff-and-vale" }),
        );
    });
});
