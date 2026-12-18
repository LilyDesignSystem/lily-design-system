// DropdownMenu and Tab in a real browser (tasks.md P87-T16; the APG menu button), as in the Svelte catalog: Tab on an item
// closes the menu and focus goes on to the control after the button; Shift+Tab to the one before. Never the page's first
// control, and the menu is closed.
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import DropdownMenu from "../components/DropdownMenu";

let root: Root | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
    root?.unmount();
    host?.remove();
});

for (const [keys, target] of [
    ["{Tab}", "after"],
    ["{Shift>}{Tab}{/Shift}", "before"],
] as const) {
    test(`${target === "after" ? "Tab" : "Shift+Tab"} from an item closes the menu and lands ${target} the button`, async () => {
        host = document.body.appendChild(document.createElement("div"));
        root = createRoot(host);
        flushSync(() =>
            root!.render(
                <>
                    <button id="first">First</button>
                    <input
                        id="before"
                        aria-label="Before"
                    />
                    <DropdownMenu label="More">
                        {["Rename", "Archive"].map((name) => (
                            <div
                                key={name}
                                role="menuitem"
                                tabIndex={-1}
                            >
                                {name}
                            </div>
                        ))}
                    </DropdownMenu>
                    <input
                        id="after"
                        aria-label="After"
                    />
                </>,
            ),
        );
        const button = host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect.poll(() => document.activeElement?.textContent).toBe("Rename");
        await userEvent.keyboard(keys);
        expect(document.activeElement?.id).toBe(target);
        await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
        expect(host.querySelector(".dropdown-menu-popup")!.matches(":popover-open")).toBe(false);
    });
}
