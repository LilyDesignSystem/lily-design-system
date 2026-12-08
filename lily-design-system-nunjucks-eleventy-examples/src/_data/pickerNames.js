// The header pickers' names, from the English label pack's `pickers` section (spec/label-packs, "Picker names";
// tasks.md P41-T9), not written by hand. The site's own text is English, so its pickers' names are the English pack's.
// A name the pack lacks fails the build, never filled from elsewhere.
import { pickerBarLabels } from "@lilydesignsystem/nunjucks-locale-translations";
import english from "@lilydesignsystem/nunjucks-locale-translations/en-001" with { type: "json" };

const names = pickerBarLabels(english);
for (const key of ["theme", "locale", "textSize"])
    if (!names[key]) throw new Error(`The English label pack has no picker name "${key}"`);

export default names;
