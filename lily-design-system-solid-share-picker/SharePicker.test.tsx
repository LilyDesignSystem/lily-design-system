import { render, screen, fireEvent } from "./test-utils";
import { createSignal, flush as flushUpdates } from "solid-js";
import { act } from "./test-act";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import SharePicker, {
    canCopy,
    canShareNatively,
    nextSharePickerId,
    type ShareTarget,
} from "./SharePicker";

const URL_UNDER_TEST = "https://example.test/article";

const TARGETS: ShareTarget[] = [
    {
        id: "mastodon",
        label: "Mastodon",
        href: (u, t) =>
            `https://mastodon.test/share?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`,
    },
    {
        id: "linkedin",
        label: "LinkedIn",
        href: (u) => `https://linkedin.test/sharing?url=${encodeURIComponent(u)}`,
    },
];

/**
 * Let pending promise continuations (native share, clipboard) run, and
 * let React flush the state updates they queue. Wrapped in `act` so the
 * updates are committed before assertions and React stays quiet.
 */
async function flush(): Promise<void> {
    await act(async () => {
        await new Promise((r) => setTimeout(r, 0));
    });
}

/** Install a fake async clipboard; returns the writes and a restore fn. */
function stubClipboard(succeed = true): { writes: string[]; restore: () => void } {
    const original = (navigator as any).clipboard;
    const writes: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
            writeText: (s: string) => {
                if (!succeed) return Promise.reject(new Error("denied"));
                writes.push(s);
                return Promise.resolve();
            },
        },
    });
    return {
        writes,
        restore: () => {
            if (original === undefined) delete (navigator as any).clipboard;
            else
                Object.defineProperty(navigator, "clipboard", {
                    configurable: true,
                    value: original,
                });
        },
    };
}

/** Install a fake native share sheet; returns the calls and a restore fn. */
function stubNativeShare(behaviour: "resolve" | "reject" = "resolve") {
    const original = (navigator as any).share;
    const calls: any[] = [];
    Object.defineProperty(navigator, "share", {
        configurable: true,
        value: (data: any) => {
            calls.push(data);
            return behaviour === "resolve"
                ? Promise.resolve()
                : Promise.reject(new Error("AbortError"));
        },
    });
    return {
        calls,
        restore: () => {
            if (original === undefined) delete (navigator as any).share;
            else
                Object.defineProperty(navigator, "share", {
                    configurable: true,
                    value: original,
                });
        },
    };
}

const list = () => document.querySelector(".share-picker-list") as HTMLElement;
const statusText = () =>
    (document.querySelector(".share-picker-status") as HTMLElement).textContent?.trim();
const trigger = () => screen.getByRole("button", { name: "Share" });

beforeEach(() => {
    // jsdom ships neither API; make their absence explicit rather than assumed.
    delete (navigator as any).share;
    delete (navigator as any).clipboard;
});

afterEach(() => {
    delete (navigator as any).share;
    delete (navigator as any).clipboard;
});

