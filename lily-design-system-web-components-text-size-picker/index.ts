/**
 * Barrel re-export for `<lily-text-size-picker>`.
 *
 * Importing this module registers the custom element under the tag
 * name `"lily-text-size-picker"`. Registration is idempotent — re-imports
 * do not throw. Consumers who want a different tag name can import the
 * class directly from `./text-size-picker` and call
 * `customElements.define(...)` themselves.
 */

import {
    TextSizePicker,
    sizeName,
    nextTextSizePickerId,
    initialSize,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
} from "./text-size-picker.js";

export {
    TextSizePicker,
    sizeName,
    nextTextSizePickerId,
    initialSize,
    TEXT_SIZE_STEPS,
    USER_CHOSEN_SIZES,
};
export type { TextSizePickerProps, TextSizePickerChangeDetail } from "./text-size-picker.js";

if (typeof customElements !== "undefined" && !customElements.get("lily-text-size-picker")) {
    customElements.define("lily-text-size-picker", TextSizePicker);
}
