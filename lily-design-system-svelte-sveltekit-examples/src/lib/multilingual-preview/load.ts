// Load one language's catalogue, once. A preview in another language never reads the session's catalogue or a "current
// locale": it asks for its own language here and waits for it, so it works with a cold cache, before that language has
// ever been loaded (tasks.md P93-T7; the Roadmaps tracker's sharing panel).
import type { Lang, Messages } from "./types.ts";

const importers: Record<Lang, () => Promise<{ default: Messages }>> = {
    en: () => import("./en.ts"),
    cy: () => import("./cy.ts"),
};
const loaded = new Map<Lang, Promise<Messages>>();

export function loadMessages(lang: Lang): Promise<Messages> {
    let messages = loaded.get(lang);
    if (!messages) {
        messages = importers[lang]().then((module) => module.default);
        loaded.set(lang, messages);
    }
    return messages;
}

export const isLang = (value: string | null): value is Lang => value === "en" || value === "cy";
