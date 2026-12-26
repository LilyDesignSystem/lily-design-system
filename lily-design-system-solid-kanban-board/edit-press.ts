// A press on a control while an in-place editor is open (tasks.md P89-T1c).
//
// Leaving an editor saves and closes it. With a mouse or a finger the leaving comes with the press (`mousedown`), and closing the
// editor moves what is beside it, or draws the component anew, so by the release the control under the pointer was elsewhere or
// gone and its click was lost. So the save waits for the click, and runs just before the control hears it.

export type EditPress = {
    /** Watch for presses in the component's root element. Returns the function that stops watching, which runs a save still waiting. */
    watch(host: HTMLElement): () => void;
    /** The person has left the editor: `save` runs now, or, when a press in the component is why, once that press is over; it is given the click, if that is what ended the press. */
    left(save: (click?: Event) => void): void;
};

export function createEditPress(): EditPress {
    let pressed = false;
    let waiting: ((click?: Event) => void) | null = null;

    const finish = (click?: Event): void => {
        const save = waiting;
        waiting = null;
        save?.(click);
    };

    return {
        watch(host) {
            const page = host.ownerDocument;
            // The release is heard on the page, since it can be anywhere. A drag or a context menu ends the press without one.
            const ends = ["mouseup", "dragstart", "contextmenu"];
            const over = (): void => {
                pressed = false;
                for (const type of ends) page.removeEventListener(type, over, true);
                // The click, if there is one, comes straight after the release, before any timer.
                if (waiting) setTimeout(() => finish());
            };
            const down = (): void => {
                pressed = true;
                for (const type of ends) page.addEventListener(type, over, true);
            };
            // On the way down to the control, so the edit is saved before the control acts.
            host.addEventListener("click", finish, true);
            host.addEventListener("mousedown", down, true);
            return () => {
                host.removeEventListener("click", finish, true);
                host.removeEventListener("mousedown", down, true);
                over();
                finish();
            };
        },
        left(save) {
            if (pressed) waiting = save;
            else save();
        },
    };
}
