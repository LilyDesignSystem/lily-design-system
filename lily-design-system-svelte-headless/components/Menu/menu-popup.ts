const option = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

/** A submenu trigger or a cancelled choice leaves the popup open. */
export function choseItem(event: MouseEvent, menu: HTMLElement): boolean {
    if (event.defaultPrevented) return false;
    const item = (event.target as Element).closest(option);
    return (
        !!item &&
        menu.contains(item) &&
        !item.matches(':disabled, [aria-disabled="true"], [aria-controls]') &&
        !item.closest('[hidden], [inert], [aria-hidden="true"]')
    );
}

export function currentFocus(menu: HTMLElement): HTMLElement | null {
    const root = menu.getRootNode() as Document | ShadowRoot;
    return root.activeElement as HTMLElement | null;
}

/** A choice can move focus into another control, such as a dialog. */
export function returnFocus(menu: HTMLElement, trigger?: HTMLElement | null) {
    if (menu.contains(currentFocus(menu))) trigger?.focus();
}

/** Watch outside presses while a fallback popup is open. Its trigger handles its own click. */
export function watchOutside(menu: HTMLElement, dismiss: () => void, trigger?: HTMLElement) {
    const root = menu.getRootNode() as Document | ShadowRoot;
    const doc = menu.ownerDocument;
    const press = (event: Event) => {
        const path = event.composedPath();
        // A closed shadow tree hides its contents from the document listener.
        if (event.currentTarget === doc && "host" in root && path.includes(root.host)) return;
        if (!path.includes(menu) && !(trigger && path.includes(trigger))) dismiss();
    };
    root.addEventListener("pointerdown", press, true);
    if (root !== doc) doc.addEventListener("pointerdown", press, true);
    return () => {
        root.removeEventListener("pointerdown", press, true);
        if (root !== doc) doc.removeEventListener("pointerdown", press, true);
    };
}
