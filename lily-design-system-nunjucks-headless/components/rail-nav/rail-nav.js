// rail-nav/rail-nav.js — the behaviour of the railNav and railLink macros, which are markup only. Load it once:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/rail-nav/rail-nav.js";
//   autoInit();
//
// The controller is shared/tooltip-trigger.ts. Each press of the fold button fires "lily-change" on the navigation, with
// detail.expanded. To set the state from the application, call setExpanded() on the returned controller.

import { railController } from "../tooltip/tooltip-trigger.js";

/** Wire one rail. Returns the controller: setExpanded(expanded) and destroy(). */
export const initRailNav = (nav) =>
    railController(nav, {
        onChange: (expanded) =>
            nav.dispatchEvent(
                new nav.ownerDocument.defaultView.CustomEvent("lily-change", {
                    bubbles: true,
                    detail: { expanded },
                }),
            ),
    });

/** Wire every `.rail-nav` on the page. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".rail-nav")].map(initRailNav);
}
