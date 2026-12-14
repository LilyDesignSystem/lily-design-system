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
