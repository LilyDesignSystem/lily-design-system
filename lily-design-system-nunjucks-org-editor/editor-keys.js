// Generated from shared/editor-keys.ts by bin/sync-shared-modules; edit the shared module, never this copy.
import { isRtl, logicalKey } from "./direction.js";

// A composing keystroke belongs to the input method, including the legacy 229 signal.
function unavailable(event               )          {
    return event.defaultPrevented || event.isComposing || event.keyCode === 229;
}

/** Formatting toggles once per press. Leave locked fields and modified shortcuts to the browser. */
export function isEditorShortcut(event               )          {
    if (
        unavailable(event) ||
        event.repeat ||
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.shiftKey
    )
        return false;
    const textarea = event.target                       ;
    return !textarea.readOnly && !textarea.matches(":disabled");
}

/** The next toolbar tab stop, or -1 when the editor should leave the key alone. */
export function editorToolbarIndex(
    event               ,
    items                              ,
)         {
    if (event.altKey || event.ctrlKey || event.metaKey) return -1;
    const at = items.indexOf(event.target                     );
    if (at < 0 || unavailable(event) || items[at].matches(":disabled")) return -1;
    if (event.key === "Home") return 0;
    if (event.key === "End") return items.length - 1;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return -1;
    const key = logicalKey(event.key, isRtl(items[at].parentElement));
    return key === "ArrowRight" ? Math.min(at + 1, items.length - 1) : Math.max(at - 1, 0);
}
