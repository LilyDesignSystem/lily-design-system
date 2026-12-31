// The theme picker's browser code: a static web asset of the package, imported by ThemePicker.razor.cs. Nothing here is built
// from a string, so it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/theme-picker.test.mjs.

const DARK = "(prefers-color-scheme: dark)";
const watchers = new Map();

/** The page's cookies, or null where they cannot be read. */
export function readCookies() {
    try {
        return document.cookie;
    } catch {
        return null;
    }
}

/** A value kept in localStorage, or null where it cannot be read. */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** Does the device ask for a dark colour scheme? Null where it cannot say. */
export function prefersDark() {
    return typeof matchMedia === "function" ? matchMedia(DARK).matches : null;
}

/** The managed stylesheet link of the picker with this name, made on first use. */
function managedLink(name) {
    const found = [...document.head.querySelectorAll("link[data-lily-theme-picker]")].find(
        (link) => link.getAttribute("data-lily-theme-picker") === name,
    );
    if (found) return found;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.setAttribute("data-lily-theme-picker", name);
    document.head.append(link);
    return link;
}

// The same steps as shared/theme-color.ts: read --lily-brand once the stylesheet has loaded, set the tag if it changed.
function setThemeColor() {
    const color = getComputedStyle(document.documentElement)
        .getPropertyValue("--lily-brand")
        .trim();
    if (!color) return;
    let meta = document.head.querySelector('meta[name="theme-color"]');
    if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.append(meta);
    }
    if (meta.content !== color) meta.content = color;
}

/**
 * Applies a theme: its stylesheet goes on the managed link and its slug on <html data-theme>. The choice (the slug, or "system")
 * is kept in localStorage when storageKey is set, and in the cookie when one is given.
 */
export function applyTheme(
    name,
    href,
    theme,
    choice,
    storageKey,
    cookie,
    themeColor,
    viewTransition,
) {
    const link = managedLink(name);
    const update = () => {
        // Before the href changes, so the load event cannot be missed.
        if (themeColor) link.addEventListener("load", setThemeColor, { once: true });
        link.href = href;
        document.documentElement.setAttribute("data-theme", theme);
    };
    const still =
        typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (viewTransition && !still && typeof document.startViewTransition === "function") {
        document.startViewTransition(() => {
            update();
            return new Promise((resolve) => {
                link.addEventListener("load", resolve, { once: true });
                link.addEventListener("error", resolve, { once: true });
                setTimeout(resolve, 1000);
            });
        });
    } else update();
    if (storageKey) {
        try {
            localStorage.setItem(storageKey, choice);
        } catch {
            // Storage is off or full: the theme still applies.
        }
    }
    if (cookie) {
        try {
            document.cookie = cookie + (location.protocol === "https:" ? "; Secure" : "");
        } catch {
            // Cookies are off: the theme still applies.
        }
    }
}

/** Calls the picker's OnColorSchemeChanged when the device switches between light and dark. One watcher for each id. */
export function watchColorScheme(id, picker) {
    if (typeof matchMedia !== "function" || watchers.has(id)) return;
    const query = matchMedia(DARK);
    const changed = (event) => picker.invokeMethodAsync("OnColorSchemeChanged", event.matches);
    query.addEventListener("change", changed);
    watchers.set(id, () => query.removeEventListener("change", changed));
}

/** Stops the watcher with this id, if there is one. */
export function unwatchColorScheme(id) {
    watchers.get(id)?.();
    watchers.delete(id);
}
