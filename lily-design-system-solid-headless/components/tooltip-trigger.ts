// Tooltip trigger: shows a tooltip while its trigger is hovered or has keyboard focus (tasks.md P67-T1).
//
// WCAG 1.4.13: dismissible (Escape hides it without moving the pointer or focus), hoverable (the pointer may move onto
// the tooltip itself) and persistent (nothing hides it on a timer while it is hovered or focused). A touch never shows
// it: a tap acts on the trigger.
//
// The component owns the markup and the visible state; this module only says when it should be visible. It also ties
// the tooltip to its trigger for CSS anchor positioning, which the themes use to place it.
//
// bin/sync-shared-modules copies this into the catalogs. Edit it here.

export type TooltipTriggerOptions = {
    /** The tooltip should now be shown or hidden. */
    onChange: (visible: boolean) => void;
    /** Return false while there is nothing to reveal (a rail that is expanded). Call refresh() when this changes. */
    enabled?: () => boolean;
};

export type TooltipTriggerController = {
    /** Re-read enabled(). */
    refresh(): void;
    destroy(): void;
};

/** How long the pointer may be between the trigger and the tooltip before it hides. Fixed. */
export const TOOLTIP_LEAVE_MS = 100;

let anchors = 0;

function keyboardFocus(element: Element): boolean {
    try {
        return element.matches(":focus-visible");
    } catch {
        return true; // no :focus-visible: any focus shows it
    }
}

/** Show or hide a tooltip element that no framework renders: a popover where it is one, else `hidden`. */
function showElement(tooltip: HTMLElement, visible: boolean, announce = true): void {
    const popover = tooltip.hasAttribute("popover") && typeof tooltip.showPopover === "function";
    tooltip.toggleAttribute("hidden", !popover && !visible);
    if (announce && tooltip.hasAttribute("aria-hidden"))
        tooltip.setAttribute("aria-hidden", String(!visible));
    if (!popover) return;
    try {
        if (visible) tooltip.showPopover();
        else tooltip.hidePopover();
    } catch {
        // Already in that state, or not connected.
    }
}

/**
 * Wire a tooltip in plain markup to its trigger: an id, or the element itself (Blazor's Trigger, tasks.md P85-T10).
 * `dispose()` is for Blazor, `destroy()` for the rest.
 */
export function attach(
    tooltip: HTMLElement,
    triggerId: string | HTMLElement,
): { destroy(): void; dispose(): void } {
    const trigger =
        typeof triggerId === "string" ? tooltip.ownerDocument.getElementById(triggerId) : triggerId;
    if (!trigger) {
        console.warn(`[Lily] tooltip: nothing has the id "${triggerId}", so it never shows.`);
        return { destroy() {}, dispose() {} };
    }
    showElement(tooltip, false);
    const controller = tooltipTrigger(trigger, tooltip, {
        onChange: (visible) => showElement(tooltip, visible),
    });
    return { destroy: controller.destroy, dispose: controller.destroy };
}

/** Wire every `[data-lily-tooltip-trigger]` under `root`; its value is the trigger's id. */
export function autoInit(root: ParentNode = document): { destroy(): void }[] {
    return Array.from(root.querySelectorAll<HTMLElement>("[data-lily-tooltip-trigger]"), (node) =>
        attach(node, node.getAttribute("data-lily-tooltip-trigger")!),
    );
}

/**
 * The label a folded rail reveals (rail-nav, rail-link; tasks.md P67): shows `tooltip` on the trigger's hover and focus
 * only while the surrounding `.rail-nav` has data-state="compact". The tooltip repeats the trigger's own name, so it
 * stays hidden from assistive technology.
 */
export function revealWhenCompact(
    trigger: HTMLElement,
    tooltip: HTMLElement,
): { destroy(): void; dispose(): void } {
    // Looked up when needed: a custom element moves its children after they connect.
    let rail: Element | null = null;
    showElement(tooltip, false, false);
    const controller: TooltipTriggerController = tooltipTrigger(trigger, tooltip, {
        onChange: (visible) => showElement(tooltip, visible, false),
        enabled: () => {
            const now = trigger.closest(".rail-nav");
            if (now !== rail) {
                observer.disconnect();
                rail = now;
                if (rail)
                    observer.observe(rail, { attributes: true, attributeFilter: ["data-state"] });
            }
            return rail?.getAttribute("data-state") === "compact";
        },
    });
    const observer = new MutationObserver(() => controller.refresh());
    const destroy = () => {
        observer.disconnect();
        controller.destroy();
    };
    return { destroy, dispose: destroy };
}

export type RailController = {
    /** Fold (false) or expand (true) the rail. */
    setExpanded(expanded: boolean): void;
    destroy(): void;
};

