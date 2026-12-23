import { useState, type ReactNode } from "react";

interface ModalExampleProps {
    trigger: string;
    onChange?: (open: boolean) => void;
    children: (open: boolean, setOpen: (open: boolean) => void) => ReactNode;
}

/** Include an opener so keyboard users can check focus on both sides of a dismissal. */
export function ModalExample({ trigger, children, onChange }: ModalExampleProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
            >
                {trigger}
            </button>
            {children(open, (next) => {
                setOpen(next);
                onChange?.(next);
            })}
        </>
    );
}
