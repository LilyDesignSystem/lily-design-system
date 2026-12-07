// nest-nav/nest-nav.js — the behaviour of the nest macros, which are markup only. Load it once and call `autoInit()`:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/nest-nav/nest-nav.js";
//   autoInit();
//
// nest-nav-controller.js is generated from shared/nest-nav.ts, which says what it does. Each press also fires a
// "lily-change" event on the navigation, with detail.path.

import { nestController } from "./nest-nav-controller.js";

/** Wire one navigation. Returns the controller: update(path) and destroy(). */
export const initNestNav = (root) =>
    nestController(root, {
        onChange: (path) =>
            root.dispatchEvent(
                new root.ownerDocument.defaultView.CustomEvent("lily-change", {
                    bubbles: true,
                    detail: { path },
                }),
            ),
    });

/** Wire every `.nest-nav` on the page. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".nest-nav")].map(initNestNav);
}
