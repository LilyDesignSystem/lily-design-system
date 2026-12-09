// The FAQ page's question groups (tasks.md P50-T16).

/**
 * Wrap each H2 part in a .faq-group and each H3 question with its answer in a .faq-entry, so the page's search box can
 * hide the questions that do not match, and a part with none left (tasks.md P50-T16).
 */
export function groupQuestions(html: string): string {
    return html
        .split(/(?=<h2[ >])/)
        .map((part) => {
            const [lead, ...questions] = part.split(/(?=<h3[ >])/);
            const entries = questions.map((q) => `<div class="faq-entry">${q}</div>`).join("");
            return part.startsWith("<h2")
                ? `<section class="faq-group">${lead}${entries}</section>`
                : lead + entries;
        })
        .join("");
}
