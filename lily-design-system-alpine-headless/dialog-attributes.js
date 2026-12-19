// Generated from shared/dialog-attributes.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// A dialog's choices written as attributes (tasks.md P85-T16), for the catalogs whose dialogs are markup: HTML, Nunjucks and
// Alpine.js. data-close-on-backdrop closes it on a click on the backdrop, unless data-dismissible is "false";
// data-return-focus is the id of the element to focus on closing, instead of the opener. Where focus goes on opening needs
// nothing from here: showModal() follows the native autofocus attribute. Attributes are read when they are needed.

import { attachBackdropDismiss } from "./dialog-options.js";

/** Wire the attributes of one dialog; `close` closes it the component's way. The function returned stops it. */
export function attachDialogAttributes(dialog                   , close            )             {
    const stopBackdrop = attachBackdropDismiss(dialog, () => {
        if (
            dialog.hasAttribute("data-close-on-backdrop") &&
            dialog.getAttribute("data-dismissible") !== "false"
        )
            close();
    });
    // After the native close, which gives focus to the opener first. A late close event finds a dialog opened again open.
    const onClose = ()       => {
        const id = dialog.getAttribute("data-return-focus");
        if (id && !dialog.open) dialog.ownerDocument.getElementById(id)?.focus();
    };
    dialog.addEventListener("close", onClose);
    return () => {
        stopBackdrop();
        dialog.removeEventListener("close", onClose);
    };
}
