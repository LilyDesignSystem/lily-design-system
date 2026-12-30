import { test, expect } from "@playwright/test";
import { fileURLToPath, URL } from "node:url";

// tasks.md P105-T1: with a reference theme and no other styling, the column resize handle can be grabbed and dragged.

const theme = fileURLToPath(new URL("../../themes/light.css", import.meta.url));

for (const dir of ["ltr", "rtl"])
    test(`a themed resize handle is large enough to drag, ${dir}`, async ({ page }) => {
        await page.goto("/?resize=3&columns=3&themed");
        await page.addStyleTag({ path: theme });
        await page.evaluate((value) => (document.documentElement.dir = value), dir);
        const handle = page.locator("thead th").nth(1).getByRole("separator");
        const box = (await handle.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(24);
        expect(box.height).toBeGreaterThanOrEqual(24);
        await expect(handle).toHaveCSS("cursor", "col-resize");
        const before = Number(await handle.getAttribute("aria-valuenow"));
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + (dir === "rtl" ? -60 : 60), y, { steps: 4 });
        await page.mouse.up();
        await expect(handle).toHaveAttribute("aria-valuenow", String(before + 60));
    });
