// DrillNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The levels are DrillList elements, each
// nested inside the DrillListItem whose DrillButton opens it. The behaviour is the shared controller in ./drill-nav.ts.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name of the navigation.
//   path — string[], default []. The open rows' values, top level first; follows the prop.
//   onChange — (path: string[]) => void, optional. A button changed the path.
//   children — required. The top-level DrillList.
//   ...restProps — spread onto the <nav>.

import type { JSX } from "@solidjs/web";
import { omit, createEffect, createSignal, onSettled, untrack } from "solid-js";
import { withDefaults } from "./defaults";
import { drillController, type DrillController } from "./drill-nav";
import { warnMissingName } from "./dev-warning";

export interface DrillNavProps {
    class?: string;
    /** Accessible name of the navigation. */
    label: string;
    /** The values of the open rows, top level first. */
    path?: string[];
    /** A button changed the path. */
    onChange?: (path: string[]) => void;
    /** The top-level DrillList. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function DrillNav(props: DrillNavProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "path", "onChange", "children");
    warnMissingName("DrillNav", p.label, p["aria-label"], p["aria-labelledby"]);
    const [path, setPath] = createSignal<string[]>(() => p.path ?? []);
    const ref: { current: HTMLElement | null } = { current: null };
    let controller: DrillController | undefined;

    onSettled(() =>
        untrack(() => {
            controller = drillController(ref.current!, {
                onChange: (next) => {
                    setPath(next);
                    p.onChange?.(next);
                },
            });
            controller.update(path());
            return () => controller!.destroy();
        }),
    );
    createEffect(
        () => path(),
        (next) => controller?.update(next),
    );

    return (
        <nav
            ref={(el) => (ref.current = el)}
            class={`drill-nav ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </nav>
    );
}
