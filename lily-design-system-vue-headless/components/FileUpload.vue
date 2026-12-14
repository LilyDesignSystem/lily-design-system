<script setup lang="ts">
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
//   onchange — (files: FileList | null) => void, default undefined. Callback when files are selected.
//   ...restProps — additional HTML attributes spread onto the outer <div>.
//
// Syntax:
//   <FileUpload label="Upload files" accept=".pdf" :onchange="handleFiles" />
//
// Examples:
//   <!-- Basic file upload -->
//   <FileUpload label="Upload files" accept=".pdf" :onchange="handleFiles" />
//
//   <!-- Multiple image upload -->
//   <FileUpload label="Upload images" accept="image/*" multiple :onchange="handleImages" />
//
// Keyboard:
//   - Tab: focus the upload button
//   - Enter/Space: activate the file picker dialog (native button behavior)
//
// Accessibility:
//   - aria-label on the button provides the accessible name
//   - :aria-live="live" on the status span announces file count changes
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
//   - Tracks file count via ref() for the live status region
//
// References:
//   - MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

import { ref } from "vue";

const props = withDefaults(
    defineProps<{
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
        /** Callback when files are selected. */
        onchange?: (files: FileList | null) => void;
        /** The status for a count of files, in the consumer's words; plural forms are theirs. No English default. */
        selectedLabel?: (count: number) => string;
        /** The root also accepts dropped files, into the same callback and count; the button stays the keyboard path. */
        dropZone?: boolean;
    }>(),
    {
        atomic: undefined,
        live: "polite",
        dropZone: false,
        accept: undefined,
        multiple: false,
        disabled: false,
    },
);

const inputRef = ref<HTMLInputElement | undefined>(undefined);

const fileCount = ref(0);

function handleClick() {
    inputRef.value?.click();
}

/** The files a drop carries: all of them with `multiple`, else the first. */
function droppedFiles(files: FileList, multiple: boolean): FileList {
    if (multiple || files.length <= 1 || typeof DataTransfer === "undefined") return files;
    const one = new DataTransfer();
    one.items.add(files[0]);
    return one.files;
}

const dragOver = ref(false);

function handleDragOver(event: DragEvent) {
    if (!props.dropZone || props.disabled || !event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    dragOver.value = true;
}

function handleDrop(event: DragEvent) {
    if (!props.dropZone || props.disabled) return;
    event.preventDefault();
    dragOver.value = false;
    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) return;
    const chosen = droppedFiles(files, props.multiple);
    fileCount.value = chosen.length;
    props.onchange?.(chosen);
}

function handleChange(event: Event) {
    const input = event.target as HTMLInputElement;
    fileCount.value = input.files?.length ?? 0;
    props.onchange?.(input.files);
}
</script>

<template>
    <!-- FileUpload.vue -->
    <div
        class="file-upload"
        :data-drop-zone="dropZone ? '' : undefined"
        :data-drag-over="dragOver ? '' : undefined"
        @dragover="handleDragOver"
        @dragleave="dragOver = false"
        @drop="handleDrop"
    >
        <button
            type="button"
            :aria-label="label"
            :disabled="disabled"
            @click="handleClick"
        >
            {{ label }}
        </button>
        <input
            ref="inputRef"
            type="file"
            :accept="accept"
            :multiple="multiple"
            hidden
            @change="handleChange"
        />
        <span
            :aria-live="live"
            :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
            :data-file-count="fileCount"
        >
            <template v-if="fileCount > 0 && selectedLabel">{{
                selectedLabel(fileCount)
            }}</template>
        </span>
    </div>
</template>
