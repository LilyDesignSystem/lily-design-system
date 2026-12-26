// Generated from shared/quantity-limits.ts by bin/sync-shared-modules; edit the shared module, never this copy.
import { afterFieldReset } from "./after-form-reset.js";

/** Keep native validation in step with the selected unit without converting the amount. */
export function attachQuantityInput(root         )             {
    const amount = root.querySelector                  ("input.quantity-input-div-magnitude");
    const unit = root.querySelector                   ("select.quantity-input-div-unit");
    if (!amount || !unit) return () => {};
    const sync = () => {
        const option = unit.options[unit.selectedIndex];
        for (const key of ["min", "max", "step"]) {
            const limit = option?.getAttribute("data-" + key);
            if (limit == null) amount.removeAttribute(key);
            else amount.setAttribute(key, limit);
        }
    };
    sync();
    unit.addEventListener("input", sync);
    unit.addEventListener("change", sync);
    const stopReset = afterFieldReset(unit, sync);
    const observer = new root.ownerDocument.defaultView .MutationObserver(sync);
    observer.observe(unit, {
        childList: true,
        subtree: true,
        attributeFilter: ["selected", "data-min", "data-max", "data-step"],
    });
    return () => {
        observer.disconnect();
        stopReset();
        unit.removeEventListener("input", sync);
        unit.removeEventListener("change", sync);
    };
}
