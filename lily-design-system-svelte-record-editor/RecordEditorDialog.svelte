<script lang="ts">
    // RecordEditorDialog — the surface a record editor opens in: a modal <dialog>, centred or as a side panel.
    //
    // It holds no state of the record. It shows the heading, a close button, the body (usually a RecordEditor) and
    // optional actions, and it never closes itself: Escape and the close button call onrequestclose with a reason,
    // and the caller decides (drop the unsent typing, ask first, or refuse while a write is in flight). Switching
    // `placement` keeps the same DOM, so the draft and the focus survive a change of width.
    //
    // Props:
    //   open — boolean, bindable, default false. true calls showModal(); false closes and returns focus.
    //   heading — string, REQUIRED. The dialog's visible heading and accessible name.
    //   headingLevel — 2 | 3 | 4 | 5 | 6, default 2.
    //   closeLabel — string, REQUIRED. Accessible name of the close button.
    //   placement — "center" | "side", default "center". Reflected as data-placement for the consumer's CSS.
    //   busy — boolean, default false. While true, Escape and the close button do nothing (a write is in flight);
    //     aria-busy is set and the close button is aria-disabled, so focus stays where it is.
    //   onrequestclose — (reason: "escape" | "close") => void. The caller sets open to false to close.
    //   opener — HTMLElement | null. Where focus returns on close. Default: the element focused when it opened.
    //   returnFocus — () => HTMLElement | null | undefined. Where focus goes when the opener is gone (the item was
    //     removed): a heading, a list.
    //   closeIcon — Snippet. Replaces the close button's bundled icon.
    //   children — Snippet, REQUIRED. The body.
    //   actions — Snippet. A footer of actions outside the body.
    //   class, ...restProps — onto the <dialog>.
    //
    // Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
    // body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
    //
    // Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
    // clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
    // dialog from seeing it.

    import { tick, type Snippet } from "svelte";
    import type { ClassValue, SvelteHTMLElements } from "svelte/elements";

    let {
        open = $bindable(false),
        heading,
        headingLevel = 2,
        closeLabel,
        placement = "center",
        busy = false,
        onrequestclose = undefined,
        opener = undefined,
        returnFocus = undefined,
        closeIcon = undefined,
        children,
        actions = undefined,
        class: className = "",
        ...restProps
    }: {
        open?: boolean;
        heading: string;
        headingLevel?: 2 | 3 | 4 | 5 | 6;
        closeLabel: string;
        placement?: "center" | "side";
        busy?: boolean;
        onrequestclose?: (reason: "escape" | "close") => void;
        opener?: HTMLElement | null;
        returnFocus?: () => HTMLElement | null | undefined;
        closeIcon?: Snippet;
        children: Snippet;
        actions?: Snippet;
        class?: ClassValue;
    } & Omit<
        SvelteHTMLElements["dialog"],
        | "open"
        | "heading"
        | "headingLevel"
        | "closeLabel"
        | "placement"
        | "busy"
        | "onrequestclose"
        | "opener"
        | "returnFocus"
        | "children"
        | "class"
    > = $props();

    const uid = $props.id();
    let dialog: HTMLDialogElement | undefined = $state();
    let previous: HTMLElement | null = null;

    // The modals open now, oldest first, shared with the headless package's dialogs (its Dialog/modal.ts) through one
    // global: a session warning opened above this editor is on top, and the editor's late first focus leaves it there.
    const openModals = ((globalThis as Record<symbol, unknown>)[Symbol.for("lily.openModals")] ??=
        []) as HTMLDialogElement[];
    function forget(node: HTMLDialogElement) {
        const at = openModals.indexOf(node);
        if (at >= 0) openModals.splice(at, 1);
        sync();
    }
    // The headless package's dialogs, where loaded, make every modal below the top one inert (WebKit lets Shift+Tab
    // reach a lower modal; tasks.md P87-T14). Without them there is nothing below this editor to guard.
    function sync() {
        (globalThis as Record<symbol, (() => void) | undefined>)[
            Symbol.for("lily.openModals.sync")
        ]?.();
    }
    function onTop(node: HTMLDialogElement | undefined): boolean {
        const open = openModals.filter((one) => one.isConnected);
        return !!node && (open.length === 0 || open[open.length - 1] === node);
    }

    // Rendered only while open (the Roadmaps audit, 2026-12-16): a closed editor keeps no dialog, body or fields in
    // the page. Opening shows it as a modal; closing, or the component going away, closes it and returns focus.
    function modal(node: HTMLDialogElement) {
        // In Safari a clicked button does not take focus, so the active element can be <body>: no real opener, and
        // the returnFocus fallback is used instead.
        const active = document.activeElement;
        previous =
            opener ?? (active instanceof HTMLElement && active !== document.body ? active : null);
        node.showModal();
        forget(node);
        openModals.push(node);
        sync();
        void focusInitial();
        return {
            destroy() {
                forget(node);
                if (node.open) node.close();
                restoreFocus();
            },
        };
    }

    // The first field of the body, not the close button: the person opened the editor to type. An element with
    // autofocus wins, as it does natively.
    async function focusInitial() {
        await tick();
        // Another modal opened above it in the meantime (a session warning): focus stays there (tasks.md P87-T14).
        if (!onTop(dialog)) return;
        const body = dialog?.querySelector<HTMLElement>(".record-editor-dialog-body");
        // In a closed <details> only its summary can take focus.
        const shown = (element: HTMLElement) => {
            const closed = element.closest("details:not([open])");
            return !closed || (element.matches("summary") && element.parentElement === closed);
        };
        const first =
            dialog?.querySelector<HTMLElement>("[autofocus]") ??
            [
                ...(body?.querySelectorAll<HTMLElement>(
                    ":is(input:not([type='hidden']), textarea, select, button, summary, [tabindex]):not([disabled], [tabindex='-1'])",
                ) ?? []),
            ].find(shown);
        // A radio group is entered at its checked radio, as Tab enters it (tasks.md P86-T6).
        const checked =
            first instanceof HTMLInputElement &&
            first.type === "radio" &&
            first.name &&
            !first.checked
                ? body?.querySelector<HTMLElement>(
                      `input[type='radio'][name="${CSS.escape(first.name)}"]:checked:not([disabled])`,
                  )
                : null;
        (checked ?? first)?.focus();
    }

    // A body that scrolls is a tab stop while it overflows, a region named by the heading, so the keyboard can scroll
    // it when nothing inside can take focus (WCAG 2.1.1; axe scrollable-region-focusable; tasks.md P86-T6). It is
    // checked when the body or its content changes size; the observer goes with the dialog, rendered only while open.
    function scrollable(node: HTMLElement) {
        const check = () => {
            const overflows =
                node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth;
            if (overflows) {
                node.tabIndex = 0;
                node.setAttribute("role", "region");
                node.setAttribute("aria-labelledby", `${uid}-heading`);
                node.dataset.scrollable = "";
            } else {
                node.removeAttribute("tabindex");
                node.removeAttribute("role");
                node.removeAttribute("aria-labelledby");
                delete node.dataset.scrollable;
            }
        };
        const observer = new ResizeObserver(check);
        observer.observe(node);
        for (const child of node.children) observer.observe(child);
        check();
        return { destroy: () => observer.disconnect() };
    }

    function restoreFocus() {
        const target = previous?.isConnected ? previous : returnFocus?.();
        previous = null;
        target?.focus();
    }

    function request(reason: "escape" | "close") {
        if (busy) return;
        onrequestclose?.(reason);
    }

    // Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on its
    // keydown has already kept cancel from firing.
    function oncancel(event: Event) {
        event.preventDefault();
        request("escape");
    }

    // Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the bound state
    // the source of truth: reopen until the caller says otherwise.
    // A dialog already taken out of the page closes late; that close is not this editor's.
    function onclose(event: Event) {
        const node = event.currentTarget as HTMLDialogElement;
        if (!node.isConnected) return;
        if (open && !node.open) node.showModal();
    }
