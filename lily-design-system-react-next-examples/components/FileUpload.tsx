// FileUpload component
//
// A button-triggered file picker for uploading files. Combines a hidden
// <input type="file"> with a visible button and a live status region that
// announces how many files have been selected. Useful for document uploads,
// image uploads, and any form that accepts file attachments.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the upload button; also displayed as button text.
//   accept — string, default undefined. Accepted file types (e.g., ".pdf", "image/*").
//   multiple — boolean, default false. Whether to allow selecting multiple files.
//   disabled — boolean, default false. Whether the button is disabled.
//   onInputChange — (files: FileList | null) => void, default undefined. Callback when files are selected.
//   selectedLabel — (count: number) => string, optional. The status for a count of files, in the consumer's words;
//     plural forms are the consumer's. Without it the status stays empty: no English default.
//   ...restProps — additional HTML attributes spread onto the outer <div>.
//
// Syntax:
//   <FileUpload label="Upload files" accept=".pdf" onInputChange={handleFiles} />
//
// Examples:
//
//   <FileUpload label="Upload files" accept=".pdf" onInputChange={handleFiles} />
//
//
//   <FileUpload label="Upload images" accept="image/*" multiple onInputChange={handleImages} />
//
// Keyboard:
//   - Tab: focus the upload button
//   - Enter/Space: activate the file picker dialog (native button behavior)
//
// Accessibility:
//   - aria-label on the button provides the accessible name
//   - aria-live={live} on the status span announces file count changes
//   - data-file-count attribute for consumer CSS or testing
//   - Hidden file input is triggered via button click
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//   - Status text "file"/"files" is hardcoded; override via consumer if needed
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses type="button" on trigger to prevent form submission
//   - Tracks file count via useState() for the live status region
//
// References:
//   - MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

import React, { useEffect, useRef, useState } from "react";
import { useFormReset } from "./form-reset";

export interface FileUploadProps {
    className?: string;
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    live?: "assertive" | "polite" | "off";
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    atomic?: boolean;
    /** Accessible label for the button. */
    label: string;
    /** Accepted file types. */
    accept?: string;
    /** Allow multiple files. */
    multiple?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback with selected files. */
    onInputChange?: (files: FileList | null) => void;
    /** The status for a count of files; plural forms are the consumer's. */
    selectedLabel?: (count: number) => string;
    /** The root also accepts dropped files, into the same callback and count; the button stays the keyboard path. */
    dropZone?: boolean;
    onDragOver?: React.DragEventHandler<HTMLDivElement>;
    onDragLeave?: React.DragEventHandler<HTMLDivElement>;
    onDrop?: React.DragEventHandler<HTMLDivElement>;
    [key: string]: unknown;
}

/** The files a drop carries: all of them with `multiple`, else the first. */
function droppedFiles(files: FileList, multiple: boolean): FileList {
    if (multiple || files.length <= 1) return files;
    if (typeof DataTransfer === "undefined") {
        const first = files[0];
        return Object.assign([first], { item: (index: number) => (index === 0 ? first : null) });
    }
    const one = new DataTransfer();
    one.items.add(files[0]);
    return one.files;
}

export default function FileUpload({
    className = "",
    live = "polite",
    atomic = undefined,
    label,
    accept = undefined,
    multiple = false,
    disabled = false,
    onInputChange = undefined,
    selectedLabel = undefined,
    dropZone = false,
    onDragOver,
    onDragLeave,
    onDrop,
    ...restProps
}: FileUploadProps) {
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const [fileCount, setFileCount] = useState(0);

    useEffect(() => {
        if (!dropZone || disabled) setDragOver(false);
    }, [dropZone, disabled]);

    // Form reset: the browser clears the file input; the count must follow.
    useFormReset(inputRef, () => {
        setDragOver(false);
        setFileCount(inputRef.current?.files?.length ?? 0);
        onInputChange?.(inputRef.current?.files ?? null);
    });

    function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
        if (!event.defaultPrevented) inputRef.current?.click();
    }

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        if (input.matches(":disabled")) return;
        setFileCount(input.files?.length ?? 0);
        onInputChange?.(input.files);
    }

    return (
        <div
            className={`file-upload ${className}`}
            data-drop-zone={dropZone ? "" : undefined}
            data-drag-over={dragOver ? "" : undefined}
            {...restProps}
            onDragOver={(event) => {
                onDragOver?.(event);
                const accepts =
                    dropZone &&
                    !inputRef.current?.matches(":disabled") &&
                    !!event.dataTransfer?.types.includes("Files");
                setDragOver(accepts);
                if (accepts) event.preventDefault();
            }}
            onDragLeave={(event) => {
                onDragLeave?.(event);
                const next = event.relatedTarget as Node | null;
                if (!next?.nodeType || !event.currentTarget.contains(next)) setDragOver(false);
            }}
            onDrop={(event) => {
                setDragOver(false);
                onDrop?.(event);
                if (event.defaultPrevented || !dropZone || inputRef.current?.matches(":disabled"))
                    return;
                const files = event.dataTransfer?.files;
                if (!files?.length) return;
                event.preventDefault();
                const chosen = droppedFiles(files, multiple);
                setFileCount(chosen.length);
                onInputChange?.(chosen);
            }}
        >
            <button
                type="button"
                aria-label={label}
                disabled={disabled}
                onClick={handleClick}
            >
                {label}
            </button>
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                hidden
                onChange={handleChange}
            />
            <span
                aria-live={live}
                aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
                data-file-count={fileCount}
            >
                {fileCount > 0 && selectedLabel ? selectedLabel(fileCount) : null}
            </span>
        </div>
    );
}
