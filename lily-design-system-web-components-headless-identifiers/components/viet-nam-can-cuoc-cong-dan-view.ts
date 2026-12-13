// VietNamCanCuocCongDanView component
//
// A headless read-only display of Viet Nam's Citizen Identification Number (CCCD).
// Format: Twelve digits: a three-digit code for the province or country of registration, one digit for gender
//   and century of birth (0 male and 1 female for the 1900s, 2 male and 3 female for the 2000s, and so on in
//   pairs), the last two digits of the year of birth, and six random digits. There is no published check
//   digit.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/viet-nam-can-cuoc-cong-dan-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Viet Nam

import { IdentifierView } from "../lib/identifier-view.js";

export class VietNamCanCuocCongDanView extends IdentifierView {
    protected readonly baseClass = "viet-nam-can-cuoc-cong-dan-view";
}
