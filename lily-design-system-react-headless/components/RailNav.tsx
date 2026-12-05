import React from "react";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

export interface RailNavProps {
    className?: string;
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
    icon?: React.ReactNode;
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function RailNav({
    className = "",
    label,
    expanded = undefined,
    defaultExpanded = true,
    onExpandedChange = undefined,
    collapsible = true,
    expandLabel = undefined,
    collapseLabel = undefined,
    icon = undefined,
    children,
    ...restProps
}: RailNavProps) {
    warnMissingName("RailNav", label, restProps["aria-labelledby"]);
    if (collapsible) {
        const why = "The fold button has no name in that state (WCAG 4.1.2).";
        warnMissingProp("RailNav", "expandLabel", expandLabel, why);
        warnMissingProp("RailNav", "collapseLabel", collapseLabel, why);
    }
    const [own, setOwn] = React.useState(defaultExpanded);
    const open = expanded ?? own;
    const button = React.useRef<HTMLButtonElement>(null);
    const tip = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
        if (!button.current || !tip.current) return;
        const wired = revealWhenCompact(button.current, tip.current);
        return () => wired.destroy();
    }, [collapsible]);
    const toggleLabel = open ? collapseLabel : expandLabel;

    return (
        <nav
            className={`rail-nav ${className}`}
            aria-label={label}
            data-state={open ? "expanded" : "compact"}
            {...restProps}
        >
            {collapsible && (
                <>
                    <button
                        ref={button}
                        type="button"
                        className="rail-nav-toggle"
                        onClick={() => {
                            setOwn(!open);
                            onExpandedChange?.(!open);
                        }}
                    >
                        {icon && (
                            <span
                                className="rail-nav-toggle-icon"
                                aria-hidden="true"
                            >
                                {icon}
                            </span>
                        )}
                        <span className="rail-nav-toggle-label">{toggleLabel}</span>
                    </button>
                    <div
                        ref={tip}
                        className="tooltip rail-nav-tooltip"
                        popover="manual"
                        aria-hidden="true"
                    >
                        {toggleLabel}
                    </div>
                </>
            )}
            {children}
        </nav>
    );
}
