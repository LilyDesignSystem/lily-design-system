import { test, expect, type Page } from "@playwright/test";

// A searchable checklist (tasks.md P96-T17, the Roadmaps tracker's "Finding and assigning records"): the ticked ids are
// kept apart from what the search shows, so a hidden choice survives a change to the visible ones and a cleared search
// (and is still saved); an empty collection is not "no matches"; the counts come out in the page's own words; focus
// stays in the search field after clearing; a short list has no search.

async function open(page: Page) {
    await page.goto("/searchable-checklist");
    await page.waitForLoadState("networkidle");
    return page.getByRole("group", { name: "Assigned roadmaps" });
}

test("a choice the search hides survives a change to the visible ones and a cleared search", async ({
    page,
}) => {
    const group = await open(page);
    // Cardiac care starts ticked; tick Maternity as well.
    await group.getByRole("checkbox", { name: "Maternity" }).check();
    const search = group.getByRole("searchbox", { name: "Search roadmaps" });
    await search.fill("care");
    await expect(group.getByRole("checkbox", { name: "Maternity" })).toHaveCount(0);
    // Change the visible selection: untick Cardiac care, tick Eye care.
    await group.getByRole("checkbox", { name: "Cardiac care" }).uncheck();
    await group.getByRole("checkbox", { name: "Eye care" }).check();
    await expect(group.getByRole("status")).toHaveText(
        "5 of 12 roadmaps shown. 2 selected, 1 hidden by the search.",
    );
    // Save while Maternity is hidden: it is still sent.
    await page.getByRole("button", { name: "Save roadmaps" }).click();
    await expect(page.locator(".searchable-checklist-saved")).toHaveAttribute(
        "data-saved",
        "rm-107 rm-108",
    );
    await group.getByRole("button", { name: "Clear search" }).click();
    await expect(group.getByRole("checkbox", { name: "Maternity" })).toBeChecked();
    await expect(group.getByRole("checkbox", { name: "Eye care" })).toBeChecked();
    await expect(group.getByRole("checkbox", { name: "Cardiac care" })).not.toBeChecked();
    await expect(group.getByRole("status")).toHaveText("12 roadmaps. 2 selected.");
});

test("clearing the search keeps focus in the search field, by button and by Escape", async ({
    page,
}) => {
    const group = await open(page);
    const search = group.getByRole("searchbox", { name: "Search roadmaps" });
    await search.fill("eye");
    await group.getByRole("button", { name: "Clear search" }).click();
    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
    await expect(group.getByRole("button", { name: "Clear search" })).toHaveCount(0);
    await search.fill("eye");
    await search.press("Escape");
    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
});

test("no matches and an empty collection say different things", async ({ page }) => {
    const group = await open(page);
    await group.getByRole("searchbox", { name: "Search roadmaps" }).fill("zzz");
    await expect(group.getByText("No roadmaps match your search.")).toBeVisible();
    await expect(group.getByRole("checkbox")).toHaveCount(0);
    await expect(group.getByRole("status")).toHaveText(
        "0 of 12 roadmaps shown. 1 selected, 1 hidden by the search.",
    );
    const archived = page.getByRole("group", { name: "Archived roadmaps" });
    await expect(archived.getByText("There are no archived roadmaps.")).toBeVisible();
    await expect(archived.getByText("No archived roadmaps match your search.")).toHaveCount(0);
    // Nothing to search in an empty collection.
    await expect(archived.getByRole("searchbox")).toHaveCount(0);
});

test("a short list is shown whole, with no search", async ({ page }) => {
    await open(page);
    const regions = page.getByRole("group", { name: "Regions" });
    await expect(regions.getByRole("searchbox")).toHaveCount(0);
    await expect(regions.getByRole("checkbox")).toHaveCount(3);
});

test("each item is a CheckListItem: its description is read after the name, not as part of it", async ({
    page,
}) => {
    await open(page);
    const regions = page.getByRole("group", { name: "Regions" });
    const north = regions.getByRole("checkbox", { name: "North", exact: true });
    await expect(north).toHaveAccessibleDescription("Four clinics, two hospitals");
    // bind:checked on CheckListItem (P96-T30) carries the tick back to the composition's selected ids.
    await north.check();
    await expect(north).toBeChecked();
    await expect(regions.locator(".check-list-item")).toHaveCount(3);
});
