// TreeList component
//
// A headless hierarchical list using the ARIA tree role with full keyboard
// navigation. Renders a <ul> with role="tree" and manages focus movement
// between tree items using ArrowDown/ArrowUp with wrapping, plus Home/End
// to jump to first/last items. Commonly used for file browsers, organizational
// charts, nested data displays, or any hierarchical structure.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the tree via aria-label.
//   children — JSX.Element, required. Tree item elements with role="treeitem".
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
//   - Keeps the tree element in a ref for keyboard navigation
//
// References:
//   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/TreeList/
//   - WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { treeItemKey } from "./menu-keys";

export interface TreeListProps {
    class?: string;
    /** Accessible label. */
    label: string;
    /** Tree item elements. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function TreeList(props: TreeListProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    const treeRef: { current: HTMLOListElement | null } = { current: null };

    function handleKeyDown(event: KeyboardEvent) {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (!treeRef.current) return;
        const items = Array.from(
            treeRef.current.querySelectorAll<HTMLElement>("[role='treeitem']"),
        ).filter((el) => !el.parentElement?.closest("[role='treeitem'][aria-expanded='false']"));
        const current = document.activeElement as HTMLElement;
        const index = items.indexOf(current);
        switch (event.key) {
            case "ArrowDown": {
                event.preventDefault();
                const next = index < items.length - 1 ? index + 1 : 0;
                items[next]?.focus();
                break;
            }
            case "ArrowUp": {
                event.preventDefault();
                const prev = index > 0 ? index - 1 : items.length - 1;
                items[prev]?.focus();
                break;
            }
            case "Home": {
                event.preventDefault();
                items[0]?.focus();
                break;
            }
            case "End": {
                event.preventDefault();
                items[items.length - 1]?.focus();
                break;
            }
            default:
                treeItemKey(event, items);
        }
    }

    return (
        <ol
            class={`tree-list ${p.class}`}
            role="tree"
            aria-label={p.label}
            ref={(el) => (treeRef.current = el)}
            onKeyDown={handleKeyDown}
            {...restProps}
        >
            {p.children}
        </ol>
    );
}
