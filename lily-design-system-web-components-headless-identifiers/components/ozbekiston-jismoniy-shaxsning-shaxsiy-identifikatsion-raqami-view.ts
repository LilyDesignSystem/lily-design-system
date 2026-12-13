// OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView component
//
// A headless read-only display of Uzbekistan's Personal identification number (JShShIR / PINFL).
// Format: Fourteen digits in five groups (Cabinet of Ministers Resolution No. 177 of 2022): a first digit
//   from 1 to 6 for sex and century of birth, then groups for the date of birth and the issuing district, a
//   three-digit sequence and a final check digit. The check-digit formula is not published, so check the
//   length, the digits and the first digit's range.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view/index.md (canonical contract)
//   - https://kun.uz/en/news/2026/01/26/how-to-find-your-pinfl

import { IdentifierView } from "../lib/identifier-view.js";

export class OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView extends IdentifierView {
    protected readonly baseClass =
        "ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view";
}
