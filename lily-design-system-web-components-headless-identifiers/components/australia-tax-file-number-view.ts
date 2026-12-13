// AustraliaTaxFileNumberView component
//
// A headless read-only display of Australia's Tax File Number (TFN).
// Format: Nine digits, written 123 456 782 (older numbers have eight). The digits are multiplied by the
//   weights 1,4,3,7,5,8,6,9,10 and summed, and the sum must be a multiple of 11.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/australia-tax-file-number-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Australia

import { IdentifierView } from "../lib/identifier-view.js";

export class AustraliaTaxFileNumberView extends IdentifierView {
    protected readonly baseClass = "australia-tax-file-number-view";
}
