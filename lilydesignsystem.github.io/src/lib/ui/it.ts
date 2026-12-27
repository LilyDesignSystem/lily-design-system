import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "Salta al contenuto principale",
    nav: {
        label: "Principale",
        home: "Home",
        components: "Componenti",
        tutorials: "Tutorial",
        examples: "Esempi",
        skills: "Competenze",
        help: "Aiuto",
        about: "Informazioni",
        github: "GitHub",
    },
    footer: {
        license:
            "Software libero e open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 o GPL-3.0.",
        trademark: "Lily™ e Lily Design System™ sono marchi.",
        why: "Perché Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Lingua",
        textSize: "Dimensione del testo",
        share: "Condividi",
        link: "Luoghi",
        search: "Cerca",
        searchInput: "Termini di ricerca",
        searchSubmit: "Cerca",
    },
    home: {
        heroTitle: "Progetta meglio per il web.",
        heroTagline:
            "Lily è un design system gratuito, open source e incentrato sull’utente, con centinaia di componenti, decine di temi e tutti i principali framework.",
        frameworks: "Framework supportati",
        tutorials: {
            heading: "Tutorial",
            description: "Impara Lily passo dopo passo, nel framework che usi.",
        },
        components: {
            heading: "Componenti",
            description:
                "Centinaia di componenti riutilizzabili e accessibili, ciascuno documentato e dimostrato.",
        },
        examples: {
            heading: "Esempi",
            description:
                "Sette applicazioni di riferimento complete e con stile, che puoi clonare e adattare.",
        },
        styles: {
            heading: "Stili",
            description: "Principi, colori, tipografie, icone, layout e modelli di pagina.",
        },
        compare: {
            heading: "Confronti",
            description: "Come Lily si rapporta ad altri sistemi di design, detto con equità.",
        },
        accessibility: {
            heading: "Accessibilità",
            description: "Cosa è verificato, cosa no, e come segnalare un problema.",
        },
    },
} satisfies UiStrings;
