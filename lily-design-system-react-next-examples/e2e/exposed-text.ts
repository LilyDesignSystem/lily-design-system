import type { Locator, Page } from "@playwright/test";

// The text Chromium exposes for an element, as a screen reader that reads text runs (Orca) joins it: every StaticText
// node under the element, in order, with nothing added between them (tasks.md P96-T27, P96-T37). Chromium only (the
// DevTools protocol). The accessible name is computed differently and keeps a space that this text loses, so a test of
// the name alone does not catch a word run into visually hidden text.
export async function exposedText(page: Page, target: Locator) {
    const marker = "exposed-text-probe";
    await target.evaluate((el, m) => el.setAttribute("data-probe", m), marker);
    const client = await page.context().newCDPSession(page);
    try {
        const { root } = await client.send("DOM.getDocument", { depth: 0 });
        const { nodeId } = await client.send("DOM.querySelector", {
            nodeId: root.nodeId,
            selector: `[data-probe="${marker}"]`,
        });
        const { nodes } = await client.send("Accessibility.queryAXTree", {
            nodeId,
            role: "StaticText",
        });
        return nodes.map((node) => String(node.name?.value ?? "")).join("");
    } finally {
        await target.evaluate((el) => el.removeAttribute("data-probe"));
        await client.detach();
    }
}

// The exposed text with a no-break space read as a space, as speech does.
export const spoken = (text: string) => text.split(String.fromCharCode(0xa0)).join(" ");
