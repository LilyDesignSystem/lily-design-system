// Registers every composed page's Alpine component (src/pages/index.mjs lists the pages).
import funding from "./funding.js";

export default function registerPages(Alpine) {
    for (const page of [funding]) page(Alpine);
}
