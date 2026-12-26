/** A queued edit may arrive after a fieldset was disabled or a unit was removed.
 * Restore the model before the field can be submitted again. An option whose
 * value is the empty string still has a selected index. */
export function acceptQuantityEdit(
    field: HTMLInputElement | HTMLSelectElement,
    current: string,
): boolean {
    if (!field.matches(":disabled") && !("selectedIndex" in field && field.selectedIndex < 0))
        return true;
    field.value = current;
    return false;
}
