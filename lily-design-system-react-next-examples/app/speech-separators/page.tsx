"use client";

// Speech separators around visually hidden text (tasks.md P96-T27, ported from the SvelteKit reference in P96-T42; the
// Roadmaps trackers, "Preserve speech separators when hiding text" and "Add a screen-reader example for composed
// text"). Orca, reading Chromium's text, joined a link to its hidden new-tab hint ("Riverside Health app(opens in a new
// tab)") and a block caption to the heading after it. A plain space, inside or outside the hidden span, is
// collapsible: layout drops it at the edge of the clipped box, and so does the text the browser gives the screen
// reader. A no-break space (U+00A0) is not collapsible, so it stays. The separators below are no-break spaces; the
// words and punctuation around them are the application's, in each language. English and Welsh, a Welsh page with an
// English-only title (lang="en" inside the heading), and a caption long enough to wrap at 320px. The Welsh is an
// unreviewed draft: have a Welsh speaker check it. e2e/speech-separators.spec.ts checks it, and fails with the
// no-break spaces taken out.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import RadioGroup from "@lily/RadioGroup";
import ScreenReaderSpan from "@lily/ScreenReaderSpan";
import "./speech-separators.css";

type Lang = "en" | "cy";
// A no-break space: the separator layout cannot collapse.
const nbsp = String.fromCharCode(0xa0);

const messages = {
    en: {
        roadmaps: "Roadmaps",
        // The caption's separator: punctuation, then the space. Both are the application's, per language.
        captionSeparator: ":" + nbsp,
        newTab: "(opens in a new tab)",
        app: "Riverside Health app",
        footer: "Also from Riverside Health",
    },
    cy: {
        roadmaps: "Mapiau trywydd",
        captionSeparator: ":" + nbsp,
        newTab: "(yn agor mewn tab newydd)",
        app: "Ap Iechyd Glan yr Afon",
        footer: "Hefyd gan Iechyd Glan yr Afon",
    },
} as const;

// Each roadmap's family is the caption; a title missing in Welsh is shown in English and marked lang="en".
const roadmaps: {
    id: string;
    family: Record<Lang, string>;
    title: Partial<Record<Lang, string>>;
}[] = [
    {
        id: "product-b",
        family: { en: "Medicines & Diagnostics", cy: "Meddyginiaethau a Diagnosteg" },
        title: { en: "Product B roadmap", cy: "Trywydd Cynnyrch B" },
    },
    {
        id: "product-a",
        family: { en: "Digital Services for the Public", cy: "Gwasanaethau Digidol Cyhoeddus" },
        title: { en: "Product A roadmap" },
    },
];

const languages: { value: Lang; label: string }[] = [
    { value: "en", label: "English" },
    { value: "cy", label: "Cymraeg" },
];

export default function SpeechSeparators() {
    const [lang, setLang] = useState<Lang>("en");
    const t = messages[lang];

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Speech separators</h1>
            <p>
                A screen reader reads a link with its hidden new-tab hint, and a heading with its
                caption, as one run of text. Each separator here is a no-break space, which the
                browser keeps; a plain space is dropped. Choose a language, then move through the
                headings and the link.
            </p>
            <RadioGroup label="Language">
                {languages.map((language) => (
                    <label key={language.value}>
                        <input
                            type="radio"
                            name="lang"
                            value={language.value}
                            checked={lang === language.value}
                            onChange={() => setLang(language.value)}
                        />{" "}
                        {language.label}
                    </label>
                ))}
            </RadioGroup>

            <section
                className="speech-separators"
                lang={lang}
                aria-labelledby="speech-separators-roadmaps"
            >
                <h2 id="speech-separators-roadmaps">{t.roadmaps}</h2>
                {roadmaps.map((roadmap) => {
                    const title = roadmap.title[lang];
                    // The caption is a block above the title. Its separator is hidden, inside the caption, and ends in a
                    // no-break space, so "family: title" is one sentence to a screen reader and two lines to the eye.
                    return (
                        <h3
                            key={roadmap.id}
                            id={roadmap.id}
                            tabIndex={-1}
                        >
                            <span className="speech-separators-caption">
                                {roadmap.family[lang]}
                                <ScreenReaderSpan>{t.captionSeparator}</ScreenReaderSpan>
                            </span>
                            {title ? title : <span lang="en">{roadmap.title.en}</span>}
                        </h3>
                    );
                })}

                <p>
                    {t.footer}:{" "}
                    {/* The hint's no-break space is the first thing inside the hidden span: a plain space there, or
                        before the span, is dropped. */}
                    <a
                        href="https://example.org/riverside-health-app"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {t.app}
                        <ScreenReaderSpan>
                            {nbsp}
                            {t.newTab}
                        </ScreenReaderSpan>
                    </a>
                </p>
            </section>
        </main>
    );
}
