// RailNav component
//
// A named navigation rail: expanded (icons and labels) or compact (icons only). The state is data-state for theme CSS.
//
// Keyboard: Tab to the fold button, then each link; Enter / Space on the button folds or expands and keeps focus.

import type { JSX } from "@solidjs/web";
import { createSignal, omit, onSettled, Show } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

export interface RailNavProps {
    class?: string;
    /** Accessible name of the navigation. */
    label: string;
    /** Labels shown beside the icons. Leave unset to let the component keep the state. */
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /** Whether to render the fold button. Set false where the rail never folds, such as inside a drawer. */
    collapsible?: boolean;
    /** The fold button's text while compact. */
    expandLabel?: string;
    /** The fold button's text while expanded. */
    collapseLabel?: string;
    /** Icon for the fold button. Decorative. */
    icon?: JSX.Element;
    children?: JSX.Element;
    [key: string]: unknown;
}

/** The fold button and the label it reveals when compact. A component of its own, so its wiring is released with it. */
function RailNavToggle(props: { icon?: JSX.Element; text?: string; onToggle: () => void }) {
    let button: HTMLButtonElement | undefined;
    let tip: HTMLDivElement | undefined;
    onSettled(() => {
        if (!button || !tip) return;
        const wired = revealWhenCompact(button, tip);
        return () => wired.destroy();
    });
    return (
        <>
            <button
                ref={(el) => (button = el)}
                type="button"
                class="rail-nav-toggle"
                onClick={() => props.onToggle()}
            >
                <Show when={props.icon}>
                    <span
                        class="rail-nav-toggle-icon"
                        aria-hidden="true"
                    >
                        {props.icon}
                    </span>
                </Show>
                <span class="rail-nav-toggle-label">{props.text}</span>
            </button>
            <div
                ref={(el) => (tip = el)}
                class="tooltip rail-nav-tooltip"
                popover="manual"
                aria-hidden="true"
            >
                {props.text}
            </div>
        </>
    );
}

export default function RailNav(props: RailNavProps) {
    const p = withDefaults({ class: "" as const, collapsible: true, defaultExpanded: true }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "expanded",
        "defaultExpanded",
        "onExpandedChange",
        "collapsible",
        "expandLabel",
        "collapseLabel",
        "icon",
        "children",
    );
    warnMissingName("RailNav", p.label, p["aria-labelledby"]);
    if (p.collapsible) {
        const why = "The fold button has no name in that state (WCAG 4.1.2).";
        warnMissingProp("RailNav", "expandLabel", p.expandLabel, why);
        warnMissingProp("RailNav", "collapseLabel", p.collapseLabel, why);
    }
    const [own, setOwn] = createSignal(p.defaultExpanded);
    const open = () => p.expanded ?? own();
    const text = () => (open() ? p.collapseLabel : p.expandLabel);

    return (
        <nav
            class={`rail-nav ${p.class}`}
            aria-label={p.label}
            data-state={open() ? "expanded" : "compact"}
            {...restProps}
        >
            <Show when={p.collapsible}>
                <RailNavToggle
                    icon={p.icon}
                    text={text()}
                    onToggle={() => {
                        const next = !open();
                        setOwn(next);
                        p.onExpandedChange?.(next);
                    }}
                />
            </Show>
            {p.children}
        </nav>
    );
}
