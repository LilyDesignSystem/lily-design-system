// NestNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The levels are NestList elements, each
// nested inside the NestListItem whose NestButton opens it. The behaviour is the shared controller in ./nest-nav.ts.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name of the navigation.
//   path — string[], default []. The open rows' values, top level first; follows the prop.
//   onChange — (path: string[]) => void, optional. A button changed the path.
//   children — required. The top-level NestList.
//   ...restProps — spread onto the <nav>.

import type { JSX } from "@solidjs/web";
import { omit, createEffect, createSignal, onSettled, untrack, createMemo } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { nestController, type NestController } from "./nest-nav";
import { warnMissingName } from "./dev-warning";

export interface NestNavProps {
    class?: string;
    /** Accessible name of the navigation. */
    label: string;
    /** The values of the open rows, top level first. */
    path?: string[];
    /** A button changed the path. */
    onChange?: (path: string[]) => void;
    /** The top-level NestList. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function NestNav(props: NestNavProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "path", "onChange", "children");
    warnMissingName("NestNav", p.label, p["aria-label"], p["aria-labelledby"]);
    // A memo: replacing another prop must not send the person back to the first level.
    const given = createMemo(() => p.path);
    const [path, setPath] = createSignal<string[]>(() => given() ?? []);
    const ref: { current: HTMLElement | null } = { current: null };
    let controller: NestController | undefined;

    onSettled(() =>
        untrack(() => {
            controller = nestController(ref.current!, {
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
        followed(() => path()),
        (next) => controller?.update(next),
    );

    return (
        <nav
            ref={(el) => (ref.current = el)}
            class={`nest-nav ${p.class}`}
            aria-label={p.label}
            {...restProps}
        >
            {p.children}
        </nav>
    );
}
