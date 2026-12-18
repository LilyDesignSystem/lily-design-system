/**
 * `<lily-record-editor-dialog>` — the surface a record editor opens in: a modal <dialog>, centred or as a side
 * panel.
 *
 * It holds no state of the record. It shows the heading, a close button, the body (usually a <lily-record-editor>)
 * and optional actions, and it never closes itself: Escape and the close button dispatch `requestclose` with a
 * reason, and the caller decides (drop the unsent typing, ask first, or refuse while a write is in flight).
 * Switching `placement` keeps the same DOM, so the draft and the focus survive a change of width.
 *
 * This file implements the class but does NOT register it; `index.ts` does.
 *
 * Attributes: `open` (boolean; also a property: showModal() when set, close and return focus when removed),
 * `heading` (REQUIRED, the visible heading and accessible name), `heading-level` (2 to 6, default 2),
 * `close-label` (REQUIRED, the close button's accessible name), `placement` ("center" or "side", default "center",
 * reflected as data-placement), `busy` (boolean: Escape and the close button do nothing).
 *
 * Properties: `opener` (HTMLElement | null: where focus returns; default the element focused when it opened),
 * `returnFocus` (() => HTMLElement | null | undefined: where focus goes when the opener is gone), `closeIcon`
 * (Node: replaces the bundled icon), `actions` (Node: a footer outside the body), `body` (read-only: the element
 * to put the editor in; children present when the element first connects are moved there).
 *
 * Event: `requestclose` (bubbling CustomEvent, detail { reason: "escape" | "close" }). Remove `open` to close.
 *
 * Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
 * body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
 *
 * Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
 * clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
 * dialog from seeing it.
 */

import { firstField, watchScrollingBody } from "./dialog-body.js";

const SVG_NS = "http://www.w3.org/2000/svg";

let counter = 0;

