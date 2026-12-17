import summary from "#lib/content/LICENSE.md?raw";
import license0 from "#lib/content/licenses/mit.md?raw";
import license1 from "#lib/content/licenses/apache-2.0.md?raw";
import license2 from "#lib/content/licenses/bsd-3-clause.md?raw";
import license3 from "#lib/content/licenses/gpl-2.0-only.md?raw";
import license4 from "#lib/content/licenses/gpl-3.0-only.md?raw";
import license5 from "#lib/content/licenses/ogl-uk-3.0.md?raw";
import license6 from "#lib/content/licenses/cc-by-sa-4.0.md?raw";
import license7 from "#lib/content/licenses/cecill-b.md?raw";
import { renderDoc } from "#lib/render-doc.js";

export const prerender = true;

// The order of LICENSE.md's own list of full texts. Each id is the license's directory under LICENSES/.
const TEXTS: [id: string, raw: string][] = [
    ["mit", license0],
    ["apache-2.0", license1],
    ["bsd-3-clause", license2],
    ["gpl-2.0-only", license3],
    ["gpl-3.0-only", license4],
    ["ogl-uk-3.0", license5],
    ["cc-by-sa-4.0", license6],
    ["cecill-b", license7],
];

export function load() {
    // The canonical pages are LICENSE.md and LICENSES/{id}/index.md, copied here by bin/sync. The summary's
    // "Full license texts" list is replaced by the texts themselves, so its links point at the sections below.
    const intro = summary.replace(/\n## Full license texts\n[\s\S]*$/, "\n");
    const spdx = /SPDX-License-Identifier: ([^\n]+)/.exec(summary)?.[1] ?? "";
    const licenses = TEXTS.map(([id, raw]) => {
        const title = /^# ([^\n]+)/.exec(raw)?.[1] ?? id;
        const html = renderDoc(raw, `LICENSES/${id}/`);
        // The SPDX identifier and official page stay visible; the long text itself is folded.
        const split = html.indexOf("<p>Full text:</p>");
        return {
            id,
            title,
            about: split === -1 ? "" : html.slice(0, split),
            text: split === -1 ? html : html.slice(split + "<p>Full text:</p>".length),
        };
    });
    return { summary: renderDoc(intro), spdx, licenses };
}
