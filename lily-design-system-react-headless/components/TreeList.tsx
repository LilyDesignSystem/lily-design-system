// TreeList component
//
// A headless hierarchical list using the ARIA tree role with full keyboard
// navigation. Renders a <ul> with role="tree" and manages focus movement
// between tree items using ArrowDown/ArrowUp with wrapping, plus Home/End
// to jump to first/last items. Commonly used for file browsers, organizational
// charts, nested data displays, or any hierarchical structure.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the tree via aria-label.
//   children — ReactNode, required. Tree item elements with role="treeitem".
//   ...restProps — additional HTML attributes spread onto the <ul>.
//
// Syntax:
//   <TreeList label="File browser">...</TreeList>
//
// Examples:
//
//   <TreeList label="File browser">
//     <li role="treeitem" tabindex="0">Documents</li>
//     <li role="treeitem" tabindex="-1">Photos</li>
//     <li role="treeitem" tabindex="-1">Videos</li>
//   </TreeList>
//
// Keyboard:
//   - ArrowDown: move focus to the next tree item (wraps to first)
//   - ArrowUp: move focus to the previous tree item (wraps to last)
//   - Home: move focus to the first tree item
//   - End: move focus to the last tree item
//
// Accessibility:
//   - role="tree" identifies the container as a tree widget for hierarchical data
//   - aria-label={label} provides an accessible name describing the tree
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Queries [role='treeitem'] descendants for keyboard navigation, skipping items inside a collapsed (aria-expanded=false) item
//   - Shares one tab stop across the visible tree items
//
// References:
//   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/TreeList/
//   - WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree

import { resolveLabel } from "./resolve-label";
import React, {
    createContext,
    useContext,
    useRef,
    useLayoutEffect,
    useImperativeHandle,
} from "react";
import { trackTreeItems } from "./file-tree-keys";

import { treeItemKey } from "./menu-keys";

const InsideTree = createContext(false);

export interface TreeListProps {
    ref?: React.Ref<HTMLOListElement>;
    role?: React.AriaRole;
    onKeyDown?: React.KeyboardEventHandler<HTMLOListElement>;
    className?: string;
    /** Accessible label. */
    label: string;
    /** Tree item elements. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function TreeList({
    className = "",
    label,
    children,
    ref,
    role,
    onKeyDown,
    ...restProps
}: TreeListProps) {
    const nested = useContext(InsideTree);
    const listRole = role ?? (nested ? "group" : "tree");
    const treeRef = useRef<HTMLOListElement>(null);
    const tracking = useRef<ReturnType<typeof trackTreeItems> | null>(null);
    useImperativeHandle(ref, () => treeRef.current!, []);
    useLayoutEffect(() => {
        if (listRole !== "tree") return;
        const tracker = trackTreeItems(treeRef.current!);
        tracking.current = tracker;
        return () => {
            tracker.destroy();
            tracking.current = null;
        };
    }, [listRole]);

    function handleKeyDown(event: React.KeyboardEvent<HTMLOListElement>) {
        onKeyDown?.(event);
        const tracker = tracking.current;
        if (
            !tracker ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        const tree = event.currentTarget;
        const target = event.target as HTMLElement;
        if (
            target !== tree &&
            (!target.matches('[role="treeitem"]') || target.closest('[role="tree"]') !== tree)
        )
            return;
        const items = tracker.items();
        if (!items.length) return;
        const current =
            target === tree ? (tree.getRootNode() as Document | ShadowRoot).activeElement : target;
        const index = items.indexOf(current as HTMLElement);
        let next: number;
        switch (event.key) {
            case "ArrowDown":
                next = (index + 1) % items.length;
                break;
            case "ArrowUp":
                next = index <= 0 ? items.length - 1 : index - 1;
                break;
            case "Home":
                next = 0;
                break;
            case "End":
                next = items.length - 1;
                break;
            default:
                if (index >= 0 && target !== tree) treeItemKey(event.nativeEvent, items);
                return;
        }
        event.preventDefault();
        tracker.focus(items[next]);
    }
    return (
        <ol
            className={`tree-list ${className}`}
            role={listRole}
            ref={treeRef}
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
            onKeyDown={handleKeyDown}
        >
            <InsideTree.Provider value={true}>{children}</InsideTree.Provider>
        </ol>
    );
}
