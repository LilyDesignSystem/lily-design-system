// Keyboard handling for a consumer-authored file tree. aria-expanded is
// the folder state. The consumer supplies the items and hides closed groups.
const TREE = '[role="tree"]';
const ITEM = '[role="treeitem"]';
const UNAVAILABLE = '[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"], [disabled]';

function parentItem(item: HTMLElement): HTMLElement | null {
    const parent = item.parentElement?.closest<HTMLElement>(`${ITEM}, ${TREE}`);
    return parent?.matches(ITEM) ? parent : null;
}

function visibleIn(tree: HTMLElement, item: HTMLElement): boolean {
    const blocked = item.closest(UNAVAILABLE);
    if (blocked && blocked !== tree && tree.contains(blocked)) return false;
    const closed = item.parentElement?.closest('[role="treeitem"][aria-expanded="false"]');
    return !closed || !tree.contains(closed);
}

// Match only the folder name, excluding child groups even inside wrappers.
function itemName(item: HTMLElement): string {
    const label = item.getAttribute("aria-label");
    if (label) return label.trim().toLowerCase();
    function text(node: Node): string {
        if (node.nodeType === 3) return (node as Text).data;
        if (
            node.nodeType !== 1 ||
            (node as Element).matches('[role="group"],[role="tree"],[hidden],[aria-hidden="true"]')
        )
            return "";
        return Array.from(node.childNodes, text).join("");
    }
    return text(item).trim().toLowerCase();
}

/** Maintain one tab stop and a cached list of visible items. TreeList and
 * TreeMenu wrap at the ends and own different keys from a file browser. */
export function trackTreeItems(tree: HTMLElement) {
    let stop: HTMLElement | undefined;
    let visible: HTMLElement[] = [];

    function tabIndex(item: HTMLElement): void {
        const wanted = item === stop ? "0" : "-1";
        if (item.getAttribute("tabindex") !== wanted) item.setAttribute("tabindex", wanted);
    }

    function moveStop(item: HTMLElement): void {
        const previous = stop;
        stop = item;
        if (previous && previous !== item) tabIndex(previous);
        tabIndex(item);
    }

    function refresh(): void {
        const items = Array.from(tree.querySelectorAll<HTMLElement>(ITEM)).filter(
            (item) => item.closest(TREE) === tree,
        );
        visible = items.filter((item) => visibleIn(tree, item));
        const active = (tree.getRootNode() as Document | ShadowRoot).activeElement;
        const focused = items.find((item) => item === active);
        // If the consumer collapses the focused item's folder, return to
        // the nearest visible ancestor, leaving focus outside the tree alone.
        let next = focused;
        while (next && !visible.includes(next)) next = parentItem(next) ?? undefined;
        stop =
            next ??
            visible.find((item) => item.getAttribute("tabindex") === "0") ??
            visible.find((item) => item.getAttribute("aria-selected") === "true") ??
            visible[0];
        for (const item of items) tabIndex(item);
        if (focused && focused !== stop) stop?.focus();
    }

    // Keep the visible order between mutations. Ignore our own two tab
    // index writes per move, but repair a consumer's re-rendered tab stops.
    function changed(records: MutationRecord[]): void {
        if (
            records.some((record) => {
                if (record.attributeName !== "tabindex") return true;
                const item = record.target as HTMLElement;
                return (
                    item.matches(ITEM) &&
                    item.closest(TREE) === tree &&
                    item.getAttribute("tabindex") !== (item === stop ? "0" : "-1")
                );
            })
        )
            refresh();
    }
    const Observer = tree.ownerDocument.defaultView?.MutationObserver;
    const observer = Observer ? new Observer(changed) : undefined;
    function items() {
        if (observer) changed(observer.takeRecords());
        else refresh();
        return visible;
    }
    function focus(item?: HTMLElement): void {
        if (!item) return;
        moveStop(item);
        item.focus();
    }
    function onFocus(event: FocusEvent): void {
        const item = event.target as HTMLElement;
        if (item !== stop && items().includes(item)) moveStop(item);
    }
    refresh();
    observer?.observe(tree, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: [
            "role",
            "aria-expanded",
            "aria-disabled",
            "aria-hidden",
            "hidden",
            "disabled",
            "inert",
            "tabindex",
        ],
    });
    tree.addEventListener("focusin", onFocus);
    return {
        items,
        focus,
        destroy() {
            observer?.disconnect();
            tree.removeEventListener("focusin", onFocus);
        },
    };
}

export function attachFileTree(tree: HTMLElement): () => void {
    const tracking = trackTreeItems(tree);
    const { focus } = tracking;
    let prefix = "";
    let lastTyped = 0;

    function onBlur(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (!next || !("nodeType" in next) || !tree.contains(next as Node)) prefix = "";
    }

    function onKeyDown(event: KeyboardEvent): void {
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.ctrlKey ||
            event.altKey ||
            event.metaKey
        )
            return;
        // A button, editor or nested tree owns its own keys.
        const item = event.target as HTMLElement;
        if (!item.matches(ITEM) || item.closest(TREE) !== tree) return;
        const visible = tracking.items();
        const index = visible.indexOf(item);
        if (index < 0) return;

        let key = event.key;
        if (
            (key === "ArrowLeft" || key === "ArrowRight") &&
            tree.ownerDocument.defaultView?.getComputedStyle(item).direction === "rtl"
        ) {
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        }
        const expanded = item.getAttribute("aria-expanded");
        if (key === "ArrowDown") focus(visible[index + 1]);
        else if (key === "ArrowUp") focus(visible[index - 1]);
        else if (key === "Home") focus(visible[0]);
        else if (key === "End") focus(visible[visible.length - 1]);
        else if (key === "ArrowRight") {
            if (expanded === "false") item.setAttribute("aria-expanded", "true");
            else if (expanded === "true") {
                const next = visible[index + 1];
                if (next && parentItem(next) === item) focus(next);
            }
        } else if (key === "ArrowLeft") {
            if (expanded === "true") item.setAttribute("aria-expanded", "false");
            else focus(parentItem(item) ?? undefined);
        } else if (key === "Enter" || key === " ") {
            event.preventDefault();
            prefix = "";
            item.click();
            return;
        } else if (key === "*") {
            for (const sibling of visible) {
                if (
                    sibling.parentElement === item.parentElement &&
                    sibling.getAttribute("aria-expanded") === "false"
                )
                    sibling.setAttribute("aria-expanded", "true");
            }
        } else if ([...key].length === 1) {
            event.preventDefault();
            const now = Date.now();
            if (now - lastTyped >= 500) prefix = "";
            lastTyped = now;
            const letter = key.toLowerCase();
            const cycle = !prefix || prefix === letter;
            prefix = cycle ? letter : prefix + letter;
            for (let offset = 0; offset < visible.length; offset++) {
                const match = visible[(index + offset + Number(cycle)) % visible.length];
                if (itemName(match).startsWith(prefix)) {
                    focus(match);
                    break;
                }
            }
            return;
        } else return;
        prefix = "";
        event.preventDefault();
    }

    tree.addEventListener("keydown", onKeyDown);
    tree.addEventListener("focusout", onBlur);
    return () => {
        tracking.destroy();
        tree.removeEventListener("keydown", onKeyDown);
        tree.removeEventListener("focusout", onBlur);
    };
}
