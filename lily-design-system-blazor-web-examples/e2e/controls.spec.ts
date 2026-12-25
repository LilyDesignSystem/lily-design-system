import { test, expect } from "@playwright/test";

// The controls that need the browser and C# together, on /demos/controls. bUnit runs no JS and tests/js no C#.
//
// What IS asserted, with real input: each value reaching its C# parameter, a form staying on the page, Enter adding a
// tag rather than submitting, the native key on a switch, a popover in the top layer, real scrolling, the scrollspy.
// What is NOT asserted: the time input's own segments, the native select popup, styling.

test.beforeEach(async ({ page }) => {
    await page.goto("/demos/controls");
    // Interactive once the circuit is up: hydrating replaces the prerendered DOM, so the click may have to be repeated.
    await expect(async () => {
        await page.getByTestId("toggle").click();
        await expect(page.getByTestId("toggle-state")).toHaveText("Pressed: True", {
            timeout: 500,
        });
    }).toPass({ timeout: 30_000 });
    await page.getByTestId("toggle").click();
    await expect(page.getByTestId("toggle-state")).toHaveText("Pressed: False");
});

test("toggle button: Space and Enter toggle once each", async ({ page }) => {
    const toggle = page.getByTestId("toggle");
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("toggle-state")).toHaveText("Pressed: True");
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
});

test("slider: keeps a value above the default max, and arrows reach C#", async ({ page }) => {
    const slider = page.getByTestId("slider");
    await expect(slider).toHaveValue("150");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("slider-state")).toHaveText("Volume: 151");
    await page.keyboard.press("End");
    await expect(page.getByTestId("slider-state")).toHaveText("Volume: 200");
});

test("time picker input: binds a string", async ({ page }) => {
    const time = page.getByTestId("time");
    await expect(time).toHaveAttribute("type", "time");
    await expect(time).toHaveValue("09:30");
    await time.fill("10:15");
    await expect(page.getByTestId("time-state")).toHaveText("Time: 10:15");
});

test("the time inputs report no seconds Blazor added", async ({ page }) => {
    await page.getByTestId("time-input").fill("10:00");
    await expect(page.getByTestId("time-input-state")).toHaveText("Time input: 10:00");
    await page.getByTestId("datetime").fill("2026-11-05T10:15");
    await expect(page.getByTestId("datetime-state")).toHaveText("Date and time: 2026-11-05T10:15");
});

test("select: binds, and an unbound one keeps the option marked selected", async ({ page }) => {
    await page.getByTestId("select").selectOption("blue");
    await expect(page.getByTestId("select-state")).toHaveText("Colour: blue");
    await expect(page.getByTestId("select-unbound")).toHaveValue("m");
});

test("theme select: starts on its value and binds", async ({ page }) => {
    await expect(page.getByTestId("theme")).toHaveValue("dark");
    await page.getByTestId("theme").selectOption("light");
    await expect(page.getByTestId("theme-state")).toHaveText("Theme: light");
});

test("details: the summary reaches C#, and C# opens it without a flip back", async ({ page }) => {
    const details = page.getByTestId("details");
    await details.locator("summary").click();
    await expect(page.getByTestId("details-state")).toHaveText("Open: True");
    await details.locator("summary").click();
    await expect(page.getByTestId("details-state")).toHaveText("Open: False");
    await page.getByTestId("details-from-csharp").click();
    await expect(details).toHaveAttribute("open", "");
    await expect(page.getByTestId("details-state")).toHaveText("Open: True");
    await expect(details).toHaveAttribute("open", "");
});

test("tag input: Enter adds and clears without submitting; an empty Enter submits", async ({
    page,
}) => {
    const field = page.getByTestId("tags").locator("input");
    await field.focus();
    await page.keyboard.type("  one ");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("tags-state")).toHaveText("Tags: one");
    await expect(field).toHaveValue("");
    await expect(page.getByTestId("tags").locator(".tag")).toHaveText("one");
    await expect(page.getByTestId("form-state")).toHaveText("Submits: 0, resets: 0");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("form-state")).toHaveText("Submits: 1, resets: 0");
    await expect(page).toHaveURL(/\/demos\/controls$/);
});

test("form: reset reports; data filter form: submit stays on the page", async ({ page }) => {
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByTestId("form-state")).toHaveText("Submits: 0, resets: 1");
    await page.getByRole("button", { name: "Filter", exact: true }).click();
    await expect(page.getByTestId("filter-state")).toHaveText("Filters: 1");
    await expect(page).toHaveURL(/\/demos\/controls$/);
});

test("newsletter: the address reaches C#, and success shows the message", async ({ page }) => {
    const form = page.getByTestId("newsletter");
    await expect(form.getByRole("status")).toBeHidden();
    await form.getByRole("textbox", { name: "Email" }).fill("a@example.org");
    await expect(page.getByTestId("newsletter-state")).toHaveText("Email: a@example.org");
    await form.getByRole("button", { name: "Join" }).click();
    await expect(form).toHaveAttribute("data-state", "success");
    await expect(form.getByRole("status")).toHaveText("Thank you");
});

