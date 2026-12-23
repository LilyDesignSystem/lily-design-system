/** A timer must follow inherited native disabled state as well as its own props.
 * Reading :disabled accounts for the first legend in a disabled fieldset. */
export function startButtonTimer(
    button: HTMLButtonElement,
    duration: number,
    unavailable: boolean,
    start: (duration: number, disabled: boolean) => () => void,
): () => void {
    if (unavailable) return start(duration, true);
    let disabled = button.matches(":disabled");
    let stop = start(duration, disabled);
    let parent = button.closest("fieldset");
    if (!parent) return stop;
    const observer = new MutationObserver(() => {
        const next = button.matches(":disabled");
        if (next === disabled) return;
        disabled = next;
        stop();
        stop = start(duration, disabled);
    });
    while (parent) {
        // A new first legend can change which buttons inherit disabled.
        observer.observe(parent, { attributeFilter: ["disabled"], childList: true });
        parent = parent.parentElement?.closest("fieldset") ?? null;
    }
    return () => {
        observer.disconnect();
        stop();
    };
}
