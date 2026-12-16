// One language's catalogue for the multilingual-preview example (tasks.md P93-T7). Each language is its own module, loaded
// on demand, as an app with a large catalogue per language would load it.
export type Lang = "en" | "cy";

export type Messages = {
    title: string;
    intro: string;
    messageLanguage: string;
    both: string;
    languageName: Record<Lang, string>;
    loading: (language: string) => string;
    copy: (language: string) => string;
    copied: string;
    invitation: (organisation: string, link: string) => string;
};
