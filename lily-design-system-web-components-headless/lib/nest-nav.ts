// Nest navigation: one level of a hierarchy shown at a time, with a way back (nest-nav, nest-list, nest-list-item,
// nest-button, nest-back-button).
//
// The components render plain markup: a `.nest-list` of `.nest-list-item`s, and a deeper list nested inside the item
// whose `.nest-button` opens it. This controller does the rest on that DOM, so every catalog behaves alike: which rows
// are hidden, aria-expanded and aria-controls, data-current / data-open / data-depth / data-direction, and focus after a
// press. Until it runs (or without script) every level is shown, so no link is out of reach.
//
// The path is the open rows, top level first, each named by its item's data-value (or a generated name). A path naming a
// row that is not there opens the levels that are, and is kept: the row may arrive later.
//
// bin/sync-shared-modules strips the types for Nunjucks, Blazor (NestNav.razor.js) and Alpine and inlines the result in
// the HTML snippet. Edit it here.

export type NestDirection = "forward" | "back";

export type NestOptions = {
    /** A button was pressed: the path it asks for. */
    onChange?: (path: string[]) => void;
    /** When true, a press only calls onChange; the level changes when update() is given the path. */
    controlled?: boolean;
};

export type NestController = {
    /** Show this path. No focus moves unless it answers a press in controlled mode. */
    update(path: string[]): void;
    destroy(): void;
};

const LIST = ".nest-list";
const ITEM = ".nest-list-item";
const BUTTON = ".nest-button";
const BACK = ".nest-back-button";
const FOCUSABLE = "a[href],button,input,select,textarea,summary,[tabindex]";
const unavailable = (el: HTMLElement) =>
    el.matches(':disabled,input[type="hidden"]') ||
    el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]');
const HIDDEN_BY_US = "data-nest-hidden";

let names = 0;
const generated = new WeakMap<Element, string>();

function nameOf(item: Element): string {
    const value = item.getAttribute("data-value");
    if (value) return value;
    let name = generated.get(item);
    if (!name) {
        name = `nest-${++names}`;
        generated.set(item, name);
    }
    return name;
}

// By closest(), not by child position: a catalog may wrap a part in a host element of its own.
const owned = (container: Element, part: string, owner: string): HTMLElement[] =>
    Array.from(container.querySelectorAll<HTMLElement>(part)).filter(
        (el) => el.parentElement!.closest(owner) === container,
    );
const itemsOf = (list: Element) => owned(list, ITEM, LIST);
const listOf = (item: Element): HTMLElement | undefined => owned(item, LIST, ITEM)[0];
const buttonOf = (item: Element): HTMLElement | undefined => owned(item, BUTTON, ITEM)[0];

const same = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** The names of the rows from the top level down to `item`. */
function pathTo(root: Element, item: Element): string[] {
    const path: string[] = [];
    for (
        let el: Element | null = item;
        el && root.contains(el);
        el = el.parentElement!.closest(ITEM)
    ) {
        path.unshift(nameOf(el));
    }
    return path;
}

/** Hides or shows, leaving alone anything the consumer hid. */
function hide(el: HTMLElement, hidden: boolean): void {
    if (hidden) {
        if (el.hidden) return;
        el.hidden = true;
        el.setAttribute(HIDDEN_BY_US, "");
    } else if (el.hasAttribute(HIDDEN_BY_US)) {
        el.hidden = false;
        el.removeAttribute(HIDDEN_BY_US);
    }
}

/** Blazor attaches through this name: `owner` hears each press as OnPathChange, and answers with update(). */
export function attach(
    root: HTMLElement,
    owner: { invokeMethodAsync(method: string, path: string[]): unknown },
): { update(path: string[]): void; dispose(): void } {
    const controller = nestController(root, {
        onChange: (path) => void owner.invokeMethodAsync("OnPathChange", path),
    });
    return { update: controller.update, dispose: controller.destroy };
}

