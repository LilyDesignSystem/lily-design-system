// @vitest-environment jsdom
import { expect, test } from "vitest";
import { runPattern } from "./pattern-browser.cjs";

test("the browser bridge passes setup, opening and names to the real dialog contract and propagates failures", async () => {
    const browser = {
        execute: (fn: (...args: unknown[]) => unknown, ...args: unknown[]) => fn(...args),
    };
    try {
        await runPattern(browser, "dialog", "dialog", "details", "Details", {
            prepare:
                "document.body.innerHTML = '<dialog aria-modal=\"true\"><button>OK</button></dialog>'",
            setup: `const close = () => { root.close(); root.opener.focus(); };
                root.addEventListener("keydown", e => { if (!e.defaultPrevented && e.key === "Escape") close(); });
                root.addEventListener("cancel", close);`,
            open: 'root.opener = document.activeElement; root.showModal(); root.querySelector("button").focus();',
        });
        expect(document.querySelector("dialog")?.getAttribute("aria-label")).toBe("Details");
        await expect(runPattern(browser, "dialog", "dialog", "details")).rejects.toThrow(
            "needs the open option",
        );
    } finally {
        document.body.replaceChildren();
    }
});
