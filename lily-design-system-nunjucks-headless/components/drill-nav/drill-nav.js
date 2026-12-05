// drill-nav/drill-nav.js — the behaviour of the drill macros, which are markup only. Load it once and call `autoInit()`:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/drill-nav/drill-nav.js";
//   autoInit();
//
// drill-nav-controller.js is generated from shared/drill-nav.ts, which says what it does. Each press also fires a
// "lily-change" event on the navigation, with detail.path.

import { drillController } from "./drill-nav-controller.js";

/** Wire one navigation. Returns the controller: update(path) and destroy(). */
export const initDrillNav = (root) =>
    drillController(root, {
        onChange: (path) =>
            root.dispatchEvent(
                new root.ownerDocument.defaultView.CustomEvent("lily-change", {
                    bubbles: true,
                    detail: { path },
                }),
            ),
    });

/** Wire every `.drill-nav` on the page. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".drill-nav")].map(initDrillNav);
}
