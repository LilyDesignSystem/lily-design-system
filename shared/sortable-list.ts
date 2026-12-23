// Sortable list: the behaviour of a server-rendered `sortable-list` (HTML, Nunjucks, Alpine) and of the Web
// Components one, shared by bin/sync-shared-modules. The framework catalogs report a move and the consumer reorders.
//
// The markup: an <ol class="sortable-list"> of <li class="sortable-list-item">, each holding a
// .sortable-list-item-up and a .sortable-list-item-down button, and optionally a .sortable-list-item-first and a
// .sortable-list-item-last button. Up and down move the <li> one place; first and last move it to the top or the
// bottom. The other items are moved, never the pressed one, so its button keeps focus. At an end the buttons that
// cannot move it are aria-disabled="true" and do nothing. Each move dispatches a bubbling `move` event with detail
// {from, to} (zero-based).

export type SortableMove = { from: number; to: number };

const KINDS = ["first", "up", "down", "last"] as const;

const items = (list: HTMLElement) =>
    Array.from(list.children).filter((child): child is HTMLElement => child.tagName === "LI");

/** Mark the first item's up and first buttons and the last item's down and last buttons aria-disabled; clear the rest. */
export function updateEnds(list: HTMLElement): void {
    const all = items(list);
    all.forEach((item, index) => {
        const mark = (name: string, end: boolean) => {
            const button = item.querySelector(`:scope > .sortable-list-item-${name}`);
            if (!button) return;
            if (end) button.setAttribute("aria-disabled", "true");
            else button.removeAttribute("aria-disabled");
        };
        mark("first", index === 0);
        mark("up", index === 0);
        mark("down", index === all.length - 1);
        mark("last", index === all.length - 1);
    });
}

/**
 * Wire one list. `onMove` is called with {from, to} before the `move` event. `destroy()` (or `dispose()`) removes
 * the listener.
 */
export function attach(
    list: HTMLElement,
    options: { onMove?: (move: SortableMove) => void } = {},
): { destroy(): void; dispose(): void } {
    updateEnds(list);
    const onClick = (event: Event) => {
        if (event.defaultPrevented) return;
        const button = (event.target as Element).closest("button");
        if (!button || button.matches(':disabled, [aria-disabled="true"]')) return;
        const kind = KINDS.find((name) => button.classList.contains(`sortable-list-item-${name}`));
        if (!kind) return;
        const all = items(list);
        // Only a button directly inside one of this list's own items.
        const from = all.indexOf(button.parentElement as HTMLElement);
        if (from < 0) return;
        const item = all[from];
        const to = { first: 0, up: from - 1, down: from + 1, last: all.length - 1 }[kind];
        if (to === from || !all[to]) return;
        // Move the items in between, not the item, so the pressed button keeps focus.
        if (to < from) {
            const after = item.nextSibling;
            for (const other of all.slice(to, from)) list.insertBefore(other, after);
        } else {
            for (const other of all.slice(from + 1, to + 1)) list.insertBefore(other, item);
        }
        updateEnds(list);
        const move = { from, to };
        options.onMove?.(move);
        const MoveEvent = list.ownerDocument.defaultView?.CustomEvent ?? CustomEvent;
        list.dispatchEvent(new MoveEvent("move", { bubbles: true, detail: move }));
    };
    list.addEventListener("click", onClick);
    const destroy = () => list.removeEventListener("click", onClick);
    return { destroy, dispose: destroy };
}

/** Wire every `ol.sortable-list` under `root`. */
export function autoInit(root: ParentNode = document): { destroy(): void; dispose(): void }[] {
    return Array.from(root.querySelectorAll<HTMLElement>("ol.sortable-list"), (list) =>
        attach(list),
    );
}
