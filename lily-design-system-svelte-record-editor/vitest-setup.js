import "@testing-library/svelte/vitest";

// jsdom has <dialog> but not always showModal()/close(); the e2e spec checks the real thing in browsers.
if (typeof HTMLDialogElement !== "undefined") {
    HTMLDialogElement.prototype.showModal ??= function () {
        this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close ??= function () {
        if (!this.hasAttribute("open")) return;
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
    };
}

// jsdom has no ResizeObserver: a stub whose callbacks a test can run (globalThis.resizeObservers), after it sets the
// sizes jsdom leaves at 0.
if (typeof ResizeObserver === "undefined") {
    globalThis.resizeObservers = new Set();
    globalThis.ResizeObserver = class {
        constructor(callback) {
            this.callback = callback;
        }
        observe() {
            globalThis.resizeObservers.add(this);
        }
        unobserve() {}
        disconnect() {
            globalThis.resizeObservers.delete(this);
        }
    };
}
