// Legacy IMEs report 229. Only the field takes Alt+Down.
export function pickerKeyAvailable(event: KeyboardEvent, field = false): boolean {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return false;
    if (event.ctrlKey || event.metaKey) return false;
    return !event.altKey || (field && event.key === "ArrowDown");
}
