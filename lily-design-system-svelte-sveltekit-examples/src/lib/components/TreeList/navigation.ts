import { trackTreeItems } from "../file-tree-keys";
import { treeItemKey } from "../Menu/menu-keys";

/** A nested group participates in its enclosing tree. A separate tree,
 * an editor or a button inside an item owns its own keys. */
export function treeNavigation(activate: boolean) {
    let tracking: ReturnType<typeof trackTreeItems> | undefined;

    function track(tree: HTMLElement) {
        if (tree.getAttribute("role") !== "tree") return;
        tracking = trackTreeItems(tree);
        return { destroy: tracking.destroy };
    }

    function navigate(event: KeyboardEvent) {
        if (
            !tracking ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        const tree = event.currentTarget as HTMLElement;
        const target = event.target as HTMLElement;
        if (
            target !== tree &&
            (!target.matches('[role="treeitem"]') || target.closest('[role="tree"]') !== tree)
        )
            return;
        const items = tracking.items();
        if (!items.length) return;
        const current =
            target === tree ? (tree.getRootNode() as Document | ShadowRoot).activeElement : target;
        const index = items.indexOf(current as HTMLElement);
        const last = items.length - 1;
        let next: number;
        switch (event.key) {
            case "ArrowDown":
                next = index === last ? 0 : index + 1;
                break;
            case "ArrowUp":
                next = index <= 0 ? last : index - 1;
                break;
            case "Home":
                next = 0;
                break;
            case "End":
                next = last;
                break;
            default:
                if (activate && index >= 0 && target !== tree) treeItemKey(event, items);
                return;
        }
        event.preventDefault();
        tracking.focus(items[next]);
    }

    return { track, navigate };
}
