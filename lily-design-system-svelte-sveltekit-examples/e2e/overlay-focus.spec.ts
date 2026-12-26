import { test, expect, type Page } from "@playwright/test";

// Where focus goes when an overlay closes (tasks.md P75-T2), in Chromium, Firefox and WebKit: first the native popover
// and <dialog> on a bare page, then Lily's popover, dropdown-menu, context-menu and dialog on /overlay-focus.
//
//   Escape, its own close control, or script: closed, focus back on the trigger (every engine, native and Lily).
//   A press on another control: a popup closes and focus is on that control, except where the platform leaves focus on <body>
//     (WebKit on macOS). A modal dialog stays open with focus inside.
//   A press on plain text: a popup closes and focus is on <body>, Tab continuing from the press in Chromium and Firefox;
//     a modal dialog stays open with focus inside.
//
// Lily moves no focus of its own on a pointer close: sending it to the trigger would scroll back and undo the press.

// Linux WebKit focuses pressed buttons, macOS WebKit does not. Measure a press
// outside any overlay with the same browser and require the exact same result.
async function buttonFocus(page: Page, browserName: string, reason: string) {
    if (reason !== "outside-focusable" || browserName !== "webkit") return "outside";
    await page.setContent('<input autofocus><button id="control">Control</button>');
    await page.locator("input").focus();
    await page.locator("#control").click();
    const active = await page.evaluate(() => document.activeElement?.tagName);
    expect(["BODY", "BUTTON"]).toContain(active);
    return active === "BUTTON" ? "outside" : "BODY";
}

function expected(
    kind: "popover" | "dialog",
    reason: string,
    pressed: string,
    trigger: string,
    inside: string,
): { open: boolean; focus: string } {
    if (
        reason === "escape" ||
        reason === "close" ||
        reason === "close-button" ||
        reason === "script"
    )
        return { open: false, focus: trigger };
    if (kind === "dialog") return { open: true, focus: inside };
    if (reason === "outside-focusable") return { open: false, focus: pressed };
    return { open: false, focus: "BODY" };
}
const html = `<button id="before">Before</button>
<button id="pt" popovertarget="pop">Popover trigger</button>
<div id="pop" popover="auto"><button id="pin">In popover</button><button id="pclose" popovertarget="pop" popovertargetaction="hide">Close</button></div>
<button id="dt">Dialog trigger</button>
<dialog id="dlg"><button id="din">In dialog</button><button id="dclose">Close</button></dialog>
<button id="outside">Outside</button><p id="text" style="height:200px">Plain text</p>
<script>
dt.onclick = () => dlg.showModal(); dclose.onclick = () => dlg.close();
</script>`;
const reasons = [
    "escape",
    "close-button",
    "script",
    "outside-focusable",
    "outside-nothing",
] as const;
for (const kind of ["popover", "dialog"] as const) {
    for (const reason of reasons) {
        test(`${kind} ${reason}`, async ({ page, browserName }) => {
            const pressed = await buttonFocus(page, browserName, reason);
            await page.setContent(html);
            const trig = kind === "popover" ? "#pt" : "#dt";
            await page.focus(trig);
            await page.keyboard.press("Enter");
            await expect(page.locator(kind === "popover" ? "#pop" : "#dlg")).toBeVisible();
            await page.focus(kind === "popover" ? "#pin" : "#din");
            if (reason === "escape") await page.keyboard.press("Escape");
            if (reason === "close-button") {
                await page.focus(kind === "popover" ? "#pclose" : "#dclose");
                await page.keyboard.press("Enter");
            }
            if (reason === "script")
                await page.evaluate(
                    (k) =>
                        k === "popover"
                            ? (document.getElementById("pop") as HTMLElement).hidePopover()
                            : (document.getElementById("dlg") as HTMLDialogElement).close(),
                    kind,
                );
            if (reason === "outside-focusable")
                await page.mouse.click(
                    ...(await page
                        .locator("#outside")
                        .boundingBox()
                        .then((b) => [b!.x + 5, b!.y + 5] as [number, number])),
                );
            if (reason === "outside-nothing")
                await page.mouse.click(
                    ...(await page
                        .locator("#text")
                        .boundingBox()
                        .then((b) => [b!.x + 50, b!.y + 100] as [number, number])),
                );
            const read = () =>
                page.evaluate(() => ({
                    active: document.activeElement?.id || document.activeElement?.tagName,
                    open:
                        (document.getElementById("pop") as HTMLElement).matches(":popover-open") ||
                        (document.getElementById("dlg") as HTMLDialogElement).open,
                }));
            const want = expected(
                kind,
                reason,
                pressed,
                { popover: "pt", dialog: "dt" }[kind],
                "inside",
            );
            await expect.poll(read).toEqual({
                open: want.open,
                active:
                    want.focus === "inside"
                        ? expect.stringMatching(/^(din|dclose|dlg)$/)
                        : want.focus,
            });
        });
    }
}

