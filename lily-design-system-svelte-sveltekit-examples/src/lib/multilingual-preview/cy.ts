// An unreviewed draft: have a Welsh speaker check it.
import type { Messages } from "./types.ts";

const cy: Messages = {
    title: "Gwahodd aelod",
    intro: "Rhannwch y neges hon gyda'r person rydych yn ei wahodd, yn yr iaith y mae'n ei darllen.",
    messageLanguage: "Iaith y neges",
    both: "Y ddwy",
    languageName: { en: "Saesneg", cy: "Cymraeg" },
    loading: (language) => `Wrthi'n llwytho'r neges ${language}`,
    copy: (language) => `Copïo'r neges ${language}`,
    copied: "Wedi'i chopïo",
    invitation: (organisation, link) =>
        `Mae ${organisation} wedi eich gwahodd i olygu ei fapiau ffordd. Derbyn y gwahoddiad: ${link}`,
};
export default cy;
