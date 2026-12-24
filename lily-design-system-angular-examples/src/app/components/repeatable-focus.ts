// One pending action belongs to the outer fieldset. Nested fieldsets
// have their own counts and add buttons.
const rows = ":scope > .repeatable-fieldset-item";
const fields =
    'input, select, textarea, button, [contenteditable]:not([contenteditable="false"]), [tabindex], a[href], summary';

function active(root: HTMLElement) {
    return (
        (root.getRootNode() as Document | ShadowRoot).activeElement ??
        root.ownerDocument.activeElement
    );
}

export type RowChange = {
    root: HTMLFieldSetElement;
    trigger: HTMLButtonElement;
    previous: Element | null;
    count: number;
    index: number;
    added: boolean;
};

function unavailable(trigger: HTMLButtonElement) {
    return (
        trigger.matches(':disabled, [aria-disabled="true"]') || trigger.closest("[hidden], [inert]")
    );
}

/** Capture the position and focus before a consumer can mutate its array or move focus. */
export function rowChange(
    event: { currentTarget: EventTarget | null; defaultPrevented: boolean },
    count: number,
    removeIndex?: number,
): RowChange | undefined {
    const trigger = event.currentTarget as HTMLButtonElement | null;
    if (!trigger || event.defaultPrevented || unavailable(trigger)) return;
    const root = trigger.closest<HTMLFieldSetElement>("fieldset.repeatable-fieldset");
    if (!root) return;
    const rendered = root.querySelectorAll(rows);
    if (rendered.length !== count) return;
    const added = removeIndex === undefined;
    if (
        !added &&
        (removeIndex < 0 || removeIndex >= count || rendered[removeIndex] !== trigger.parentElement)
    )
        return;
    return {
        root,
        trigger,
        previous: active(root),
        count: count + (added ? 1 : -1),
        index: removeIndex ?? count,
        added,
    };
}

/** A consumer's factory can edit the list or retire the button before returning.
 * Only append to the rows that were current when it was called. */
export function appendRow<T>(
    change: RowChange,
    read: () => readonly T[],
    create: () => T,
): T[] | undefined {
    const next = [...read()];
    const entry = create();
    const current = read();
    if (
        change.trigger.parentElement !== change.root ||
        unavailable(change.trigger) ||
        current.length !== next.length ||
        next.some((item, index) => !Object.is(item, current[index]))
    )
        return;
    next.push(entry);
    return next;
}

function visible(field: HTMLElement): boolean {
    if (
        field.checkVisibility &&
        !field.checkVisibility({ visibilityProperty: true } as CheckVisibilityOptions)
    )
        return false;
    const view = field.ownerDocument.defaultView!;
    for (let parent: HTMLElement | null = field; parent; parent = parent.parentElement) {
        if (
            parent.matches("details:not([open])") &&
            !parent.querySelector(":scope > summary")?.contains(field)
        )
            return false;
        if (!field.checkVisibility && view.getComputedStyle(parent).display === "none")
            return false;
    }
    return !!field.checkVisibility || view.getComputedStyle(field).visibility !== "hidden";
}

/** Only claim focus after the expected rows have rendered. A dialog or a
 * different field focused by the user or app takes precedence. */
export function finishRowChange(change: RowChange): boolean {
    const { root, trigger, previous, count, index, added } = change;
    const rendered = root.querySelectorAll<HTMLFieldSetElement>(rows);
    if (!root.isConnected || rendered.length !== count || root.closest("[hidden], [inert]"))
        return false;
    const current = active(root);
    if (
        current &&
        current !== root.ownerDocument.body &&
        current !== trigger &&
        current !== previous
    )
        return true;
    if (!added) {
        root.querySelector<HTMLButtonElement>(":scope > .repeatable-fieldset-add")?.focus();
        return true;
    }
    const row = rendered[index];
    for (const field of row.querySelectorAll<HTMLElement>(fields)) {
        if (
            field.matches(
                ':disabled, [aria-disabled="true"], input[type="hidden"], .repeatable-fieldset-remove, .repeatable-fieldset-add',
            ) ||
            (field.hasAttribute("tabindex") && field.tabIndex < 0) ||
            field.closest('[hidden], [inert], [aria-hidden="true"]')
        )
            continue;
        if (!visible(field)) continue;
        field.focus();
        // A component can forward focus to a child. Stop once focus has moved.
        if (active(root) !== current || active(root) === field) return true;
    }
    row.focus();
    return true;
}