// The components, on /overlay-focus.
const overlays = {
    popover: {
        open: async (page: Page) => {
            await page.locator("#overlay-focus-help").focus();
            await page.keyboard.press("Enter");
            await page.getByRole("button", { name: "Close help" }).focus();
        },
        trigger: "#overlay-focus-help",
        panel: ".popover",
        close: async (page: Page) => {
            await page.getByRole("button", { name: "Close help" }).focus();
            await page.keyboard.press("Enter");
        },
    },
    "dropdown-menu": {
        open: async (page: Page) => {
            await page.locator(".dropdown-menu > button").focus();
            await page.keyboard.press("Enter");
            await page.getByRole("menuitem", { name: "Print" }).focus();
        },
        trigger: ".dropdown-menu > button",
        panel: ".dropdown-menu [role=menu]",
        close: async (page: Page) => {
            await page.getByRole("menuitem", { name: "Print" }).focus();
            await page.keyboard.press("Enter");
        },
    },
    "context-menu": {
        open: async (page: Page) => {
            const record = page.locator(".overlay-focus-record");
            await record.focus();
            // The menu key and Shift+F10 fire contextmenu on the focused element.
            await record.dispatchEvent("contextmenu");
            await page.getByRole("menuitem", { name: "Copy" }).focus();
        },
        trigger: ".overlay-focus-record",
        panel: ".context-menu",
        close: async (page: Page) => {
            await page.getByRole("menuitem", { name: "Copy" }).focus();
            await page.keyboard.press("Enter");
        },
    },
    dialog: {
        open: async (page: Page) => {
            await page.locator("#overlay-focus-open-dialog").focus();
            await page.keyboard.press("Enter");
            await page.getByRole("button", { name: "Close the dialog" }).focus();
        },
        trigger: "#overlay-focus-open-dialog",
        panel: "dialog.dialog",
        close: async (page: Page) => {
            await page.getByRole("button", { name: "Close the dialog" }).focus();
            await page.keyboard.press("Enter");
        },
    },
} as const;

for (const [name, o] of Object.entries(overlays)) {
    for (const reason of ["escape", "close", "outside-focusable", "outside-nothing"] as const) {
        test(`component ${name} ${reason}`, async ({ page, browserName }) => {
            const pressed = await buttonFocus(page, browserName, reason);
            await page.goto("/overlay-focus");
            await page.waitForLoadState("networkidle");
            await o.open(page);
            await expect(page.locator(o.panel)).toBeVisible();
            if (reason === "escape") await page.keyboard.press("Escape");
            if (reason === "close") await o.close(page);
            const at = async (sel: string, dx = 5, dy = 5) => {
                const b = (await page.locator(sel).boundingBox())!;
                await page.mouse.click(b.x + dx, b.y + dy);
            };
            if (reason === "outside-focusable") await at("#overlay-focus-elsewhere");
            if (reason === "outside-nothing") await at(".overlay-focus-text", 40, 10);
            const read = () =>
                page.evaluate(
                    ([trigger, panel]) => {
                        const a = document.activeElement as HTMLElement | null;
                        const p = document.querySelector(panel) as HTMLElement | null;
                        const isOpen =
                            !!p &&
                            (p.matches("dialog")
                                ? (p as HTMLDialogElement).open
                                : p.matches(":popover-open"));
                        const where =
                            a === document.querySelector(trigger)
                                ? "trigger"
                                : p?.contains(a)
                                  ? "inside"
                                  : a?.id || a?.tagName;
                        return { where, isOpen };
                    },
                    [o.trigger, o.panel],
                );
            const want = expected(
                name === "dialog" ? "dialog" : "popover",
                reason,
                pressed,
                "trigger",
                "inside",
            );
            await expect.poll(read).toEqual({
                isOpen: want.open,
                where: want.focus === "outside" ? "overlay-focus-elsewhere" : want.focus,
            });
        });
    }
}