</script>

<!-- RecordEditorDialog.svelte -->
{#if open}
    <dialog
        bind:this={dialog}
        use:modal
        class={["record-editor-dialog", className]}
        aria-labelledby={`${uid}-heading`}
        aria-modal="true"
        aria-busy={busy ? "true" : undefined}
        data-placement={placement}
        {oncancel}
        {onclose}
        {...restProps}
    >
        <div class="record-editor-dialog-header">
            <svelte:element
                this={`h${headingLevel}`}
                class="record-editor-dialog-heading"
                id={`${uid}-heading`}>{heading}</svelte:element
            >
            <button
                class="record-editor-dialog-close"
                type="button"
                aria-label={closeLabel}
                aria-disabled={busy ? "true" : undefined}
                onclick={() => request("close")}
            >
                {#if closeIcon}
                    {@render closeIcon()}
                {:else}
                    <svg
                        class="record-editor-dialog-close-icon"
                        viewBox="0 0 16 16"
                        width="1.05rem"
                        height="1.05rem"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"><path d="M4 4l8 8M12 4l-8 8" /></svg
                    >
                {/if}
            </button>
        </div>
        <div
            class="record-editor-dialog-body"
            use:scrollable
        >
            {@render children()}
        </div>
        {#if actions}
            <div class="record-editor-dialog-actions">
                {@render actions()}
            </div>
        {/if}
    </dialog>
{/if}
