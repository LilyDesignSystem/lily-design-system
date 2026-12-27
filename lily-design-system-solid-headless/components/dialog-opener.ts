// Who opened a dialog (tasks.md P85-T38). Shared by the Vue, Solid, Angular and Web Components catalogs; Svelte
// (Dialog/modal.ts) and React (Dialog.tsx) have the same rule. HTML, Nunjucks and Alpine.js leave it to the browser.

const OPENS =
    'button, [href], input, select, textarea, summary, [contenteditable]:not([contenteditable="false"]), [tabindex]';

/**
 * The element opening a dialog now: the focused one, else what is being clicked. Safari does not focus a button it is
 * clicked on, so there the active element is the body; a dialog opened before the click is over can read the button from
 * `window.event`, with no listener kept (tasks.md P85-T38).
 */
export function openerOf(doc: Document): HTMLElement | null {
    const active = doc.activeElement as HTMLElement | null;
    if (active && active !== doc.body && active !== doc.documentElement) return active;
    const from = doc.defaultView?.event?.target as Partial<Element> | null | undefined;
    return from?.closest?.<HTMLElement>(OPENS) ?? active;
}