describe("SharePicker — markup contract (§7.1–§7.6)", () => {
    test("§7.1 renders a disclosure button controlling a list", () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        const button = trigger();
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.className).toContain("share-picker-button");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const listId = button.getAttribute("aria-controls");
        expect(listId).toBeTruthy();
        expect(document.getElementById(listId!)?.tagName).toBe("UL");
    });

    test("§7.1 the button renders the default arrow SVG icon, hidden from assistive tech", () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        const icon = document.querySelector(".share-picker-icon") as SVGElement;
        expect(icon.tagName.toLowerCase()).toBe("svg");
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        expect(icon.querySelector("path")).toBeTruthy();
    });

    test("§7.1 the root carries the class hook, consumer class, and rest props", () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                class="mine"
                data-testid="root"
            />
        ));
        const root = screen.getByTestId("root");
        expect(root.tagName).toBe("DIV");
        expect(root.className).toBe("share-picker mine");
    });

    test("§7.2 the list is hidden until the button is activated", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        expect(list().hasAttribute("hidden")).toBe(true);
        fireEvent.click(trigger());
        await flush();
        expect(list().hasAttribute("hidden")).toBe(false);
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.3 destinations are real links, not role=menuitem", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const links = document.querySelectorAll<HTMLAnchorElement>(".share-picker-target");
        expect(links.length).toBe(2);
        for (const a of links) {
            expect(a.tagName).toBe("A");
            // Real link semantics are the point: no role override, and safe
            // cross-origin defaults.
            expect(a.getAttribute("role")).toBeNull();
            expect(a.getAttribute("target")).toBe("_blank");
            expect(a.getAttribute("rel")).toBe("noopener noreferrer");
        }
    });

    test("§7.3 newTab: false opts a destination out of target=_blank", async () => {
        render(() => (
            <SharePicker
                label="Share"
                url={URL_UNDER_TEST}
                targets={[
                    {
                        id: "email",
                        label: "Email",
                        href: (u) => `mailto:?body=${encodeURIComponent(u)}`,
                        newTab: false,
                    },
                ]}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const a = document.querySelector(".share-picker-target") as HTMLAnchorElement;
        expect(a.hasAttribute("target")).toBe(false);
    });

    test("§7.4 each destination's href comes from its own href()", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                title="Hello"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const links = document.querySelectorAll<HTMLAnchorElement>(".share-picker-target");
        expect(links[0].getAttribute("href")).toBe(
            `https://mastodon.test/share?url=${encodeURIComponent(URL_UNDER_TEST)}&text=${encodeURIComponent("Hello")}`,
        );
        expect(links[1].getAttribute("href")).toBe(
            `https://linkedin.test/sharing?url=${encodeURIComponent(URL_UNDER_TEST)}`,
        );
    });

    test("§7.5 the copy item renders only when copyLabel is supplied", async () => {
        const { unmount } = render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(document.querySelector(".share-picker-copy")).toBeNull();
        unmount();

        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const copy = document.querySelector(".share-picker-copy") as HTMLElement;
        expect(copy.tagName).toBe("BUTTON");
        expect(copy.getAttribute("type")).toBe("button");
        expect(copy.textContent?.trim()).toBe("Copy link");
    });

    test("§7.6 the status region is present, polite, and silent on load", () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        const status = document.querySelector(".share-picker-status") as HTMLElement;
        expect(status.tagName).toBe("P");
        expect(status.getAttribute("aria-live")).toBe("polite");
        expect(status.textContent?.trim()).toBe("");
    });
});

describe("SharePicker — copy to clipboard (§7.7–§7.10)", () => {
    test("§7.7 copying writes the URL and fires onCopy", async () => {
        const clip = stubClipboard();
        const onCopy = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
                onCopy={onCopy}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        fireEvent.click(document.querySelector(".share-picker-copy")!);
        await flush();
        expect(clip.writes).toEqual([URL_UNDER_TEST]);
        expect(onCopy).toHaveBeenCalledWith(URL_UNDER_TEST);
        clip.restore();
    });

    test("§7.8 a successful copy announces copiedLabel and closes the list", async () => {
        const clip = stubClipboard();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
                copiedLabel="Link copied"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        fireEvent.click(document.querySelector(".share-picker-copy")!);
        await flush();
        expect(statusText()).toBe("Link copied");
        expect(list().hasAttribute("hidden")).toBe(true);
        clip.restore();
    });

    test("§7.9 a failed copy announces copyFailedLabel and does not throw", async () => {
        const clip = stubClipboard(false);
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
                copiedLabel="Link copied"
                copyFailedLabel="Could not copy"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        fireEvent.click(document.querySelector(".share-picker-copy")!);
        await flush();
        expect(statusText()).toBe("Could not copy");
        expect(list().hasAttribute("hidden")).toBe(true);
        clip.restore();
    });

    test("§7.9 a copy, failed or not, says nothing without its label", async () => {
        for (const works of [true, false]) {
            const clip = stubClipboard(works);
            const view = render(() => (
                <SharePicker
                    label="Share"
                    targets={TARGETS}
                    url={URL_UNDER_TEST}
                    copyLabel="Copy link"
                />
            ));
            fireEvent.click(trigger());
            await flush();
            fireEvent.click(document.querySelector(".share-picker-copy")!);
            await flush();
            expect(statusText()).toBe("");
            expect(list().hasAttribute("hidden")).toBe(true);
            clip.restore();
            view.unmount();
        }
    });

    test("§7.10 an absent clipboard API is treated as a failure, not a crash", async () => {
        // No stub: jsdom has no navigator.clipboard at all.
        expect(canCopy()).toBe(false);
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
                copyFailedLabel="Could not copy"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        fireEvent.click(document.querySelector(".share-picker-copy")!);
        await flush();
        expect(statusText()).toBe("Could not copy");
    });
});