test("popconfirm: Open shows it, and the buttons reach C#", async ({ page }) => {
    const dialog = page.getByTestId("popconfirm");
    await expect(dialog).toBeHidden();
    await page.getByTestId("popconfirm-open").click();
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((node) => node.matches(":popover-open"))).toBe(true);
    await dialog.getByRole("button", { name: "Yes" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("popconfirm-state")).toHaveText("Confirmed: 1");
    await page.getByTestId("popconfirm-open").click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "No" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("popconfirm-state")).toHaveText("Confirmed: 1");
});

test("popconfirm: opens under its anchor, and in the viewport with none", async ({ page }) => {
    await page.getByTestId("popconfirm-open").click();
    await expect(page.getByTestId("popconfirm")).toBeVisible();
    const trigger = (await page.getByTestId("popconfirm-open").boundingBox())!;
    const box = (await page.getByTestId("popconfirm").boundingBox())!;
    expect(Math.abs(box.x - trigger.x)).toBeLessThan(2);
    expect(Math.abs(box.y - (trigger.y + trigger.height))).toBeLessThan(2);
    await page.getByTestId("popconfirm").getByRole("button", { name: "No" }).click();

    await page.getByTestId("unanchored-open").click();
    const dialog = page.getByTestId("unanchored");
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await dialog.getByRole("button", { name: "No" }).click();
    await expect(dialog).toBeHidden();
});

test("horizontal scroller: the keys scroll it", async ({ page }) => {
    const scroller = page.getByTestId("scroller");
    const left = () => scroller.evaluate((node) => node.scrollLeft);
    await scroller.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(left).toBe(40);
    await page.keyboard.press("ArrowLeft");
    await expect.poll(left).toBe(0);
    await page.keyboard.press("End");
    await expect.poll(left).toBeGreaterThan(40);
    await page.keyboard.press("Home");
    await expect.poll(left).toBe(0);
});

test("horizontal scroller: End goes to the far edge in right-to-left", async ({ page }) => {
    const scroller = page.getByTestId("scroller");
    await scroller.evaluate((node) => node.setAttribute("dir", "rtl"));
    await scroller.focus();
    await page.keyboard.press("End");
    await expect.poll(() => scroller.evaluate((node) => node.scrollLeft)).toBeLessThan(-40);
});

test("chat composer: Enter sends, Shift+Enter is a line break, and empty sends nothing", async ({
    page,
}) => {
    const field = page.getByTestId("composer").locator("textarea");
    const state = page.getByTestId("composer-state");
    await field.focus();
    await page.keyboard.press("Enter");
    await expect(state).toHaveText("Sent: 0");
    await page.keyboard.type("one");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("two");
    await expect(field).toHaveValue("one\ntwo");
    await expect(state).toHaveText("Sent: 0");
    await page.keyboard.press("Enter");
    await expect(state).toHaveText("Sent: 1 (one two)");
    await expect(field).toHaveValue("one\ntwo");
});

test("contents nav: the section in view reaches C#", async ({ page }) => {
    await expect(page.getByTestId("contents-state")).toHaveText("Active: first");
    await page.evaluate(() => document.getElementById("second")!.scrollIntoView());
    await expect(page.getByTestId("contents-state")).toHaveText("Active: second");
    await expect(
        page.getByTestId("contents").getByRole("link", { name: "Second" }),
    ).toHaveAttribute("aria-current", "true");
});

test("slider reset restores the C# binding and the form value", async ({ page }) => {
    const slider = page.getByTestId("slider");
    const state = page.getByTestId("slider-state");
    await slider.press("End");
    await expect(state).toHaveText("Volume: 200");
    const submitted = await slider.evaluate((input: HTMLInputElement) => {
        const form = document.createElement("form");
        form.id = "volume-settings";
        document.body.append(form);
        input.setAttribute("form", form.id);
        input.name = "volume";
        form.reset();
        return new FormData(form).get("volume");
    });
    expect(submitted).toBe("150");
    await expect(state).toHaveText("Volume: 150");
    await slider.press("ArrowLeft");
    await expect(state).toHaveText("Volume: 149");
});

test("a draft and Enter in the same task reach the parent once", async ({ page }) => {
    const composer = page.getByTestId("composer");
    await expect(composer.locator("button")).toBeDisabled();
    await composer.locator("textarea").evaluate((field: HTMLTextAreaElement) => {
        field.value = "first draft";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
    });
    await expect(page.getByTestId("composer-state")).toHaveText("Sent: 1 (first draft)");
});

test("Enter sends a restored draft before Blazor renders the reset", async ({ page }) => {
    const composer = page.getByTestId("composer");
    const field = composer.locator("textarea");
    await expect(composer.locator("button")).toBeDisabled();
    await field.evaluate((input: HTMLTextAreaElement) => {
        // Set a native default while keeping the current draft empty until reset.
        input.value = "";
        input.defaultValue = "restored draft";
        const form = input.form!;
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
    });
    await expect(page.getByTestId("composer-state")).toHaveText("Sent: 1 (restored draft)");
    await expect(field).toHaveValue("restored draft");
});
