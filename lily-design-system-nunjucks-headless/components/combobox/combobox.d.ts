export interface ComboboxHandle {
    sync(open: boolean): void;
    clear(): void;
    dispose(): void;
}

export function initCombobox(root: HTMLElement, hook?: string): ComboboxHandle | null;
export function autoInit(doc?: ParentNode): ComboboxHandle[];
export function attach(input: HTMLInputElement, list: HTMLElement, host: {
    setOpen(open: boolean): void;
    choose(value: string): void;
}): ComboboxHandle;
export function attachDotNet(input: HTMLInputElement, list: HTMLElement, dotnet: {
    invokeMethodAsync(method: string, value: boolean | string): unknown;
}): ComboboxHandle;
