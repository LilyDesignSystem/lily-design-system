// Expander.razor.js — focus for Expander (tasks.md P85-T7, finding 9). The region exists only while expanded. When it
// goes with focus inside it, focus would fall to the body: it returns to the trigger. With focusOnOpen, a region that
// appears gets focus on its first control. Attaching never moves focus.

const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function attach(root, focusOnOpen) {
    let focusFirst = focusOnOpen;
    let inside = false;
    const trigger = () => root.querySelector(":scope > button");
    const region = () => root.querySelector(":scope > .expander-content");
    let hadRegion = !!region();

    // Where focus last arrived inside the expander. The browser fires no event when it removes a focused element, so this
    // is still true when the region goes with focus in it.
    const onFocusIn = (event) => {
        const current = region();
        inside = !!current && current.contains(event.target);
    };
    root.addEventListener("focusin", onFocusIn);

    const observer = new MutationObserver(() => {
        const current = region();
        if (!current && hadRegion) {
            const lost = !document.activeElement || document.activeElement === document.body;
            if (inside && lost) trigger()?.focus();
            inside = false;
        } else if (current && !hadRegion && focusFirst) {
            current.querySelector(FOCUSABLE)?.focus();
        }
        hadRegion = !!current;
    });
    observer.observe(root, { childList: true });

    return {
        set(value) {
            focusFirst = value;
        },
        dispose() {
            observer.disconnect();
            root.removeEventListener("focusin", onFocusIn);
        },
    };
}
