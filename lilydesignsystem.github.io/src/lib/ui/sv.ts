import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "Hoppa till huvudinnehållet",
    nav: {
        label: "Huvudnavigering",
        home: "Start",
        components: "Komponenter",
        tutorials: "Handledningar",
        examples: "Exempel",
        skills: "Färdigheter",
        help: "Hjälp",
        about: "Om",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis öppen källkod — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 eller GPL-3.0.",
        trademark: "Lily™ och Lily Design System™ är varumärken.",
        why: "Varför Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Språk",
        textSize: "Textstorlek",
        share: "Dela",
        link: "Platser",
        search: "Sök",
        searchInput: "Sökord",
        searchSubmit: "Sök",
    },
    home: {
        heroTitle: "Bygg bättre webbdesign.",
        heroTagline:
            "Lily är ett gratis, användarcentrerat designsystem med öppen källkod, hundratals komponenter, dussintals teman och alla stora ramverk.",
        frameworks: "Ramverk som stöds",
        tutorials: {
            heading: "Handledningar",
            description: "Lär dig Lily steg för steg, i det ramverk du använder.",
        },
        components: {
            heading: "Komponenter",
            description:
                "Hundratals återanvändbara, tillgängliga komponenter, alla dokumenterade och demonstrerade.",
        },
        examples: {
            heading: "Exempel",
            description:
                "Sju kompletta, stilsatta referensapplikationer som du kan klona och anpassa.",
        },
        styles: {
            heading: "Stilar",
            description: "Principer, färger, typografi, ikoner, layouter och sidmallar.",
        },
        compare: {
            heading: "Jämförelser",
            description: "Hur Lily förhåller sig till andra designsystem, rättvist beskrivet.",
        },
        accessibility: {
            heading: "Tillgänglighet",
            description:
                "Vad som är verifierat, vad som inte är det, och hur man rapporterar ett problem.",
        },
    },
} satisfies UiStrings;
