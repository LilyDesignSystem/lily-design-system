/** Both anchors describe the same radio on a one-point scale. */
export function ratingDescription(
    id: string,
    first: boolean,
    last: boolean,
    minLabel?: string,
    maxLabel?: string,
): string | undefined {
    const low = first && minLabel?.trim() ? `${id}-min` : undefined;
    const high = last && maxLabel?.trim() ? `${id}-max` : undefined;
    return low && high ? `${low} ${high}` : (low ?? high);
}

/** A native reset can clear radios even when the framework model hasn't
 * changed. Only update the inputs belonging to this scale. */
export function restoreRating(root: Element | null, value: string) {
    if (!root) return;
    for (const radio of root.querySelectorAll<HTMLInputElement>(
        ".numeric-rating-scale-picker-option > input[type=radio]",
    )) {
        radio.checked = radio.value === value;
    }
}
