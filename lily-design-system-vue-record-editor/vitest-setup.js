import { cleanup } from "@testing-library/vue";
import { afterEach } from "vitest";

afterEach(() => {
    cleanup();
});

// jsdom has <dialog> but not always showModal()/close(); a browser checks the real thing.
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
