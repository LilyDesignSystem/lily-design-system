// command/command.js — the keys for the command macro, which is markup only. Load it once and call `autoInit()`:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/command/command.js";
//   autoInit();
//
// command-keys.js is generated from shared/command-keys.ts. What an option does is yours: listen for its click.

import { attachCommand } from "./command-keys.js";

const bindings = new WeakMap();

/** Wire one palette. Repeated scans keep a single set of key handlers. */
export function initCommand(root) {
    const previous = bindings.get(root);
    const input = root.querySelector('input[type="search"]');
    const id = input?.getAttribute("aria-controls");
    const list =
        id &&
        ([...root.querySelectorAll('[role="listbox"]')].find((node) => node.id === id) ??
            input.getRootNode().getElementById?.(id));
    if (list && previous?.input === input && previous.list === list) return previous.dispose;
    previous?.dispose();
    if (!list) return null;

    const detach = attachCommand(input, list);
    const dispose = () => {
        if (bindings.get(root)?.dispose !== dispose) return;
        bindings.delete(root);
        detach();
    };
    bindings.set(root, { input, list, dispose });
    return dispose;
}

/** Wire every command palette in a document or shadow root. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".command")].map(initCommand).filter(Boolean);
}
