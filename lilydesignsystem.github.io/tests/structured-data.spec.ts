// Schema.org JSON-LD on the home page and the FAQ (user feedback, 2026-12-16): it parses, it names the project and its
// repository, and the FAQPage's questions are the questions the page shows.
import { expect, test } from "@playwright/test";

async function jsonLd(page: import("@playwright/test").Page): Promise<Record<string, any>[]> {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks.map((text) => JSON.parse(text));
}

test("the home page describes the project as free, open-source software", async ({ page }) => {
    await page.goto("/");
    const blocks = await jsonLd(page);
    expect(blocks).toHaveLength(1);
    const graph = blocks[0]["@graph"] as Record<string, any>[];
    const software = graph.find((node) => node["@type"] === "SoftwareSourceCode")!;
    const website = graph.find((node) => node["@type"] === "WebSite")!;
    expect(software.codeRepository).toBe("https://github.com/LilyDesignSystem/lily-design-system");
    expect(software.isAccessibleForFree).toBe(true);
    expect(software.description).toMatch(/\d+ accessible components/);
    expect(software.license).toHaveLength(8);
    expect(software.license).toContain("https://spdx.org/licenses/CECILL-B.html");
    expect(website.potentialAction?.["@type"]).toBe("SearchAction");
    expect(website.potentialAction?.target).toContain("/components/?{search_term_string}");
    expect(graph.map((node) => node["@type"]).sort()).toEqual([
        "Organization",
        "SoftwareSourceCode",
        "WebSite",
    ]);
});

test("the FAQ's structured questions are the questions on the page, each with an answer", async ({
    page,
}) => {
    await page.goto("/faq/");
    const blocks = await jsonLd(page);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]["@type"]).toBe("FAQPage");
    const questions = blocks[0].mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    expect(questions.length).toBeGreaterThanOrEqual(10);
    // The research notes at the end of the FAQ are not reader questions.
    expect(questions.map((q) => q.name).join(" ")).not.toMatch(/onboarding|What users asked/);
    const headings = (await page.locator("h3").allTextContents()).map((text) =>
        text.replace(/\s+/g, " ").trim(),
    );
    for (const question of questions) {
        expect(headings).toContain(question.name);
        expect(question.acceptedAnswer.text.length).toBeGreaterThan(40);
        expect(question.acceptedAnswer.text).not.toMatch(/\]\(|```/);
    }
});
