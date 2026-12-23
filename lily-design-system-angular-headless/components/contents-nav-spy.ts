/**
 * Which section is current: the last whose top has passed the activation line
 * (`tops` are each section's top relative to the scroller; `offset` is the line).
 * At the bottom of the scroll range the last section wins (a short last section
 * never reaches the line); before the first section, the first.
 */
export function activeSectionIndex(tops: number[], offset: number, atBottom: boolean): number {
    if (tops.length === 0) return -1;
    if (atBottom) return tops.length - 1;
    let index = 0;
    for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= offset + 1) index = i;
    }
    return index;
}

/** The in-page `<a href="#id">` links inside `nav`. */
export function contentsLinks(nav: Element): HTMLAnchorElement[] {
    return Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')).filter(
        (a) => a.getAttribute("href")!.length > 1,
    );
}

// A fragment as an id. A malformed escape ("#100%", "#%E0%A4%A") makes decodeURIComponent throw a URIError, which
// would stop the component; such a fragment is used as written instead (the Roadmaps audit, 2026-12-16).
function decodeFragment(fragment: string): string {
    try {
        return decodeURIComponent(fragment);
    } catch {
        return fragment;
    }
}

export function contentsLinkId(link: Element): string {
    return decodeFragment((link.getAttribute("href") ?? "").slice(1));
}

export function contentsTarget(link: Element, doc: Document | ShadowRoot): HTMLElement | null {
    return doc.getElementById(contentsLinkId(link));
}

export interface ScrollspyOptions {
    /** Activation line in pixels below the top of the scroller. */
    offset?: number;
    root?: HTMLElement | null;
    current?: string;
    /** Called once when a different section becomes active. */
    onChange?: (id: string) => void;
    /** A previously active section is no longer available. */
    onClear?: () => void;
}

/** Mark the current section without moving focus or scrolling. Dispose to restore author attributes. */
export function startScrollspy(nav: HTMLElement, options: ScrollspyOptions = {}): () => void {
    const doc = nav.ownerDocument;
    // A prerenderer can provide a window without layout or an iterable DOM.
    if (!doc.defaultView || typeof nav.getBoundingClientRect !== "function") return () => {};
    const view = doc.defaultView;
    const root = nav.getRootNode?.();
    const tree = root && "getElementById" in root ? (root as Document | ShadowRoot) : doc;
    const spyOffset = options.offset ?? 0;
    const spyRoot = options.root;
    const token = options.current ?? "true";
    let last: string | undefined;
    const scroller = spyRoot ?? view;
    let frame: number | undefined;
    let lockTimer: number | undefined;
    let hashPending = !!view.location.hash;
    let marked: HTMLAnchorElement | undefined;

    // Save the author's attributes while scroll tracking owns them. A
    // repointed link or a disabled spy should leave no stale current item.
    const original = new Map<Element, Map<string, string | null>>();
    function set(node: Element, name: string, value: string | null) {
        const before = node.getAttribute(name);
        if (before === value) return;
        let attrs = original.get(node);
        if (!attrs) {
            attrs = new Map();
            original.set(node, attrs);
        }
        if (!attrs.has(name)) attrs.set(name, before);
        if (value === null) node.removeAttribute(name);
        else node.setAttribute(name, value);
    }
    function restore() {
        for (const [node, attrs] of original) {
            for (const [name, value] of attrs) {
                if (value === null) node.removeAttribute(name);
                else node.setAttribute(name, value);
            }
        }
        original.clear();
    }

    let links = contentsLinks(nav);
    const Observer = view.MutationObserver;
    let dirty = true;
    function mark(link?: HTMLAnchorElement) {
        if (!dirty && link === marked) return;
        dirty = false;
        marked = link;
        for (const a of links) {
            set(a, "aria-current", a === link ? token : null);
            set(a, "data-active", a === link ? "" : null);
        }
        for (const li of nav.querySelectorAll("li")) {
            const ancestor = link && li.contains(link) && li.querySelector(":scope > a") !== link;
            set(li, "data-descendant-active", ancestor ? "" : null);
        }
        const id = link ? contentsLinkId(link) : "";
        if (id === last) return;
        last = id;
        if (id) options.onChange?.(id);
        else options.onClear?.();
    }

    function update() {
        if (lockTimer !== undefined) return;
        if (!Observer) readLinks();
        const hash = hashPending ? decodeFragment(view.location.hash.slice(1)) : "";
        const available: HTMLAnchorElement[] = [];
        const tops: number[] = [];
        const base = spyRoot?.getBoundingClientRect().top ?? 0;
        // Sections may be replaced independently of the navigation.
        for (const link of links) {
            const section = contentsTarget(link, tree);
            if (!section) continue;
            if (hash && section.id === hash) return mark(link);
            available.push(link);
            tops.push(section.getBoundingClientRect().top - base);
        }
        const atBottom = spyRoot
            ? spyRoot.scrollTop + spyRoot.clientHeight >= spyRoot.scrollHeight - 1
            : view.innerHeight + view.scrollY >= doc.documentElement.scrollHeight - 1;
        mark(available[activeSectionIndex(tops, spyOffset, atBottom)]);
    }

    function schedule() {
        if (frame !== undefined) return;
        frame = view.requestAnimationFrame(() => {
            frame = undefined;
            update();
        });
    }
    function onScroll() {
        hashPending = false;
        schedule();
    }
    function release() {
        view.clearTimeout(lockTimer);
        lockTimer = undefined;
        update();
    }
    function onClick(event: MouseEvent) {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.altKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.metaKey
        )
            return;
        const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
        if (
            !link ||
            !nav.contains(link) ||
            link.hasAttribute("download") ||
            (link.target && link.target !== "_self") ||
            !contentsTarget(link, tree)
        )
            return;
        hashPending = false;
        mark(link);
        view.clearTimeout(lockTimer);
        lockTimer = view.setTimeout(release, 1000);
    }
    function onHashChange() {
        // A click can deliver hashchange after scrolling has begun. The
        // click already owns the mark until scrollend, then position wins.
        if (lockTimer !== undefined) return;
        hashPending = !!view.location.hash;
        update();
    }

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("scrollend", release);
    view.addEventListener("resize", schedule);
    view.addEventListener("hashchange", onHashChange);
    nav.addEventListener("click", onClick);
    function readLinks() {
        restore();
        links = contentsLinks(nav);
        dirty = true;
    }
    function refreshLinks() {
        readLinks();
        if (
            lockTimer !== undefined &&
            marked &&
            links.includes(marked) &&
            contentsLinkId(marked) === last &&
            contentsTarget(marked, tree)
        ) {
            mark(marked);
        } else {
            release();
        }
    }
    const mutations = Observer ? new Observer(refreshLinks) : null;
    mutations?.observe(nav, { childList: true, subtree: true, attributeFilter: ["href"] });
    update();

    return () => {
        scroller.removeEventListener("scroll", onScroll);
        scroller.removeEventListener("scrollend", release);
        view.removeEventListener("resize", schedule);
        view.removeEventListener("hashchange", onHashChange);
        nav.removeEventListener("click", onClick);
        mutations?.disconnect();
        if (frame !== undefined) view.cancelAnimationFrame(frame);
        view.clearTimeout(lockTimer);
        restore();
    };
}
