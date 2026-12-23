// Generated from shared/accordion-reset.ts by bin/sync-shared-modules; edit the shared module, never this copy.
import { afterFieldReset } from "./after-form-reset.js";

/** A native checkbox only needs help when reset would change the panel.
 * While edited, follow its form attribute, including inside a shadow root.
 * A subsequent input takes priority over a completed reset. */
export function watchAccordionReset(box                  , restore            ) {
    let stop                                                ;
    const sync = () => {
        if (box.checked !== box.defaultChecked) {
            stop ??= afterFieldReset(
                box,
                () => {
                    sync();
                    restore();
                },
                box,
            );
        } else {
            stop?.();
            stop = undefined;
        }
    };
    sync();
    box.addEventListener("change", sync);
    const dispose = () => {
        box.removeEventListener("change", sync);
        stop?.();
    };
    return Object.assign(dispose, { sync });
}
