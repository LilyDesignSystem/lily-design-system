// DrillNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The levels are DrillList elements, each
// nested inside the DrillListItem whose DrillButton opens it. The behaviour is the shared controller in ./drill-nav.ts.
//
// Props:
//   className   -- string, optional. CSS class name.
//   label       -- string, required. Accessible name of the navigation.
//   path        -- string[], optional. The open rows' values, top level first. Controlled when given.
//   defaultPath -- string[], optional. The path to start with when uncontrolled.
//   onChange    -- (path: string[]) => void, optional. A button asked for this path.
//   children    -- ReactNode, required. The top-level DrillList.
//   ...restProps -- spread onto the <nav>.

import React, { useEffect, useRef } from "react";

import { drillController, type DrillController } from "./drill-nav";
import { warnMissingName } from "./dev-warning";

export interface DrillNavProps {
    className?: string;
    /** Accessible name of the navigation. */
    label: string;
    /** The values of the open rows, top level first. Controlled when given. */
    path?: string[];
    /** The path to start with when uncontrolled. */
    defaultPath?: string[];
    /** A button asked for this path. */
    onChange?: (path: string[]) => void;
    /** The top-level DrillList. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function DrillNav({
    className = "",
    label,
    path,
    defaultPath,
    onChange,
    children,
    ...restProps
}: DrillNavProps) {
    warnMissingName("DrillNav", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const nav = useRef<HTMLElement>(null);
    const controller = useRef<DrillController>(null);
    const latest = useRef({ onChange, path: path ?? defaultPath ?? [] });
    const controlled = path !== undefined;

    useEffect(() => {
        latest.current.onChange = onChange;
    });
    useEffect(() => {
        const made = drillController(nav.current!, {
            controlled,
            onChange: (next) => {
                if (!controlled) latest.current.path = next;
                latest.current.onChange?.(next);
            },
        });
        made.update(latest.current.path);
        controller.current = made;
        return () => made.destroy();
    }, [controlled]);
    useEffect(() => {
        if (path === undefined) return;
        latest.current.path = path;
        controller.current!.update(path);
    }, [path]);

    return (
        <nav
            ref={nav}
            className={`drill-nav ${className}`}
            aria-label={label}
            {...restProps}
        >
            {children}
        </nav>
    );
}