describe("SharePicker — native share sheet (§7.11–§7.14)", () => {
    test("§7.11 canShareNatively reflects navigator.share", () => {
        expect(canShareNatively()).toBe(false);
        const nat = stubNativeShare();
        expect(canShareNatively()).toBe(true);
        nat.restore();
    });

    test("§7.12 strategy=auto uses the sheet when available, and skips the list", async () => {
        const nat = stubNativeShare();
        const onNativeShare = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                title="Hello"
                text="Body"
                onNativeShare={onNativeShare}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(nat.calls).toEqual([{ url: URL_UNDER_TEST, title: "Hello", text: "Body" }]);
        expect(onNativeShare).toHaveBeenCalledWith(URL_UNDER_TEST);
        // The list must NOT also open.
        expect(list().hasAttribute("hidden")).toBe(true);
        nat.restore();
    });

    test("§7.12 strategy=native attempts the sheet", async () => {
        const nat = stubNativeShare();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                strategy="native"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(nat.calls.length).toBe(1);
        expect(list().hasAttribute("hidden")).toBe(true);
        nat.restore();
    });

    test("§7.13 strategy=auto falls back to the list with no native sheet", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(list().hasAttribute("hidden")).toBe(false);
    });

    test("§7.13 strategy=list ignores an available native sheet", async () => {
        const nat = stubNativeShare();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                strategy="list"
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(nat.calls.length).toBe(0);
        expect(list().hasAttribute("hidden")).toBe(false);
        nat.restore();
    });

    test("§7.14 a dismissed share sheet does not fall through to the list", async () => {
        // navigator.share rejects when the user dismisses the sheet. Opening
        // the list then would resurrect UI the user just dismissed.
        const nat = stubNativeShare("reject");
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        expect(nat.calls.length).toBe(1);
        expect(list().hasAttribute("hidden")).toBe(true);
        nat.restore();
    });
});

