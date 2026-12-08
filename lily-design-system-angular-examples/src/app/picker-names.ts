// The header pickers' names, from the English label pack's `pickers` section (spec/label-packs, "Picker names";
// tasks.md P41-T9), not written by hand. The app's own text is English, so its pickers' names are the English pack's.
// A name the pack lacks is an error, never filled from elsewhere.
import {
    pickerBarLabels,
    type LabelPack,
    type PickerLabels,
} from "@lilydesignsystem/angular-locale-translations";
import english from "@lilydesignsystem/angular-locale-translations/en-001";

const names = pickerBarLabels(english as unknown as LabelPack);

/** One picker's name from the English pack. */
export function pickerName(key: keyof PickerLabels): string {
    const name = names[key];
    if (!name) throw new Error(`The English label pack has no picker name "${key}"`);
    return name;
}
