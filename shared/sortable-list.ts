// Sortable list: the behaviour of a server-rendered `sortable-list` (HTML, Nunjucks, Alpine) and of the Web
// Components one, shared by bin/sync-shared-modules. The framework catalogs report a move and the consumer reorders.
//
// The markup: an <ol class="sortable-list"> of <li class="sortable-list-item">, each holding a
// .sortable-list-item-up and a .sortable-list-item-down button. A move button moves its <li> one place by moving the
// neighbour, so the button keeps focus; the ends' buttons are aria-disabled="true" and do nothing. Each move
// dispatches a bubbling `move` event with detail {from, to} (zero-based).

export type SortableMove = { from: number; to: number };

const items = (list: HTMLElement) =>
    Array.from(list.children).filter((child): child is HTMLElement => child.tagName === "LI");

/** Mark the first item's up button and the last item's down button aria-disabled, and clear the rest. */
export function updateEnds(list: HTMLElement): void {
    const all = items(list);
    all.forEach((item, index) => {
        const mark = (name: string, end: boolean) => {
            const button = item.querySelector(`:scope > .sortable-list-item-${name}`);
            if (!button) return;
            if (end) button.setAttribute("aria-disabled", "true");
            else button.removeAttribute("aria-disabled");
        };
        mark("up", index === 0);
        mark("down", index === all.length - 1);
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
        const button = (event.target as Element).closest("button");
        if (!button || button.getAttribute("aria-disabled") === "true") return;
        const up = button.classList.contains("sortable-list-item-up");
        if (!up && !button.classList.contains("sortable-list-item-down")) return;
        const all = items(list);
        // Only a button directly inside one of this list's own items.
        const from = all.indexOf(button.parentElement as HTMLElement);
        if (from < 0) return;
        const item = all[from];
        const to = up ? from - 1 : from + 1;
        const neighbour = all[to];
        if (!neighbour) return;
        // Move the neighbour, not the item, so the pressed button keeps focus.
        if (up) list.insertBefore(neighbour, item.nextSibling);
        else list.insertBefore(neighbour, item);
        updateEnds(list);
        const move = { from, to };
        options.onMove?.(move);
        list.dispatchEvent(new CustomEvent("move", { bubbles: true, detail: move }));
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
