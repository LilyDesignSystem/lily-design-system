// GhanaCardPersonalIdentificationNumberView component
//
// A headless read-only display of Ghana's Ghana Card PIN.
// Format: A three-letter prefix (GHA for citizens), a hyphen, a run of digits and a hyphen before a final
//   check character (GHA-123456789-1). Sources disagree on the length of the digit run (eight, nine or ten),
//   and the National Identification Authority does not publish the check-character algorithm, so check the
//   prefix and shape, not the checksum.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/ghana-card-personal-identification-number-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/Ghana_Card

import { IdentifierView } from "../lib/identifier-view.js";

export class GhanaCardPersonalIdentificationNumberView extends IdentifierView {
    protected readonly baseClass = "ghana-card-personal-identification-number-view";
}
