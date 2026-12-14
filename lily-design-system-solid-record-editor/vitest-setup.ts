import { cleanup } from "@solidjs/testing-library";
import { afterEach } from "vitest";

// jsdom has <dialog> but not always showModal()/close(); a browser checks the real thing.
if (typeof HTMLDialogElement !== "undefined") {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
        this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
        if (!this.hasAttribute("open")) return;
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
    };
}

afterEach(() => {
    cleanup();
});
