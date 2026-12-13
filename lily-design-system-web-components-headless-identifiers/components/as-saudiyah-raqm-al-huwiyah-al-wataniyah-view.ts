// AsSaudiyahRaqmAlHuwiyahAlWataniyahView component
//
// A headless read-only display of Saudi Arabia's National Identification Number.
// Format: Ten digits. The first digit is 1 for a Saudi citizen and 2 for a resident (the iqama number), and
//   the last digit is a check digit under the Luhn algorithm: counting from the right, every second digit is
//   doubled (subtracting 9 when the result exceeds 9), and the total must be a multiple of 10.
//
// Attributes:
//   label — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
//   value — the identifier string to display, as text content.
//   ...rest — spread onto the <span>.
//
// References:
//   - components/as-saudiyah-raqm-al-huwiyah-al-wataniyah-view/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Saudi Arabia

import { IdentifierView } from "../lib/identifier-view.js";

export class AsSaudiyahRaqmAlHuwiyahAlWataniyahView extends IdentifierView {
    protected readonly baseClass = "as-saudiyah-raqm-al-huwiyah-al-wataniyah-view";
}
