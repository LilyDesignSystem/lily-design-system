// A text area that grows and shrinks with its text (tasks.md P87-T16): CSS `field-sizing: content` where the browser has it,
// else the height fitted to the text, again on `refit()` and when the width changes. Shared by Vue, Solid, Angular and Web
// Components; Svelte's and React's TextAreaInput have the same rules. Nothing runs until it is attached, or after `stop()`.

export interface AutoResize {
    /** Fit again, after the text changed by script or by typing. Nothing to do where the browser sizes the field. */
    refit: () => void;
    /** Stop, and give the field its own height back. */
    stop: () => void;
}

function nativeFieldSizing(): boolean {
    return (
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("field-sizing", "content")
    );
}

// Physical height, because scrollHeight is physical. `rows` stays the smallest height.
function fit(node: HTMLTextAreaElement): void {
    node.style.height = "auto";
    const style = getComputedStyle(node);
    const borders =
        style.boxSizing === "border-box"
            ? // A computed border width is always a length, "0px" with no border.
              parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
            : 0;
    node.style.height = `${node.scrollHeight + borders}px`;
}

export function attachAutoResize(node: HTMLTextAreaElement): AutoResize {
    if (nativeFieldSizing()) {
        node.style.setProperty("field-sizing", "content");
        return { refit: () => {}, stop: () => node.style.removeProperty("field-sizing") };
    }
    fit(node);
    // A narrower field wraps more lines: refit when the width changes (not the height, which fit() itself changes).
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
        let width = node.clientWidth;
        observer = new ResizeObserver(() => {
            if (node.clientWidth === width) return;
            width = node.clientWidth;
            fit(node);
        });
        observer.observe(node);
    }
    return {
        refit: () => fit(node),
        stop: () => {
            observer?.disconnect();
            node.style.removeProperty("height");
        },
    };
}