/**
 * rail-nav in plain markup (HTML, Nunjucks, Alpine): the fold button, and the label each compact link reveals. The button
 * carries its two names in data-expand-label and data-collapse-label.
 */
export function railController(
    nav: HTMLElement,
    options: { onChange?: (expanded: boolean) => void } = {},
): RailController {
    const toggle = nav.querySelector<HTMLElement>(".rail-nav-toggle");
    // A loop, not flatMap: ng-packagr compiles the Angular package against an ES2018 library.
    const revealed: ReturnType<typeof revealWhenCompact>[] = [];
    for (const trigger of Array.from(
        nav.querySelectorAll<HTMLElement>(".rail-nav-toggle, .rail-link"),
    )) {
        const tooltip = trigger.nextElementSibling as HTMLElement | null;
        if (tooltip?.matches(".rail-nav-tooltip, .rail-link-tooltip"))
            revealed.push(revealWhenCompact(trigger, tooltip));
    }

    function setExpanded(expanded: boolean): void {
        nav.setAttribute("data-state", expanded ? "expanded" : "compact");
        const text = toggle?.getAttribute(expanded ? "data-collapse-label" : "data-expand-label");
        if (!toggle || !text) return;
        const label = toggle.querySelector(".rail-nav-toggle-label");
        if (label) label.textContent = text;
        const tooltip = toggle.nextElementSibling;
        if (tooltip?.matches(".rail-nav-tooltip, .rail-link-tooltip")) tooltip.textContent = text;
    }

    function click(): void {
        const expanded = nav.getAttribute("data-state") === "compact";
        setExpanded(expanded);
        options.onChange?.(expanded);
    }

    setExpanded(nav.getAttribute("data-state") !== "compact");
    toggle?.addEventListener("click", click);
    return {
        setExpanded,
        destroy() {
            toggle?.removeEventListener("click", click);
            for (const one of revealed) one.destroy();
        },
    };
}

export function tooltipTrigger(
    trigger: HTMLElement,
    tooltip: HTMLElement,
    options: TooltipTriggerOptions,
): TooltipTriggerController {
    const doc = trigger.ownerDocument;
    let overTrigger = false;
    let overTooltip = false;
    let focused = false;
    let dismissed = false;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const anchored = trigger.style.getPropertyValue("anchor-name");
    const anchor = anchored || `--lily-tooltip-${++anchors}`;
    if (!anchored) trigger.style.setProperty("anchor-name", anchor);
    tooltip.style.setProperty("position-anchor", anchor);

    function onkeydown(event: KeyboardEvent): void {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        // The Escape is spent on the tooltip: a surrounding dialog or drawer stays open.
        event.preventDefault();
        event.stopPropagation();
        dismissed = true;
        render();
    }

    function render(): void {
        const wanted =
            (overTrigger || overTooltip || focused) && !dismissed && (options.enabled?.() ?? true);
        if (wanted === visible) return;
        visible = wanted;
        if (visible) doc.addEventListener("keydown", onkeydown, true);
        else doc.removeEventListener("keydown", onkeydown, true);
        options.onChange(visible);
    }

    function settle(): void {
        if (!overTrigger && !overTooltip && !focused) dismissed = false;
        render();
    }

    function pointer(over: boolean, onTooltip: boolean) {
        return (event: Event): void => {
            if ((event as PointerEvent).pointerType === "touch") return;
            clearTimeout(timer);
            if (over) {
                if (onTooltip) overTooltip = true;
                else overTrigger = true;
                render();
                return;
            }
            // Leaving one of the two: wait, as the pointer may be on its way to the other.
            timer = setTimeout(() => {
                overTrigger = false;
                overTooltip = false;
                settle();
            }, TOOLTIP_LEAVE_MS);
        };
    }

    const listeners: [HTMLElement, string, (event: Event) => void][] = [
        [trigger, "pointerenter", pointer(true, false)],
        [trigger, "pointerleave", pointer(false, false)],
        [tooltip, "pointerenter", pointer(true, true)],
        [tooltip, "pointerleave", pointer(false, true)],
        [
            trigger,
            "focusin",
            (event: Event) => {
                focused = keyboardFocus(event.target as Element);
                render();
            },
        ],
        [
            trigger,
            "focusout",
            () => {
                focused = false;
                settle();
            },
        ],
    ];
    for (const [node, type, listener] of listeners) node.addEventListener(type, listener);

    return {
        refresh: render,
        destroy() {
            clearTimeout(timer);
            for (const [node, type, listener] of listeners)
                node.removeEventListener(type, listener);
            doc.removeEventListener("keydown", onkeydown, true);
            if (!anchored) trigger.style.removeProperty("anchor-name");
            tooltip.style.removeProperty("position-anchor");
        },
    };
}
