import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "Přejít na hlavní obsah",
    nav: {
        label: "Hlavní",
        home: "Domů",
        components: "Komponenty",
        tutorials: "Návody",
        examples: "Příklady",
        skills: "Dovednosti",
        help: "Nápověda",
        about: "O projektu",
        github: "GitHub",
    },
    footer: {
        license:
            "Svobodný software s otevřeným zdrojovým kódem — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 nebo GPL-3.0.",
        trademark: "Lily™ a Lily Design System™ jsou ochranné známky.",
        why: "Proč Lily",
    },
    pickerLabels: {
        theme: "Motiv",
        locale: "Jazyk",
        textSize: "Velikost textu",
        share: "Sdílet",
        link: "Místa",
        search: "Hledat",
        searchInput: "Hledané výrazy",
        searchSubmit: "Hledat",
    },
    home: {
        heroTitle: "Navrhujte weby lépe.",
        heroTagline:
            "Lily je bezplatný, na uživatele zaměřený designový systém s otevřeným zdrojovým kódem, se stovkami komponent, desítkami motivů a všemi hlavními frameworky.",
        frameworks: "Podporované frameworky",
        tutorials: {
            heading: "Návody",
            description: "Naučte se Lily krok za krokem v frameworku, který používáte.",
        },
        components: {
            heading: "Komponenty",
            description:
                "Stovky opakovaně použitelných, přístupných komponent, každá s dokumentací a ukázkou.",
        },
        examples: {
            heading: "Příklady",
            description:
                "Sedm kompletních, nastylovaných referenčních aplikací, které můžete naklonovat a upravit.",
        },
        styles: {
            heading: "Styly",
            description: "Zásady, barvy, typografie, ikony, rozvržení a šablony stránek.",
        },
        compare: {
            heading: "Porovnání",
            description: "Jak se Lily vztahuje k jiným designovým systémům, řečeno férově.",
        },
        accessibility: {
            heading: "Přístupnost",
            description: "Co je ověřeno, co ne a jak nahlásit problém.",
        },
    },
} satisfies UiStrings;