/** Custom-element class implementing `<lily-record-editor-dialog>`. */
export class RecordEditorDialog extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["open", "heading", "heading-level", "close-label", "placement", "busy"];
    }

    opener: HTMLElement | null | undefined = undefined;
    returnFocus: (() => HTMLElement | null | undefined) | undefined = undefined;

    private readonly uid = `record-editor-dialog-${++counter}`;
    private dialog: HTMLDialogElement | null = null;
    private header: HTMLElement | null = null;
    private closeButton: HTMLButtonElement | null = null;
    private bodyElement: HTMLElement | null = null;
    private actionsElement: HTMLElement | null = null;
    private _closeIcon: Node | null = null;
    private _actions: Node | null = null;
    private previous: HTMLElement | null = null;
    private stopWatching = () => {};

    get open(): boolean {
        return this.hasAttribute("open");
    }

    set open(next: boolean) {
        this.toggleAttribute("open", next);
    }

    get busy(): boolean {
        return this.hasAttribute("busy");
    }

    set busy(next: boolean) {
        this.toggleAttribute("busy", next);
    }

    /** The element to put the body in. */
    get body(): HTMLElement {
        this.build();
        return this.bodyElement!;
    }

    get closeIcon(): Node | null {
        return this._closeIcon;
    }

    set closeIcon(next: Node | null) {
        this._closeIcon = next;
        if (this.closeButton) this.closeButton.replaceChildren(next ?? this.bundledIcon());
    }

    get actions(): Node | null {
        return this._actions;
    }

    set actions(next: Node | null) {
        this._actions = next;
        if (!this.dialog) return;
        this.actionsElement?.remove();
        this.actionsElement = null;
        if (next) {
            this.actionsElement = document.createElement("div");
            this.actionsElement.className = "record-editor-dialog-actions";
            this.actionsElement.append(next);
            this.dialog.append(this.actionsElement);
        }
    }

    connectedCallback(): void {
        this.build();
        this.apply();
    }

    disconnectedCallback(): void {
        if (this.dialog?.open) this.dialog.close();
        this.stopWatching();
    }

    attributeChangedCallback(name: string): void {
        if (!this.dialog) return;
        if (name === "open") this.apply();
        else if (name === "heading" || name === "heading-level") this.buildHeading();
        else if (name === "placement") this.dialog.dataset.placement = this.placement();
        else if (name === "close-label")
            this.setOrRemove(this.closeButton!, "aria-label", this.getAttribute("close-label"));
        else if (name === "busy") {
            this.setOrRemove(this.dialog, "aria-busy", this.busy ? "true" : null);
            this.setOrRemove(this.closeButton!, "aria-disabled", this.busy ? "true" : null);
        }
    }

    private setOrRemove(element: Element, name: string, value: string | null): void {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
    }

    private placement(): string {
        return this.getAttribute("placement") === "side" ? "side" : "center";
    }

    private bundledIcon(): SVGElement {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "record-editor-dialog-close-icon");
        for (const [name, value] of Object.entries({
            viewBox: "0 0 16 16",
            width: "1.05rem",
            height: "1.05rem",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true",
            focusable: "false",
        }))
            svg.setAttribute(name, value);
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", "M4 4l8 8M12 4l-8 8");
        svg.append(path);
        return svg;
    }

    private build(): void {
        if (this.dialog) return;
        const dialog = document.createElement("dialog");
        dialog.className = "record-editor-dialog";
        dialog.setAttribute("aria-labelledby", `${this.uid}-heading`);
        dialog.setAttribute("aria-modal", "true");
        dialog.dataset.placement = this.placement();
        if (this.busy) dialog.setAttribute("aria-busy", "true");
        // Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on its
        // keydown has already kept cancel from firing.
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            this.request("escape");
        });
        // Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the open
        // attribute the source of truth: reopen until the caller says otherwise.
        dialog.addEventListener("close", () => {
            if (this.open && !dialog.open && this.isConnected) dialog.showModal();
        });

        const header = document.createElement("div");
        header.className = "record-editor-dialog-header";
        const close = document.createElement("button");
        close.className = "record-editor-dialog-close";
        close.type = "button";
        this.setOrRemove(close, "aria-label", this.getAttribute("close-label"));
        if (this.busy) close.setAttribute("aria-disabled", "true");
        close.append(this._closeIcon ?? this.bundledIcon());
        close.addEventListener("click", () => this.request("close"));
        header.append(close);

        const body = document.createElement("div");
        body.className = "record-editor-dialog-body";
        body.append(...this.childNodes);

        dialog.append(header, body);
        this.dialog = dialog;
        this.header = header;
        this.closeButton = close;
        this.bodyElement = body;
        this.buildHeading();
        this.replaceChildren(dialog);
        if (this._actions) this.actions = this._actions;
    }

    private buildHeading(): void {
        const level = Number(this.getAttribute("heading-level"));
        const heading = document.createElement(`h${level >= 2 && level <= 6 ? level : 2}`);
        heading.className = "record-editor-dialog-heading";
        heading.id = `${this.uid}-heading`;
        heading.textContent = this.getAttribute("heading");
        this.header!.querySelector(".record-editor-dialog-heading")?.remove();
        this.header!.prepend(heading);
    }

    private request(reason: "escape" | "close"): void {
        if (this.busy) return;
        this.dispatchEvent(new CustomEvent("requestclose", { bubbles: true, detail: { reason } }));
    }

    private apply(): void {
        const dialog = this.dialog;
        if (!dialog || !this.isConnected) return;
        if (this.open && !dialog.open) {
            // In Safari a clicked button does not take focus, so the active element can be <body>: no real opener,
            // and the returnFocus fallback is used instead.
            const active = document.activeElement;
            this.previous =
                this.opener ??
                (active instanceof HTMLElement && active !== document.body ? active : null);
            dialog.showModal();
            // The first field of the body, not the close button: the person opened the editor to type. An element
            // with autofocus wins, as it does natively.
            firstField(dialog)?.focus();
            this.stopWatching = watchScrollingBody(this.bodyElement!, `${this.uid}-heading`);
        } else if (!this.open && dialog.open) {
            dialog.close();
            this.stopWatching();
            const target = this.previous?.isConnected ? this.previous : this.returnFocus?.();
            this.previous = null;
            target?.focus();
        }
    }
}
