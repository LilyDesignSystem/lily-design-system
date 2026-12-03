// Registers every composed page's Alpine component (src/pages/index.mjs lists the pages).
import funding from "./funding.js";
import handover from "./handover.js";
import registration from "./registration.js";
import volunteering from "./volunteering.js";

export default function registerPages(Alpine) {
    for (const page of [funding, handover, registration, volunteering]) page(Alpine);
}