describe("SharePicker — keyboard and dismissal (§7.15–§7.19)", () => {
    async function openList() {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
            />
        ));
        const button = trigger();
        fireEvent.click(button);
        await flush();
        return { button, list: list() };
    }

    test("§7.15 opening moves focus to the first item", async () => {
        const { list } = await openList();
        expect(document.activeElement).toBe(list.querySelector(".share-picker-target"));
    });

    test("§7.15 ArrowDown on the closed button opens and focuses the first item", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.keyDown(trigger(), { key: "ArrowDown" });
        await flush();
        expect(list().hasAttribute("hidden")).toBe(false);
        expect(document.activeElement?.className).toContain("share-picker-target");
    });

    test("§7.15 ArrowUp on the closed button opens and focuses the last item", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
            />
        ));
        fireEvent.keyDown(trigger(), { key: "ArrowUp" });
        await flush();
        expect(document.activeElement?.className).toContain("share-picker-copy");
    });

    test("§7.16 arrows move focus between items and clamp at the ends", async () => {
        const { list } = await openList();
        const all = Array.from(list.querySelectorAll(".share-picker-target, .share-picker-copy"));
        fireEvent.keyDown(list, { key: "ArrowDown" });
        expect(document.activeElement).toBe(all[1]);
        fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(document.activeElement).toBe(all[0]);
        // Clamps rather than wrapping.
        fireEvent.keyDown(list, { key: "ArrowUp" });
        expect(document.activeElement).toBe(all[0]);
        // ...and at the far end too.
        fireEvent.keyDown(list, { key: "End" });
        fireEvent.keyDown(list, { key: "ArrowDown" });
        expect(document.activeElement).toBe(all[all.length - 1]);
    });

    test("§7.16 Home and End jump to the first and last item", async () => {
        const { list } = await openList();
        const all = Array.from(list.querySelectorAll(".share-picker-target, .share-picker-copy"));
        fireEvent.keyDown(list, { key: "End" });
        expect(document.activeElement).toBe(all[all.length - 1]);
        fireEvent.keyDown(list, { key: "Home" });
        expect(document.activeElement).toBe(all[0]);
    });

    test("§7.17 Escape closes and returns focus to the button", async () => {
        const { button, list } = await openList();
        fireEvent.keyDown(list, { key: "Escape" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(button);
    });

    test("§7.17 Tab closes the list and parks focus on the button", async () => {
        const { button, list } = await openList();
        fireEvent.keyDown(list, { key: "Tab" });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        // Focus goes to the button first (without cancelling the key), so
        // the browser's default Tab proceeds from the picker's position.
        expect(document.activeElement).toBe(button);
    });

    test("§7.18 choosing a destination fires onShare with its id and closes", async () => {
        const onShare = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                onShare={onShare}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        fireEvent.click(document.querySelector('[data-target-id="linkedin"]')!);
        await flush();
        expect(onShare).toHaveBeenCalledWith("linkedin", URL_UNDER_TEST);
        expect(list().hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 clicking outside closes the list", async () => {
        const { list } = await openList();
        fireEvent.click(document.body);
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 focus leaving the root closes the list", async () => {
        const outside = document.createElement("button");
        document.body.appendChild(outside);
        const { list } = await openList();
        fireEvent.focusOut(list.querySelector(".share-picker-target")!, {
            relatedTarget: outside,
        });
        await flush();
        expect(list.hasAttribute("hidden")).toBe(true);
        outside.remove();
    });
});

describe("SharePicker — url resolution and custom glyph (§7.20–§7.22)", () => {
    test("§7.20 an explicit url prop wins", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const href = document.querySelector(".share-picker-target")!.getAttribute("href")!;
        expect(href).toContain(encodeURIComponent(URL_UNDER_TEST));
    });

    test("§7.21 with no url prop it falls back to the current page URL", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
            />
        ));
        fireEvent.click(trigger());
        await flush();
        const href = document.querySelector(".share-picker-target")!.getAttribute("href")!;
        expect(href).toContain(encodeURIComponent(location.href));
    });

    test("§7.22 children replaces the glyph and receives ChildArgs", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            >
                {({ open, url }) => (
                    <span
                        data-testid="custom"
                        data-open={String(open)}
                        data-url={url}
                    >
                        custom glyph
                    </span>
                )}
            </SharePicker>
        ));
        await flush();
        const custom = screen.getByTestId("custom");
        expect(custom.closest("button")?.className).toContain("share-picker-button");
        expect(document.querySelector(".share-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
        expect(custom.getAttribute("data-url")).toBe(URL_UNDER_TEST);
    });

    test("§7.22 the children render prop sees the open state change", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            >
                {({ open }) => (
                    <span
                        data-testid="custom"
                        data-open={String(open)}
                    />
                )}
            </SharePicker>
        ));
        fireEvent.click(trigger());
        await flush();
        expect(screen.getByTestId("custom").getAttribute("data-open")).toBe("true");
    });
});

describe("SharePicker — exported helpers (§4.3)", () => {
    test("§4.3 nextSharePickerId mints distinct, prefixed ids", () => {
        const a = nextSharePickerId();
        const b = nextSharePickerId();
        expect(a).toMatch(/^share-picker-\d+$/);
        expect(b).not.toBe(a);
    });
});

describe("SharePicker — accessibility hardening (§7.23–§7.24)", () => {
    async function openHardened() {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                copyLabel="Copy link"
            />
        ));
        const button = screen.getByRole("button", { name: "Share" });
        fireEvent.click(button);
        await flush();
        return { button, list: list() };
    }

    test("§7.23 Tab from an open item puts focus on the button before closing", async () => {
        const { button, list } = await openHardened();
        expect(document.activeElement?.className).toContain("share-picker-target");
        fireEvent.keyDown(list, { key: "Tab" });
        await flush();
        // Focus sits on the button, so the browser's default Tab proceeds
        // from the picker's own position — not from <body>, which is where
        // focus lands when the list is hidden while its item has focus.
        expect(document.activeElement).toBe(button);
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    test("§7.24 the list carries the picker's accessible name", async () => {
        const { list } = await openHardened();
        expect(list.getAttribute("aria-label")).toBe("Share");
    });
});

