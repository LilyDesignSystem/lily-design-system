// Generated from shared/tree-list-keys.ts by bin/sync-shared-modules; edit the shared module, never this copy.
import { handledOrComposing, treeItemKey } from "./menu-keys.js";

const treeItemSelector = '[role="treeitem"]';
const treeSelector = '[role="tree"]';
const treeUnavailable = '[hidden],[inert],[disabled],[aria-hidden="true"],[aria-disabled="true"]';

/** A group belongs to its parent item. An independent nested tree does not. */
export function treeParent(item             )                     {
    const parent = item.parentElement?.closest             (`${treeItemSelector}, ${treeSelector}`);
    return parent?.matches(treeItemSelector) ? parent : null;
}

function availableTreeItem(item             )          {
    for (let node                     = item; node; node = node.parentElement) {
        if (node.matches(treeUnavailable)) return false;
        if (node.matches(treeSelector)) break;
        if (node !== item && node.matches('[role="treeitem"][aria-expanded="false"]')) return false;
    }
    return true;
}

/** Include closed descendants only for managing tab stops and selection state. */
export function treeListItems(tree             , all = false)                {
    return Array.from(tree.querySelectorAll             (treeItemSelector)).filter(
        (item) => item.closest(treeSelector) === tree && (all || availableTreeItem(item)),
    );
}

/** A controlled item can own these keys even when rendered without a TreeList. */
export function treeBranchKey(
    event               ,
    item             ,
    expanded                     ,
    change                         ,
)       {
    if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target !== item || !availableTreeItem(item)) return;
    const rtl = item.ownerDocument.defaultView .getComputedStyle(item).direction === "rtl";
    const forward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
    if (expanded !== undefined && expanded !== forward) {
        event.preventDefault();
        change(forward);
        return;
    }
    const target = forward
        ? expanded &&
          Array.from(item.querySelectorAll             (treeItemSelector)).find(
              (child) => treeParent(child) === item && availableTreeItem(child),
          )
        : treeParent(item);
    if (target) {
        event.preventDefault();
        target.focus();
    }
}

export function setTreeExpanded(item             , next         )       {
    item.setAttribute("aria-expanded", String(next));
}

/** Wrap over visible items. Supply a change handler only for trees that delegate branch keys to the root. */
export function treeListKey(
    event               ,
    tree             ,
    change                                             ,
)       {
    if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target               ;
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    if (horizontal && !change) return;
    const active = (tree.getRootNode()                         ).activeElement;
    const items = treeListItems(tree);
    if (!items.length) return;
    const index = items.indexOf(target === tree ? (active               ) : target);
    if (target !== tree && index < 0) return;
    const last = items.length - 1;
    let next        ;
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
            if (target === tree) return;
            if (horizontal && change) {
                if (target !== active) return;
                const value = target.getAttribute("aria-expanded");
                treeBranchKey(
                    event,
                    target,
                    value === null ? undefined : value === "true",
                    (open) => change(target, open),
                );
            } else treeItemKey(event, items);
            return;
    }
    event.preventDefault();
    items[next].focus();
}
