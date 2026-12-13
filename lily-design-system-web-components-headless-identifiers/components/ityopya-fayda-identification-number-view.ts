// ItyopyaFaydaIdentificationNumberView component
//
// A headless read-only display of Ethiopia's Fayda Identification Number (FIN).
// Format: Twelve digits issued by the National ID Program (NIDP). The number encodes no personal attributes
//   and no check-digit algorithm is published, so only the length and digits can be checked. Do not confuse
//   it with the six-digit Fayda alternative number used to link bank accounts.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/ityopya-fayda-identification-number-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/Fayda_ID

import { IdentifierView } from "../lib/identifier-view.js";

export class ItyopyaFaydaIdentificationNumberView extends IdentifierView {
    protected readonly baseClass = "ityopya-fayda-identification-number-view";
}
