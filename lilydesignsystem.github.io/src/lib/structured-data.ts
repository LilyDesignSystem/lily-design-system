// Schema.org structured data (JSON-LD) for the site's pages, so search engines and AI answer engines can read Lily's
// basic facts from the page itself rather than guess them (user feedback, 2026-12-16). Each block describes only what
// the page already shows: a FAQPage carries the questions and answers rendered on /faq/, never extra text.
//
// No person's name or address is published here; the project is described as itself.

const SITE = "https://lilydesignsystem.com/";

/** A `<script type="application/ld+json">` element for {@html}: `<` is escaped, so no value can close the script. */
export function jsonLdScript(data: unknown): string {
    const json = JSON.stringify(data).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">${json}</script>`;
}

/** The project, for the home page: free, open-source software with its repository and licences. */
export function projectData(componentCount: number): Record<string, unknown> {
    const project = {
        "@type": "Organization",
        "@id": `${SITE}#project`,
        name: "Lily Design System",
        url: SITE,
        logo: `${SITE}assets/favicon.svg`,
        sameAs: ["https://github.com/LilyDesignSystem"],
    };
    return {
        "@context": "https://schema.org",
        "@graph": [
            project,
            {
                "@type": "WebSite",
                "@id": `${SITE}#website`,
                name: "Lily Design System",
                url: SITE,
                inLanguage: "en",
                publisher: { "@id": `${SITE}#project` },
                potentialAction: {
                    "@type": "SearchAction",
                    target: `${SITE}components/?{search_term_string}`,
                    "query-input": "required name=search_term_string",
                },
            },
            {
                "@type": "SoftwareSourceCode",
                "@id": `${SITE}#software`,
                name: "Lily Design System",
                description: `A free, open-source headless design system with ${componentCount} accessible components for Svelte, React, Vue, Angular, Solid, Web Components, HTML, Nunjucks, Alpine and Blazor, with optional reference themes. It targets WCAG 2.2 AAA.`,
                url: SITE,
                codeRepository: "https://github.com/LilyDesignSystem/lily-design-system",
                license: [
                    "https://spdx.org/licenses/MIT.html",
                    "https://spdx.org/licenses/Apache-2.0.html",
                    "https://spdx.org/licenses/GPL-2.0-only.html",
                    "https://spdx.org/licenses/GPL-3.0-only.html",
                    "https://spdx.org/licenses/BSD-3-Clause.html",
                    "https://spdx.org/licenses/OGL-UK-3.0.html",
                    "https://spdx.org/licenses/CC-BY-SA-4.0.html",
                    "https://spdx.org/licenses/CECILL-B.html",
                ],
                isAccessibleForFree: true,
                programmingLanguage: [
                    "TypeScript",
                    "JavaScript",
                    "HTML",
                    "CSS",
                    "C#",
                    "Swift",
                    "Kotlin",
                ],
                keywords: [
                    "design system",
                    "headless components",
                    "accessibility",
                    "WCAG",
                    "internationalization",
                ],
                publisher: { "@id": `${SITE}#project` },
            },
        ],
    };
}

/** Markdown to the plain text a reader sees: links to their words, no code fences, emphasis or backticks. */
function plain(markdown: string): string {
    return markdown
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[`*_]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * A FAQPage from the FAQ's markdown: each `###` heading is a question, and the paragraphs under it, up to the first code
 * block or the next heading, its answer (the text the page shows first). A question with no paragraph is left out. The
 * page's research notes ("## Research and editorial assessment" and after) are not questions readers ask, so they stop it.
 */
export function faqData(markdown: string): Record<string, unknown> {
    const entities: Record<string, unknown>[] = [];
    const forReaders = markdown.split(/^## Research\b/m)[0];
    const sections = forReaders.split(/^### /m).slice(1);
    for (const section of sections) {
        const [heading, ...rest] = section.split("\n");
        const body = rest.join("\n").split(/^(?:```|#{1,6} )/m)[0];
        const paragraphs = body
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter((p) => p && !p.startsWith("|") && !p.startsWith("<"));
        const answer = plain(paragraphs.join(" "));
        const question = plain(heading);
        if (question && answer)
            entities.push({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
            });
    }
    return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entities };
}
