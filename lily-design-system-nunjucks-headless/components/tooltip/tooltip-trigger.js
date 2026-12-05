// Generated from shared/tooltip-trigger.ts by bin/sync-shared-modules; edit the shared module, never this copy.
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

/** How long the pointer may be between the trigger and the tooltip before it hides. Fixed. */
export const TOOLTIP_LEAVE_MS = 100;

let anchors = 0;

function keyboardFocus(element         )          {
    try {
        return element.matches(":focus-visible");
    } catch {
        return true; // no :focus-visible: any focus shows it
    }
}

/** Show or hide a tooltip element that no framework renders: a popover where it is one, else `hidden`. */
function showElement(tooltip             , visible         )       {
    const popover = tooltip.hasAttribute("popover") && typeof tooltip.showPopover === "function";
    tooltip.toggleAttribute("hidden", !popover && !visible);
    if (tooltip.hasAttribute("aria-hidden")) tooltip.setAttribute("aria-hidden", String(!visible));
    if (!popover) return;
    try {
        if (visible) tooltip.showPopover();
        else tooltip.hidePopover();
    } catch {
        // Already in that state, or not connected.
    }
}

/** Wire a tooltip in plain markup to the element with id `triggerId`. `dispose()` is for Blazor, `destroy()` for the rest. */
export function attach(
    tooltip             ,
    triggerId        ,
)                                       {
    const trigger = tooltip.ownerDocument.getElementById(triggerId);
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
export function autoInit(root             = document)                        {
    return Array.from(root.querySelectorAll             ("[data-lily-tooltip-trigger]"), (node) =>
        attach(node, node.getAttribute("data-lily-tooltip-trigger") ),
    );
}

export function tooltipTrigger(
    trigger             ,
    tooltip             ,
    options                       ,
)                           {
    const doc = trigger.ownerDocument;
    let overTrigger = false;
    let overTooltip = false;
    let focused = false;
    let dismissed = false;
    let visible = false;
    let timer                                           ;

    const anchored = trigger.style.getPropertyValue("anchor-name");
    const anchor = anchored || `--lily-tooltip-${++anchors}`;
    if (!anchored) trigger.style.setProperty("anchor-name", anchor);
    tooltip.style.setProperty("position-anchor", anchor);

    function onkeydown(event               )       {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        // The Escape is spent on the tooltip: a surrounding dialog or drawer stays open.
        event.preventDefault();
        event.stopPropagation();
        dismissed = true;
        render();
    }

    function render()       {
        const wanted =
            (overTrigger || overTooltip || focused) && !dismissed && (options.enabled?.() ?? true);
        if (wanted === visible) return;
        visible = wanted;
        if (visible) doc.addEventListener("keydown", onkeydown, true);
        else doc.removeEventListener("keydown", onkeydown, true);
        options.onChange(visible);
    }

    function settle()       {
        if (!overTrigger && !overTooltip && !focused) dismissed = false;
        render();
    }

    function pointer(over         , onTooltip         ) {
        return (event       )       => {
            if ((event                ).pointerType === "touch") return;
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

    const listeners                                                  = [
        [trigger, "pointerenter", pointer(true, false)],
        [trigger, "pointerleave", pointer(false, false)],
        [tooltip, "pointerenter", pointer(true, true)],
        [tooltip, "pointerleave", pointer(false, true)],
        [
            trigger,
            "focusin",
            (event       ) => {
                focused = keyboardFocus(event.target           );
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
