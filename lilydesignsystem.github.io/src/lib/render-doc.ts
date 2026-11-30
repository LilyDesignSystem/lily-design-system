import { marked } from "marked";

/**
 * Render one of the repo's canonical markdown documents (synced into
 * src/lib/content by bin/sync) for a site route. Relative links in
 * those documents are written for the repository root, so anything
 * that does not resolve on the site is rewritten to the canonical
 * GitHub URL — the same rule bin/sync-special-files applies to the
 * per-repo copies. `base` is the document's own directory in the
 * repository (`docs/faq/`), for a document whose links are relative to
 * it rather than to the root.
 */
const REPO = "https://github.com/LilyDesignSystem/lily-design-system/blob/main/";

export function renderDoc(raw: string, base = ""): string {
    // Drop the top-level H1 (the route supplies its own hero heading).
    const body = raw.replace(/^# [^\n]*\n/, "");
    const html = marked.parse(body, { async: false }) as string;
    return html.replace(/href="(?!https?:|mailto:|#|\/)([^"]+)"/g, (_, link: string) => {
        // Resolve against the document's directory, so "../../LICENSE.md" from docs/faq/ is the root's LICENSE.md.
        const path = new URL(link, `https://repo.invalid/${base}`);
        return `href="${REPO}${path.pathname.slice(1)}${path.search}${path.hash}"`;
    });
}