describe("SharePicker — tooltip (§7.25–§7.32)", () => {
    function setupTooltip() {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        const button = document.querySelector(".share-picker-button") as HTMLButtonElement;
        const tip = document.querySelector(".share-picker-tooltip") as HTMLElement;
        return { button, tip };
    }

    test("§7.25 renders a role=tooltip element holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip } = setupTooltip();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Share");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(button.nextElementSibling).toBe(tip);
    });

    test("§7.26 pointer over the button shows it; leaving hides it", () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.mouseLeave(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.27 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(tip);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.mouseLeave(tip);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.28 keyboard focus shows it; blur hides it; mouse-induced focus does not show it", () => {
        const { button, tip } = setupTooltip();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        const matches = vi
            .spyOn(button, "matches")
            .mockImplementation((q) => q === ":focus-visible");
        fireEvent.focus(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.blur(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
        matches.mockReturnValue(false);
        fireEvent.focus(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.29 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { button, tip } = setupTooltip();
        button.focus();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(button, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.30 it is never shown while the popup is open", async () => {
        const { button, tip } = setupTooltip();
        fireEvent.mouseEnter(button);
        fireEvent.click(button);
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.31 pointer hover shows it with focus elsewhere; Escape on document.body or another element dismisses it, without moving focus", () => {
        const { button, tip } = setupTooltip();
        const other = document.createElement("input");
        document.body.appendChild(other);
        other.focus();
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(document.body, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        fireEvent.mouseLeave(button);
        fireEvent.mouseEnter(button);
        expect(tip.hasAttribute("hidden")).toBe(false);
        fireEvent.keyDown(other, { key: "Escape" });
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("§7.32 the document keydown listener exists only while the tooltip is visible: added once, removed on hide and on unmount", () => {
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const count = (spy: typeof add) => spy.mock.calls.filter((c) => c[0] === "keydown").length;
        const view = render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
            />
        ));
        const button = document.querySelector(".share-picker-button") as HTMLButtonElement;
        const addBase = count(add);
        const baseRemove = count(remove);
        fireEvent.mouseEnter(button);
        expect(count(add) - addBase).toBe(1);
        fireEvent.keyDown(document.body, { key: "a" });
        expect(count(add) - addBase).toBe(1);
        fireEvent.mouseLeave(button);
        expect(count(remove) - baseRemove).toBe(1);
        fireEvent.mouseEnter(button);
        expect(count(add) - addBase).toBe(2);
        view.unmount();
        expect(count(remove) - baseRemove).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("SharePicker — open state and disabled", () => {
    test("open starts the popup open without calling onOpenChange", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                open
                onOpenChange={onOpenChange}
            />
        ));
        await flush();
        expect(screen.getByRole("button", { name: "Share" }).getAttribute("aria-expanded")).toBe(
            "true",
        );
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("uncontrolled: onOpenChange fires once for each open and close by the user", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                onOpenChange={onOpenChange}
            />
        ));
        const button = screen.getByRole("button", { name: "Share" });
        fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(true);
        fireEvent.click(button);
        await flush();
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
        expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    test("controlled: a click asks for the change and the parent applies it", async () => {
        const onOpenChange = vi.fn();
        const [open, set_open] = createSignal<any>(false);
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                open={open()}
                onOpenChange={onOpenChange}
            />
        ));
        fireEvent.click(screen.getByRole("button", { name: "Share" }));
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(true);
        expect(screen.getByRole("button", { name: "Share" }).getAttribute("aria-expanded")).toBe(
            "false",
        );
        set_open(true);
        flushUpdates();
        await flush();
        expect(screen.getByRole("button", { name: "Share" }).getAttribute("aria-expanded")).toBe(
            "true",
        );
    });

    test("disabled disables the button and it cannot open", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                disabled
                onOpenChange={onOpenChange}
            />
        ));
        const button = screen.getByRole("button", { name: "Share" }) as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        fireEvent.click(button);
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    test("disabled closes a popup that was open", async () => {
        render(() => (
            <SharePicker
                label="Share"
                targets={TARGETS}
                url={URL_UNDER_TEST}
                open
                disabled
            />
        ));
        await flush();
        expect(screen.getByRole("button", { name: "Share" }).getAttribute("aria-expanded")).toBe(
            "false",
        );
    });
});

// Otherwise this path was reached only when a late focusout followed a close, so the coverage count moved between runs.
describe("SharePicker late close", () => {
    test("closing a list that is already closed reports no change", async () => {
        const onOpenChange = vi.fn();
        render(() => (
            <SharePicker
                label="Share"
                targets={[]}
                copyLabel="Copy link"
                strategy="list"
                onOpenChange={onOpenChange}
            />
        ));
        fireEvent.keyDown(document.querySelector(".share-picker-list")!, { key: "Escape" });
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
    });
});
