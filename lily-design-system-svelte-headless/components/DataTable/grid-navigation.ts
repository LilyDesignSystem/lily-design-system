import type { SvelteHTMLElements } from "svelte/elements";
import { trackGrid } from "../widget-keys";

/** Use Svelte's normal bubbling order so cells and the table can reserve a key
 * before navigation runs. A native table listener runs before delegated events. */
export function gridNavigation(props: () => SvelteHTMLElements["table"]) {
    let grid: ReturnType<typeof trackGrid>;

    function track(table: HTMLTableElement) {
        // Read the prop in the attachment so changing ownership reruns it.
        if (props()["data-consumer-keys"] != null) return;
        grid = trackGrid(table);
        return () => {
            grid?.destroy();
            grid = undefined;
        };
    }

    const navigate: NonNullable<SvelteHTMLElements["table"]["onkeydown"]> = (event) => {
        props().onkeydown?.(event);
        grid?.keydown(event);
    };

    return { track, navigate };
}
