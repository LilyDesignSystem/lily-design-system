// A text area that grows and shrinks with its text (tasks.md P87-T16): the height is fitted to the text, again on `refit()` and
// when the width changes. Shared by every web catalog; the markup catalogs and Blazor use attachFieldAutoResize, which also
// hears typing and a form reset. Nothing runs until it is attached, or after `stop()`.
//
// Not CSS `field-sizing: content`, which the first version used: Chromium, Firefox and WebKit then ignore `rows`, so an empty
// five-row field was one line tall, and a field with no width of its own shrank to its text.

export interface AutoResize {
    /** Fit again, after the text changed by script or by typing. */
    refit: () => void;
    /** Stop, and give the field its own height back. */
    stop: () => void;
}

// Physical height, because scrollHeight is physical. `rows` stays the smallest height.
function fit(node: HTMLTextAreaElement): void {
    node.style.height = "auto";
    const style = getComputedStyle(node);
    const sum = (...lengths: string[]): number =>
        lengths.reduce((total, length) => total + (parseFloat(length) || 0), 0);
    // scrollHeight holds the padding but not the borders; `height` holds both in a border-box and neither in a content-box.
    const extra =
        style.boxSizing === "border-box"
            ? sum(style.borderTopWidth, style.borderBottomWidth)
            : -sum(style.paddingTop, style.paddingBottom);
    node.style.height = `${node.scrollHeight + extra}px`;
}

export function attachAutoResize(node: HTMLTextAreaElement): AutoResize {
    const height = node.style.height;
    const priority = node.style.getPropertyPriority("height");
    let stopped = false;
    function refit(): void {
        if (!stopped) fit(node);
    }
    refit();
    // A narrower field wraps more lines: refit when the width changes (not the height, which fit() itself changes).
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
        let width = node.clientWidth;
        observer = new ResizeObserver(() => {
            if (node.clientWidth === width) return;
            width = node.clientWidth;
            refit();
        });
        observer.observe(node);
    }
    return {
        refit,
        stop: () => {
            if (stopped) return;
            stopped = true;
            observer?.disconnect();
            if (height) node.style.setProperty("height", height, priority);
            else node.style.removeProperty("height");
        },
    };
}

/**
 * attachAutoResize for a field no framework watches: it refits on typing and after its form is reset. Text set by a script fires
 * no event, so call `refit()` then, or dispatch `input` on the field.
 */
export function attachFieldAutoResize(node: HTMLTextAreaElement): AutoResize {
    const { refit, stop } = attachAutoResize(node);
    const form = node.form;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Measure the final DOM value once, even if several resets (including
    // cancelled ones) happened together before the browser painted.
    const onReset = (): void => {
        clearTimeout(timer);
        timer = setTimeout(refit, 0);
    };
    node.addEventListener("input", refit);
    form?.addEventListener("reset", onReset);
    return {
        refit,
        stop: () => {
            clearTimeout(timer);
            node.removeEventListener("input", refit);
            form?.removeEventListener("reset", onReset);
            stop();
        },
    };
}
