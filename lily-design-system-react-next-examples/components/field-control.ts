// Field links its words to the control it wraps (tasks.md P96-T46): the description's and the error's ids go into the
// control's aria-describedby, merged with the ids the consumer put there, and aria-invalid="true" goes on it while an
// error is shown. Before this, every example wired the ids into the control by hand.
//
// The control is the element whose id the field's label points at, anywhere inside the field: a native input, select or
// textarea, or the inner control of a Lily component (Combobox's input, by its inputId). A MutationObserver on the field
// keeps the link when the control is swapped (a select for a combobox) or the consumer's own aria-describedby changes;
// it is the field's own, and goes when the field does. The attributes are set in the browser, after hydration: for
// server-rendered HTML that has them before any script runs, also spread the ids the field passes to its children.
//
// shared/field-control.ts is the one source; bin/sync-shared-modules copies it into each catalog that adopts it.

export interface FieldLink {
    /** The id of the control, which the field's label points at. */
    id: string;
    /** The ids the field wants read, in order: description, error, then any more the consumer gave the field. */
    describedBy: string | undefined;
    /** Whether an error is shown. */
    invalid: boolean;
}

/** What the field put on the control last time, so it can take back only its own. */
export interface FieldLinkMemory {
    ids: string[];
    invalid: boolean;
}

export const newFieldLinkMemory = (): FieldLinkMemory => ({ ids: [], invalid: false });

const split = (value: string | null | undefined): string[] =>
    (value ?? "").split(/\s+/).filter(Boolean);

/** The control inside the root with the field's id, or null. */
export function findFieldControl(root: Element, id: string): Element | null {
    const control = root.ownerDocument.getElementById(id);
    return control && control !== root && root.contains(control) ? control : null;
}

/** Put the field's ids and invalid state on the control, keeping the consumer's own ids after the field's. */
export function applyFieldLink(control: Element, link: FieldLink, memory: FieldLinkMemory): void {
    const wanted = split(link.describedBy);
    const own = split(control.getAttribute("aria-describedby")).filter(
        (id) => !wanted.includes(id) && !memory.ids.includes(id),
    );
    const next = [...new Set([...wanted, ...own])].join(" ");
    memory.ids = wanted;
    if (next === "") control.removeAttribute("aria-describedby");
    else if (control.getAttribute("aria-describedby") !== next)
        control.setAttribute("aria-describedby", next);

    if (link.invalid) {
        if (control.getAttribute("aria-invalid") !== "true") {
            control.setAttribute("aria-invalid", "true");
            memory.invalid = true;
        }
    } else if (memory.invalid) {
        // Only the field's own aria-invalid is taken back; one the consumer set stays.
        if (control.getAttribute("aria-invalid") === "true")
            control.removeAttribute("aria-invalid");
        memory.invalid = false;
    }
}

/**
 * Link the field's control now, and again whenever the field's content changes. Returns the cleanup, which disconnects
 * the observer and leaves the attributes as they are (the next link, or the field's removal, settles them).
 */
export function attachFieldLink(
    root: Element,
    link: FieldLink,
    memory: FieldLinkMemory,
): () => void {
    const apply = (): void => {
        const control = findFieldControl(root, link.id);
        if (control) applyFieldLink(control, link, memory);
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["id", "aria-describedby", "aria-invalid"],
    });
    return () => observer.disconnect();
}