export function nestController(root: HTMLElement, options: NestOptions = {}): NestController {
    let path: string[] = [];
    const linked = new WeakMap<HTMLElement, string>();
    let asked: { path: string[]; direction: NestDirection; opener: string | null } | null = null;

    /** Show the longest available path. Only a complete match can receive requested focus. */
    function apply(): HTMLElement | undefined {
        const top = root.querySelector<HTMLElement>(LIST);
        if (!top) {
            root.removeAttribute("data-depth");
            return undefined;
        }
        const open: HTMLElement[] = [];
        let current = top;
        for (const name of path) {
            const item = itemsOf(current).find((el) => nameOf(el) === name);
            const list = item && listOf(item);
            if (!item || !list) break;
            open.push(item);
            current = list;
        }
        root.setAttribute("data-depth", String(open.length));
        const lists = Array.from(root.querySelectorAll<HTMLElement>(LIST));
        for (const list of lists) {
            const item = list.parentElement!.closest<HTMLElement>(ITEM);
            hide(list, item !== null && root.contains(item) && !open.includes(item));
            list.toggleAttribute("data-current", list === current);
            const rows = itemsOf(list);
            const onTheWay = open.find((el) => rows.includes(el));
            for (const row of rows) {
                hide(row, onTheWay !== undefined && row !== onTheWay);
                row.toggleAttribute("data-open", row === onTheWay);
                const sub = listOf(row);
                const button = buttonOf(row);
                if (button) {
                    hide(button, row === onTheWay);
                    button.setAttribute("aria-expanded", String(row === onTheWay));
                    if (sub) {
                        sub.id ||= `nest-list-${++names}`;
                        button.setAttribute("aria-controls", sub.id);
                        linked.set(button, sub.id);
                    } else {
                        // The level can disappear while its row remains. Only
                        // release a reference that this controller supplied.
                        if (button.getAttribute("aria-controls") === linked.get(button))
                            button.removeAttribute("aria-controls");
                        linked.delete(button);
                    }
                }
                for (const back of owned(row, BACK, ITEM)) hide(back, list === top);
            }
        }
        return open.length === path.length ? current : undefined;
    }

    /** Shows a path that a press asked for, and moves focus with it. */
    function go(next: string[], direction: NestDirection, opener: string | null): void {
        path = next;
        root.setAttribute("data-direction", direction);
        const current = apply();
        if (!current) return;
        // A controlled render can replace the opener before it acknowledges Back.
        // Look up the row again, then fall back to another usable control in this level.
        if (opener !== null) {
            const row = itemsOf(current).find((item) => nameOf(item) === opener);
            const button = row && buttonOf(row);
            if (button && !unavailable(button)) {
                button.focus();
                return;
            }
        }
        const usable = Array.from(current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (el) => !unavailable(el),
        );
        (usable.find((el) => el.matches(BACK)) ?? usable[0])?.focus();
    }

    function press(next: string[], direction: NestDirection, opener: string | null): void {
        if (options.controlled) asked = { path: next, direction, opener };
        else go(next, direction, opener);
        options.onChange?.([...next]);
    }

    function click(event: Event): void {
        if (event.defaultPrevented) return;
        const button = (event.target as Element).closest<HTMLElement>(`${BUTTON},${BACK}`);
        const item = button?.closest<HTMLElement>(ITEM);
        if (!button || !item || !root.contains(item)) return;
        if (unavailable(button)) return;
        if (button.matches(BUTTON)) {
            if (listOf(item)) press(pathTo(root, item), "forward", null);
            return;
        }
        // The back button sits in a row of the level it leaves; the level's owner is the item around that list.
        const owner = item.closest(LIST)?.parentElement?.closest<HTMLElement>(ITEM);
        if (owner && root.contains(owner)) {
            press(pathTo(root, owner).slice(0, -1), "back", nameOf(owner));
        }
    }

    root.addEventListener("click", click);
    // Frameworks may reuse the same row or list for a different path.
    // A generated list id settles after one pass. Changes to hidden,
    // aria-expanded and aria-controls never trigger another pass.
    const observer = new MutationObserver(() => apply());
    observer.observe(root, {
        childList: true,
        subtree: true,
        attributeFilter: ["id", "data-value"],
    });
    apply();

    return {
        update(next) {
            if (asked && same(asked.path, next)) {
                const { direction, opener } = asked;
                asked = null;
                go([...next], direction, opener);
                return;
            }
            asked = null;
            if (!same(path, next)) {
                path = [...next];
                root.removeAttribute("data-direction");
            }
            apply();
        },
        destroy() {
            root.removeEventListener("click", click);
            observer.disconnect();
        },
    };
}
