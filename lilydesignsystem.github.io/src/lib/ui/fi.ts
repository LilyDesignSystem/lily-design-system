import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "Siirry pääsisältöön",
    nav: {
        label: "Päänavigaatio",
        home: "Etusivu",
        components: "Komponentit",
        tutorials: "Opetusohjelmat",
        examples: "Esimerkit",
        skills: "Taidot",
        help: "Ohje",
        about: "Tietoa",
        github: "GitHub",
    },
    footer: {
        license:
            "Ilmainen avoimen lähdekoodin ohjelmisto — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 tai GPL-3.0.",
        trademark: "Lily™ ja Lily Design System™ ovat tavaramerkkejä.",
        why: "Miksi Lily",
    },
    pickerLabels: {
        theme: "Teema",
        locale: "Kieli",
        textSize: "Tekstin koko",
        share: "Jaa",
        link: "Paikat",
        search: "Haku",
        searchInput: "Hakusanat",
        searchSubmit: "Hae",
    },
    home: {
        heroTitle: "Suunnittele verkkoa paremmin.",
        heroTagline:
            "Lily on ilmainen, avoimen lähdekoodin käyttäjäkeskeinen suunnittelujärjestelmä, jossa on satoja komponentteja, kymmeniä teemoja ja kaikki tärkeimmät kehykset.",
        frameworks: "Tuetut kehykset",
        tutorials: {
            heading: "Opetusohjelmat",
            description: "Opi Lily askel askeleelta käyttämässäsi kehyksessä.",
        },
        components: {
            heading: "Komponentit",
            description:
                "Satoja uudelleenkäytettäviä, saavutettavia komponentteja, jokainen dokumentoitu ja esitelty.",
        },
        examples: {
            heading: "Esimerkit",
            description:
                "Seitsemän täydellistä, tyylitettyä esimerkkisovellusta, jotka voit kloonata ja muokata.",
        },
        styles: {
            heading: "Tyylit",
            description: "Periaatteet, värit, typografia, kuvakkeet, asettelut ja sivupohjat.",
        },
        compare: {
            heading: "Vertailut",
            description:
                "Miten Lily suhtautuu muihin suunnittelujärjestelmiin, reilusti sanottuna.",
        },
        accessibility: {
            heading: "Saavutettavuus",
            description: "Mitä on todennettu, mitä ei, ja miten ongelmasta ilmoitetaan.",
        },
    },
} satisfies UiStrings;
