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
    control?: Element;
    previousInvalid?: string | null;
}

export const newFieldLinkMemory = (): FieldLinkMemory => ({ ids: [], invalid: false });

const split = (value: string | null | undefined): string[] =>
    (value ?? "").split(/\s+/).filter(Boolean);

/** The control inside the root with the field's id, or null. */
export function findFieldControl(root: Element, id: string): Element | null {
    if (!id) return null;
    // Label ids are local to their tree. A detached field can also be its
    // own root, with no getElementById until it is mounted.
    const tree = (root.getRootNode?.() ?? root.ownerDocument) as Document | ShadowRoot | Element;
    if ("getElementById" in tree) {
        const control = tree.getElementById(id);
        return control && control !== root && root.contains(control) ? control : null;
    }
    return Array.from(root.querySelectorAll("[id]")).find((child) => child.id === id) ?? null;
}

function writeLink(
    control: Element,
    wanted: string[],
    invalid: boolean,
    memory: FieldLinkMemory,
): void {
    const own = split(control.getAttribute("aria-describedby")).filter(
        (id) => !wanted.includes(id) && !memory.ids.includes(id),
    );
    const next = [...new Set([...wanted, ...own])].join(" ");
    memory.ids = wanted;
    if (next === "") control.removeAttribute("aria-describedby");
    else if (control.getAttribute("aria-describedby") !== next)
        control.setAttribute("aria-describedby", next);

    const current = control.getAttribute("aria-invalid");
    if (invalid) {
        if (current !== "true") {
            memory.previousInvalid = current;
            control.setAttribute("aria-invalid", "true");
            memory.invalid = true;
        }
    } else if (memory.invalid) {
        // Only the field's own aria-invalid is taken back; one the consumer set stays.
        if (current === "true") {
            if (memory.previousInvalid == null) control.removeAttribute("aria-invalid");
            else control.setAttribute("aria-invalid", memory.previousInvalid);
        }
        memory.invalid = false;
        memory.previousInvalid = undefined;
    }
}

/** A replacement control owns its own attributes, even when it reuses the old id. */
function releaseControl(memory: FieldLinkMemory): void {
    if (memory.control) writeLink(memory.control, [], false, memory);
    memory.control = undefined;
}

/** Put the field's ids first, retaining the control's other descriptions. */
export function applyFieldLink(control: Element, link: FieldLink, memory: FieldLinkMemory): void {
    if (memory.control !== control) releaseControl(memory);
    memory.control = control;
    writeLink(control, split(link.describedBy), link.invalid, memory);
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
    if (!link.describedBy && !link.invalid) {
        releaseControl(memory);
        return () => {};
    }
    const apply = (): void => {
        const control = findFieldControl(root, link.id);
        if (control) applyFieldLink(control, link, memory);
        else releaseControl(memory);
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

// A field written as markup (the HTML, Alpine and Nunjucks catalogs, whose Field has no description or error props): the
// control is the element its `<label for>` names, the description a `.field-description` (or Nunjucks's `.hint`) with an
// id, and the error a `.field-error` (or `.error-message`) with an id. Messages outside hidden groups in the field are linked, the
// description first, and the control is aria-invalid while an error is shown.
const DESCRIPTION = ".field-description[id], .hint[id]";
const ERROR = ".field-error[id], .error-message[id]";

/** The messages matching the selector that have an id and are not in a hidden group, nor inside the control. */
const shownMessages = (root: Element, selector: string, control?: Element | null): string[] =>
    Array.from(root.querySelectorAll(selector))
        .filter((el) => !root.contains(el.closest("[hidden]")) && !control?.contains(el))
        .map((el) => el.id);

/** The link a markup field asks for now, or null when its label names no control inside it. */
export function readFieldMarkup(root: Element): FieldLink | null {
    const id = root.querySelector("label[for]")?.getAttribute("for");
    const control = id ? findFieldControl(root, id) : null;
    if (!id || !control) return null;
    const errors = shownMessages(root, ERROR, control);
    const ids = [...shownMessages(root, DESCRIPTION, control), ...errors];
    return { id, describedBy: ids.join(" ") || undefined, invalid: errors.length > 0 };
}

/**
 * Link a markup field now, and again whenever its content changes: an error shown or hidden, a description added, the
 * control swapped. The field itself has data-invalid while an error is shown, as the component catalogs set it; one
 * the author wrote stays. Returns the cleanup, which disconnects the observer.
 */
export function linkFieldMarkup(root: Element): () => void {
    const memory = newFieldLinkMemory();
    let marked = false;
    const mark = (): void => {
        const invalid = shownMessages(root, ERROR).length > 0;
        if (invalid && !root.hasAttribute("data-invalid")) {
            root.setAttribute("data-invalid", "");
            marked = true;
        } else if (!invalid && marked) {
            root.removeAttribute("data-invalid");
            marked = false;
        }
    };
    const apply = (): void => {
        mark();
        const link = readFieldMarkup(root);
        const control = link ? findFieldControl(root, link.id) : null;
        if (link && control) applyFieldLink(control, link, memory);
        else releaseControl(memory);
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["id", "for", "hidden", "aria-describedby", "aria-invalid"],
    });
    return () => observer.disconnect();
}
