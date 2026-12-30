import { expect, test } from "vitest";
import { render } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";

import Fixture from "./DataTableTH.sort.fixture.svelte";

test("in the grid the sort button is reached with Enter from its cell, and focus stays on it", async () => {
    const user = userEvent.setup();
    const { container } = render(Fixture);
    const th = container.querySelector("th")!;
    const button = th.querySelector("button")!;

    await user.tab();
    await new Promise((resolve) => setTimeout(resolve));
    expect(document.activeElement).toBe(th);
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(button);
    await user.keyboard("{Enter}");
    expect(th.getAttribute("aria-sort")).toBe("ascending");
    await user.keyboard(" ");
    expect(th.getAttribute("aria-sort")).toBe("descending");
    expect(document.activeElement).toBe(button);
});
