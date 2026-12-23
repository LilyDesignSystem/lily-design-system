import type { ToggleEventHandler } from "react";
import { useFollowedProp } from "./followed-prop";

/** Native toggle events are queued, including those caused by rendering an open prop.
 * Only report a change when this disclosure's own state differs. */
export function useDisclosure(
    openProp: boolean,
    onChange?: (open: boolean) => void,
    onToggle?: ToggleEventHandler<HTMLDetailsElement>,
) {
    const [open, setOpen] = useFollowedProp(openProp, openProp);
    const handleToggle: ToggleEventHandler<HTMLDetailsElement> = (event) => {
        if (event.target !== event.currentTarget) return;
        const next = event.currentTarget.open;
        if (next !== open) {
            setOpen(next);
            onChange?.(next);
        }
        onToggle?.(event);
    };
    return { open, onToggle: handleToggle };
}
