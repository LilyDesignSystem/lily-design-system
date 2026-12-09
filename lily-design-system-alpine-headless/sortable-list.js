// Generated from shared/sortable-list.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Sortable list: the behaviour of a server-rendered `sortable-list` (HTML, Nunjucks, Alpine) and of the Web
// Components one, shared by bin/sync-shared-modules. The framework catalogs report a move and the consumer reorders.
//
// The markup: an <ol class="sortable-list"> of <li class="sortable-list-item">, each holding a
// .sortable-list-item-up and a .sortable-list-item-down button. A move button moves its <li> one place by moving the
// neighbour, so the button keeps focus; the ends' buttons are aria-disabled="true" and do nothing. Each move
// dispatches a bubbling `move` event with detail {from, to} (zero-based).

const items = (list             ) =>
    Array.from(list.children).filter((child)                       => child.tagName === "LI");

/** Mark the first item's up button and the last item's down button aria-disabled, and clear the rest. */
export function updateEnds(list             )       {
    const all = items(list);
    all.forEach((item, index) => {
        const mark = (name        , end         ) => {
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
    list             ,
    options                                            = {},
)                                       {
    updateEnds(list);
    const onClick = (event       ) => {
        const button = (event.target           ).closest("button");
        if (!button || button.getAttribute("aria-disabled") === "true") return;
        const up = button.classList.contains("sortable-list-item-up");
        if (!up && !button.classList.contains("sortable-list-item-down")) return;
        const all = items(list);
        // Only a button directly inside one of this list's own items.
        const from = all.indexOf(button.parentElement               );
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
export function autoInit(root             = document)                                         {
    return Array.from(root.querySelectorAll             ("ol.sortable-list"), (list) =>
        attach(list),
    );
}
