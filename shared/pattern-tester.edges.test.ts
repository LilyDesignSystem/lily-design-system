// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attachCombobox } from "./combobox-keys";
import { attachCommand } from "./command-keys";
import { attachMenu } from "./menu-keys";
import { gridActionsFixture, runPattern } from "./pattern-tester";
import { attachGrid, attachMentions, attachSplitter, attachTreePopup } from "./widget-keys";

function mount(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
});

function buildGridActionsTable(opts?: {
    breakSort?: boolean;
    breakEdit?: boolean;
    breakEditFocus?: boolean;
    breakSelect?: boolean;
    blurOnKey?: boolean;
}) {
    const root = mount(`<table role="grid" aria-label="Items"><thead><tr>
        <th tabindex="0" aria-sort="none">Name</th><th tabindex="-1">Role</th><th tabindex="-1">City</th>
    </tr></thead><tbody>
        <tr aria-selected="false"><td tabindex="-1">Ada</td><td tabindex="-1">Eng</td><td tabindex="-1">London</td></tr>
        <tr aria-selected="false"><td tabindex="-1">Bob</td><td tabindex="-1">Doc</td><td tabindex="-1">Cardiff</td></tr>
        <tr aria-selected="false"><td tabindex="-1">Cam</td><td tabindex="-1">Nurse</td><td tabindex="-1">York</td></tr>
    </tbody></table>`);
    const detach = attachGrid(root);
    const sortCycle = ["none", "ascending", "descending"];
    root.addEventListener("keydown", (event) => {
        const target = event.target as HTMLElement;
        if (opts?.blurOnKey) {
            target.blur();
            return;
        }
        const th = target.closest("th");
        if (th && (event.key === "Enter" || event.key === " ")) {
            if (!opts?.breakSort) {
                const cur = th.getAttribute("aria-sort") ?? "none";
                th.setAttribute("aria-sort", sortCycle[(sortCycle.indexOf(cur) + 1) % 3]);
            }
            event.preventDefault();
            return;
        }
        const td = target.closest("td");
        if (!td) return;
        const tr = td.closest("tr")!;
        const existingInput = td.querySelector<HTMLInputElement>("input");
        if (existingInput && (event.key === "Escape" || event.key === "Enter")) {
            existingInput.remove();
            td.focus();
            event.preventDefault();
            return;
        }
        if (event.key === "Enter" || event.key === "F2") {
            if (!opts?.breakEdit) {
                const input = document.createElement("input");
                input.value = td.textContent ?? "";
                td.append(input);
                if (!opts?.breakEditFocus) input.focus();
            }
            event.preventDefault();
            return;
        }
        if (event.key === " ") {
            if (!opts?.breakSelect) {
                const on = tr.getAttribute("aria-selected") === "true";
                tr.setAttribute("aria-selected", String(!on));
            }
            event.preventDefault();
        }
    });
    return { root, detach };
}

describe("pattern-tester edge branches", () => {
    test("grid-actions passes full contract, noEditing option, and catches sort/edit/select/focus failures", async () => {
        expect(gridActionsFixture).toBeDefined();

        const ok = buildGridActionsTable();
        await runPattern("grid-actions", { root: ok.root, hook: "data-grid" });
        ok.detach();

        const noEdit = buildGridActionsTable({ breakEdit: true });
        await runPattern("grid-actions", { root: noEdit.root, hook: "data-grid", noEditing: true });
        noEdit.detach();

        const badSort = buildGridActionsTable({ breakSort: true });
        await expect(
            runPattern("grid-actions", { root: badSort.root, hook: "data-grid" }),
        ).rejects.toThrow("aria-sort");
        badSort.detach();

        const badEdit = buildGridActionsTable({ breakEdit: true });
        await expect(
            runPattern("grid-actions", { root: badEdit.root, hook: "data-grid" }),
        ).rejects.toThrow("the editor is closed");
        badEdit.detach();

        const badEditOpen = buildGridActionsTable();
        // Open an editor that refuses to close on Escape
        badEditOpen.root.addEventListener(
            "keydown",
            (e) => {
                if (e.key === "Escape") e.stopImmediatePropagation();
            },
            true,
        );
        await expect(
            runPattern("grid-actions", { root: badEditOpen.root, hook: "data-grid" }),
        ).rejects.toThrow("the editor is open");
        badEditOpen.detach();

        const badEditFocus = buildGridActionsTable({ breakEditFocus: true });
        await expect(
            runPattern("grid-actions", { root: badEditFocus.root, hook: "data-grid" }),
        ).rejects.toThrow("focus is not in the editor");
        badEditFocus.detach();

        const badSelect = buildGridActionsTable({ breakSelect: true });
        await expect(
            runPattern("grid-actions", { root: badSelect.root, hook: "data-grid" }),
        ).rejects.toThrow("aria-selected");
        badSelect.detach();

        const focusLeft = buildGridActionsTable({ blurOnKey: true });
        await expect(
            runPattern("grid-actions", { root: focusLeft.root, hook: "data-grid" }),
        ).rejects.toThrow("focus");
        focusLeft.detach();
    });

    test("roving: pre-populated items, options.press, <3 items, focus left widget", async () => {
        // Pre-populated menu items + custom press option
        const root = mount(
            '<div role="menu" aria-label="Nav"><div role="menuitem" tabindex="0">One</div><div role="menuitem" tabindex="-1">Two</div><div role="menuitem" tabindex="-1">Three</div></div>',
        );
        const detach = attachMenu(root, "vertical");
        const pressSpy = vi.fn(async (target: Element, key: string) => {
            target.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        });
        await runPattern("menu", { root, hook: "menu", press: pressSpy });
        expect(pressSpy).toHaveBeenCalled();
        detach();

        // Fewer than 3 items
        const two = mount(
            '<div role="menu" aria-label="Nav"><div role="menuitem" tabindex="0">A</div><div role="menuitem" tabindex="-1">B</div></div>',
        );
        await expect(runPattern("menu", { root: two, hook: "menu" })).rejects.toThrow(
            "needs three items",
        );

        // Focus leaves widget before keydown
        const blurMenu = mount(
            '<div role="menu" aria-label="Nav"><div role="menuitem" tabindex="0">A</div><div role="menuitem" tabindex="-1">B</div><div role="menuitem" tabindex="-1">C</div></div>',
        );
        blurMenu.addEventListener("keydown", () => {
            (document.activeElement as HTMLElement)?.blur();
        });
        await expect(runPattern("menu", { root: blurMenu, hook: "menu" })).rejects.toThrow("focus");
    });

    test("submenu: missing aria-controls and focus left widget", async () => {
        const noControls = mount(
            '<div role="menu" aria-label="Nav"><div role="menuitem" aria-haspopup="menu" aria-expanded="false">File</div></div>',
        );
        await expect(
            runPattern("menu-submenu", { root: noControls, hook: "menu" }),
        ).rejects.toThrow("aria-controls names nothing");

        const blurSub = mount('<div role="menu" aria-label="Nav"></div>');
        const dSub = attachMenu(blurSub, "vertical");
        blurSub.addEventListener("keydown", () => {
            (document.activeElement as HTMLElement)?.blur();
        });
        await expect(runPattern("menu-submenu", { root: blurSub, hook: "menu" })).rejects.toThrow(
            "focus",
        );
        dSub();
    });

    test("combobox: options.act, popover API path, pre-populated options, missing aria-controls, wrong aria-expanded", async () => {
        const noCtrl = mount(
            '<div><input role="combobox" aria-label="Fruit" aria-autocomplete="list" aria-expanded="false"></div>',
        );
        await expect(runPattern("combobox", { root: noCtrl, hook: "combobox" })).rejects.toThrow(
            "aria-controls names nothing",
        );

        // Popover path + pre-populated options + options.act
        const root = mount(`<div class="combobox">
            <input role="combobox" aria-label="Fruit" aria-autocomplete="list" aria-expanded="false" aria-controls="cb-pop">
            <div id="cb-pop" role="listbox" aria-label="Fruit" popover="manual">
                <div role="option">Apple</div>
                <div role="option">Banana</div>
                <div role="option">Cherry</div>
            </div>
        </div>`);
        const input = root.querySelector<HTMLInputElement>("input")!;
        const list = root.querySelector<HTMLElement>("#cb-pop")!;
        let popOpen = false;
        (list as unknown as { showPopover: () => void }).showPopover = () => {
            popOpen = true;
        };
        (list as unknown as { hidePopover: () => void }).hidePopover = () => {
            popOpen = false;
        };
        const origMatches = list.matches.bind(list);
        list.matches = (sel: string) => (sel === ":popover-open" ? popOpen : origMatches(sel));
        const detach = attachCombobox(input, list, {
            open: () => popOpen,
            setOpen: (v) => {
                popOpen = v;
                input.setAttribute("aria-expanded", String(v));
                list.hidden = !v;
            },
            choose: (v) => {
                input.value = v;
            },
        });
        const actSpy = vi.fn(async (fn: () => Promise<void>) => fn());
        await runPattern("combobox", {
            root,
            hook: "combobox",
            act: actSpy,
            open: () => {
                popOpen = true;
                input.setAttribute("aria-expanded", "true");
                list.hidden = false;
            },
        });
        expect(actSpy).toHaveBeenCalled();
        detach();

        // Wrong aria-expanded failure
        const badExp = mount(`<div>
            <input role="combobox" aria-label="Fruit" aria-autocomplete="list" aria-expanded="false" aria-controls="cb-bad">
            <div id="cb-bad" role="listbox" aria-label="Fruit" hidden></div>
        </div>`);
        await expect(
            runPattern("combobox", { root: badExp, hook: "combobox", open: () => {} }),
        ).rejects.toThrow("aria-expanded");
    });

    test("tree-popup, mentions, command, splitter (horizontal), and dialog edge branches", async () => {
        // tree-popup setup errors + pre-populated tree + wrong aria-expanded
        const noHasPopup = mount(
            '<div class="tree-select"><button class="tree-select-trigger" role="combobox" aria-label="Pick"></button><div class="tree-select-panel" id="p1" hidden></div></div>',
        );
        await expect(
            runPattern("tree-popup", { root: noHasPopup, hook: "tree-select" }),
        ).rejects.toThrow('no aria-haspopup="tree"');

        const wrongRole = mount(
            '<div class="tree-select"><button class="tree-select-trigger" aria-haspopup="tree" aria-label="Pick"></button><div class="tree-select-panel" id="p2" hidden></div></div>',
        );
        await expect(
            runPattern("tree-popup", { root: wrongRole, hook: "tree-select" }),
        ).rejects.toThrow("is not the combobox");

        const missingItem = mount(
            '<div class="tree-select"><button class="tree-select-trigger" role="combobox" aria-haspopup="tree" aria-label="Pick" aria-controls="p3" aria-expanded="false"></button><div class="tree-select-panel" id="p3" hidden><ul role="tree"><li role="treeitem">Only</li></ul></div></div>',
        );
        const dMissing = attachTreePopup(missingItem);
        await expect(
            runPattern("tree-popup", { root: missingItem, hook: "tree-select" }),
        ).rejects.toThrow("no item");
        dMissing();

        const badTpExp = mount(
            '<div class="tree-select"><button class="tree-select-trigger" role="combobox" aria-haspopup="tree" aria-label="Pick" aria-controls="p4" aria-expanded="false"></button><div class="tree-select-panel" id="p4" hidden></div></div>',
        );
        await expect(
            runPattern("tree-popup", { root: badTpExp, hook: "tree-select" }),
        ).rejects.toThrow("aria-expanded");

        // mentions: pre-populated options + wrong descendant + wrong value
        const mPre = mount(`<div class="mentions-input">
            <input role="combobox" aria-label="Mention" aria-expanded="false" aria-controls="m-pre">
            <div id="m-pre" hidden><div role="option">Apple</div><div role="option">Banana</div><div role="option">Cherry</div></div>
        </div>`);
        const dMPre = attachMentions(mPre);
        await runPattern("mentions", { root: mPre, hook: "mentions-input" });
        dMPre();

        const mBadDesc = mount(`<div class="mentions-input">
            <input role="combobox" aria-label="Mention" aria-expanded="false" aria-controls="m-bd">
            <div id="m-bd" hidden></div>
        </div>`);
        const dMBd = attachMentions(mBadDesc);
        const mIn = mBadDesc.querySelector<HTMLInputElement>("input")!;
        mIn.addEventListener("keydown", () => {
            if (mIn.hasAttribute("aria-activedescendant"))
                mIn.setAttribute("aria-activedescendant", "wrong-id");
        });
        await expect(
            runPattern("mentions", { root: mBadDesc, hook: "mentions-input" }),
        ).rejects.toThrow("aria-activedescendant");
        dMBd();

        const mBadVal = mount(`<div class="mentions-input">
            <input role="combobox" aria-label="Mention" aria-expanded="false" aria-controls="m-bv">
            <div id="m-bv" hidden></div>
        </div>`);
        const dMBv = attachMentions(mBadVal);
        const mBvIn = mBadVal.querySelector<HTMLInputElement>("input")!;
        await expect(
            runPattern("mentions", {
                root: mBadVal,
                hook: "mentions-input",
                act: async (send) => {
                    await send();
                    if (
                        mBvIn.getAttribute("aria-expanded") === "false" &&
                        mBvIn.value.endsWith(" ")
                    ) {
                        mBvIn.value = "wrong";
                    }
                },
            }),
        ).rejects.toThrow("the input holds");
        dMBv();

        // command: pre-populated options
        const cmdRoot = mount(`<div class="command">
            <input type="search" aria-label="Actions" aria-controls="cmd-pre">
            <div id="cmd-pre" role="listbox" aria-label="Actions"><div role="option">Apple</div><div role="option">Banana</div><div role="option">Cherry</div></div>
        </div>`);
        const dCmd = attachCommand(
            cmdRoot.querySelector("input")!,
            cmdRoot.querySelector<HTMLElement>("#cmd-pre")!,
        );
        await runPattern("command", { root: cmdRoot, hook: "command" });
        dCmd();

        // splitter: horizontal orientation (ArrowDown/ArrowUp)
        const hSplit = mount(
            '<div class="splitter" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="Panes" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div>',
        );
        const dHSplit = attachSplitter(hSplit);
        await runPattern("splitter", { root: hSplit, hook: "splitter" });
        dHSplit();

        // dialog: root IS <dialog>, no focusable child, cancelled Escape, and native showModal/close present
        const dlg = mount(
            '<dialog aria-label="Info" aria-modal="true"><p>Plain text</p></dialog>',
        ) as HTMLDialogElement;
        dlg.addEventListener("cancel", () => dlg.close());
        await runPattern("dialog", {
            root: dlg,
            hook: "dialog",
            open: () => dlg.showModal(),
        });

        // Native showModal/close path
        const proto = HTMLDialogElement.prototype;
        const savedShow = proto.showModal;
        const savedClose = proto.close;
        let prev: HTMLElement | null = null;
        proto.showModal = function (this: HTMLDialogElement) {
            prev = document.activeElement as HTMLElement | null;
            this.setAttribute("open", "");
            this.querySelector<HTMLElement>("button")?.focus();
        };
        proto.close = function (this: HTMLDialogElement) {
            this.removeAttribute("open");
            prev?.focus();
        };
        try {
            const dlg2 = mount(
                '<dialog aria-label="Info" aria-modal="true"><button>OK</button></dialog>',
            ) as HTMLDialogElement;
            dlg2.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && !e.defaultPrevented) {
                    if (dlg2.dispatchEvent(new Event("cancel", { cancelable: true }))) {
                        dlg2.close();
                    }
                }
            });
            dlg2.addEventListener("cancel", () => dlg2.close());
            await runPattern("dialog", {
                root: dlg2,
                hook: "dialog",
                open: () => dlg2.showModal(),
            });
        } finally {
            proto.showModal = savedShow;
            proto.close = savedClose;
        }

        // Dialog absent initially (isOpen ?? false)
        const emptyWrap = mount("<div></div>");
        await expect(
            runPattern("dialog", { root: emptyWrap, hook: "dialog", open: () => {} }),
        ).rejects.toThrow("open is false");
    });

    test("autosuggest, tree-expand, and picker-listbox failure branches", async () => {
        // autosuggest: listShown mismatch, unexpected descendant, wrong descendant, wrong selected, wrong value, wrong prevented
        const makeAuto = (opts?: {
            keepHidden?: boolean;
            keepDescOnClose?: boolean;
            wrongDesc?: boolean;
            twoSelected?: boolean;
            wrongVal?: boolean;
            noPrevent?: boolean;
        }) => {
            const root = mount(`<div class="autosuggest">
                <input role="combobox" aria-label="Fruit" aria-autocomplete="list" aria-expanded="false" aria-controls="a-list">
                <ul id="a-list" role="listbox" aria-label="Fruit" hidden>
                    <li id="a-0" role="option" aria-selected="false">Apple</li>
                    <li id="a-1" role="option" aria-selected="false">Banana</li>
                    <li id="a-2" role="option" aria-selected="false">Cherry</li>
                </ul>
            </div>`);
            const input = root.querySelector<HTMLInputElement>("input")!;
            const list = root.querySelector<HTMLElement>("#a-list")!;
            const options = [...list.querySelectorAll<HTMLElement>("[role=option]")];
            let active = -1;
            let open = false;
            input.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && !open) return;
                if (event.altKey && event.key === "ArrowDown") open = true;
                else if (event.altKey && event.key === "ArrowUp") {
                    open = false;
                    active = -1;
                } else if (event.key === "ArrowDown") {
                    active = open ? (active + 1) % options.length : 0;
                    open = true;
                } else if (event.key === "ArrowUp") {
                    active = open && active > 0 ? active - 1 : options.length - 1;
                    open = true;
                } else if (event.key === "Home" && open) active = 0;
                else if (event.key === "End" && open) active = options.length - 1;
                else if (event.key === "Enter" && open && active >= 0) {
                    input.value = opts?.wrongVal ? "Nope" : (options[active].textContent ?? "");
                    open = false;
                    active = -1;
                } else if (event.key === "Escape" && open) {
                    open = false;
                    active = -1;
                } else return;
                if (!opts?.noPrevent) event.preventDefault();
                input.setAttribute("aria-expanded", String(open));
                list.hidden = opts?.keepHidden ? true : !open;
                options.forEach((o, i) =>
                    o.setAttribute(
                        "aria-selected",
                        String(opts?.twoSelected ? true : i === active),
                    ),
                );
                if (active < 0) {
                    if (opts?.keepDescOnClose) input.setAttribute("aria-activedescendant", "a-0");
                    else input.removeAttribute("aria-activedescendant");
                } else {
                    input.setAttribute(
                        "aria-activedescendant",
                        opts?.wrongDesc ? "bad-id" : options[active].id,
                    );
                }
            });
            return root;
        };

        await expect(
            runPattern("autosuggest", {
                root: makeAuto({ keepHidden: true }),
                hook: "autosuggest",
            }),
        ).rejects.toThrow("list shown");
        await expect(
            runPattern("autosuggest", {
                root: makeAuto({ keepDescOnClose: true }),
                hook: "autosuggest",
            }),
        ).rejects.toThrow("aria-activedescendant");
        await expect(
            runPattern("autosuggest", { root: makeAuto({ wrongDesc: true }), hook: "autosuggest" }),
        ).rejects.toThrow("aria-activedescendant");
        await expect(
            runPattern("autosuggest", {
                root: makeAuto({ twoSelected: true }),
                hook: "autosuggest",
            }),
        ).rejects.toThrow('aria-selected="true"');
        await expect(
            runPattern("autosuggest", { root: makeAuto({ wrongVal: true }), hook: "autosuggest" }),
        ).rejects.toThrow("the input holds");
        await expect(
            runPattern("autosuggest", { root: makeAuto({ noPrevent: true }), hook: "autosuggest" }),
        ).rejects.toThrow("defaultPrevented");

        // tree-expand: pre-populated child, wrong aria-expanded, disconnected root re-query + lost
        const tree = mount(`<ul role="tree">
            <li role="treeitem" tabindex="-1">Parent
                <ul role="group"><li id="branch" role="treeitem" tabindex="0" aria-expanded="false">Branch<ul role="group"><li role="treeitem" tabindex="-1">Leaf</li></ul></li></ul>
            </li>
        </ul>`);
        const branch = tree.querySelector<HTMLElement>("#branch")!;
        await expect(
            runPattern("tree-expand", { root: branch, hook: "tree-list" }),
        ).rejects.toThrow("aria-expanded");

        // Disconnected root re-found via [data-pattern-branch]
        const tree2 = mount(`<ul role="tree">
            <li role="treeitem" tabindex="-1">Parent
                <ul role="group"><li id="branch2" role="treeitem" tabindex="0" aria-expanded="false">Branch</li></ul>
            </li>
        </ul>`);
        const branch2 = tree2.querySelector<HTMLElement>("#branch2")!;
        branch2.addEventListener("keydown", (event) => {
            if (
                event.defaultPrevented ||
                event.keyCode === 229 ||
                event.isComposing ||
                event.altKey
            )
                return;
            const replacement = branch2.cloneNode(true) as HTMLElement;
            replacement.setAttribute("aria-expanded", "false");
            branch2.replaceWith(replacement);
        });
        await expect(
            runPattern("tree-expand", { root: branch2, hook: "tree-list" }),
        ).rejects.toThrow("aria-expanded");

        // Disconnected root lost completely
        const tree3 = mount(`<ul role="tree">
            <li role="treeitem" tabindex="-1">Parent
                <ul role="group"><li id="branch3" role="treeitem" tabindex="0" aria-expanded="false">Branch</li></ul>
            </li>
        </ul>`);
        const branch3 = tree3.querySelector<HTMLElement>("#branch3")!;
        branch3.addEventListener("keydown", () => branch3.remove());
        await expect(
            runPattern("tree-expand", { root: branch3, hook: "tree-list" }),
        ).rejects.toThrow("lost");

        // picker-listbox: missing popup (aria-controls), wrong active, wrong data-active, wrong focus
        const pNoPopup = mount(
            '<div><button class="theme-picker-button" aria-haspopup="listbox" aria-expanded="false">Theme</button></div>',
        );
        await expect(
            runPattern("picker-listbox", { root: pNoPopup, hook: "theme-picker" }),
        ).rejects.toThrow("aria-controls must name it");

        const makePicker = (mode: "bad-active" | "bad-data-active" | "bad-focus") => {
            const root = mount(`<div>
                <button class="theme-picker-button" aria-haspopup="listbox" aria-expanded="false" aria-controls="pk-list">Theme</button>
                <ul id="pk-list" role="listbox" aria-label="Themes" tabindex="-1" hidden>
                    <li id="pk-0" role="option" aria-selected="true">Alpha</li>
                    <li id="pk-1" role="option" aria-selected="false">Beta</li>
                    <li id="pk-2" role="option" aria-selected="false">Gamma</li>
                </ul>
            </div>`);
            const btn = root.querySelector<HTMLButtonElement>(".theme-picker-button")!;
            const list = root.querySelector<HTMLElement>("#pk-list")!;
            const openPicker = () => {
                btn.setAttribute("aria-expanded", "true");
                list.hidden = false;
                if (mode === "bad-active") {
                    list.setAttribute("aria-activedescendant", "wrong");
                    list.focus();
                } else if (mode === "bad-data-active") {
                    list.setAttribute("aria-activedescendant", "pk-0");
                    list.focus();
                } else {
                    list.setAttribute("aria-activedescendant", "pk-0");
                    root.querySelector("#pk-0")!.setAttribute("data-active", "");
                    btn.focus();
                }
            };
            btn.addEventListener("click", openPicker);
            btn.addEventListener("keydown", openPicker);
            return root;
        };

        await expect(
            runPattern("picker-listbox", { root: makePicker("bad-active"), hook: "theme-picker" }),
        ).rejects.toThrow("aria-activedescendant");
        await expect(
            runPattern("picker-listbox", {
                root: makePicker("bad-data-active"),
                hook: "theme-picker",
            }),
        ).rejects.toThrow("data-active");
        await expect(
            runPattern("picker-listbox", { root: makePicker("bad-focus"), hook: "theme-picker" }),
        ).rejects.toThrow("focus is on");

        // L1018: focused element with no className (body)
        const noClsPicker = makePicker("bad-focus");
        const noClsBtn = noClsPicker.querySelector<HTMLButtonElement>(".theme-picker-button")!;
        noClsBtn.addEventListener("keydown", () => noClsBtn.blur());
        await expect(
            runPattern("picker-listbox", { root: noClsPicker, hook: "theme-picker" }),
        ).rejects.toThrow("focus is on BODY");

        // L225, L287, L765: focus leaves widget between step 0 check and step 1 press
        const desc = Object.getOwnPropertyDescriptor(Document.prototype, "activeElement")!;
        const withDropFocusAfter = async (readsBeforeDrop: number, fn: () => Promise<void>) => {
            let reads = 0;
            Object.defineProperty(document, "activeElement", {
                get() {
                    reads += 1;
                    return reads > readsBeforeDrop ? document.body : desc.get!.call(this);
                },
                configurable: true,
            });
            try {
                await fn();
            } finally {
                Object.defineProperty(document, "activeElement", desc);
            }
        };

        const rMenu = mount('<div role="menu" aria-label="Nav"></div>');
        const dRMenu = attachMenu(rMenu, "vertical");
        await withDropFocusAfter(1, async () => {
            await expect(runPattern("menu", { root: rMenu, hook: "menu" })).rejects.toThrow(
                "focus left the widget",
            );
        });
        dRMenu();

        const rSub = mount('<div role="menu" aria-label="Nav"></div>');
        const dRSub = attachMenu(rSub, "vertical");
        await withDropFocusAfter(1, async () => {
            await expect(runPattern("menu-submenu", { root: rSub, hook: "menu" })).rejects.toThrow(
                "focus left the widget",
            );
        });
        dRSub();

        const gBlur = buildGridActionsTable();
        await withDropFocusAfter(1, async () => {
            await expect(runPattern("grid", { root: gBlur.root, hook: "grid" })).rejects.toThrow(
                "focus left the grid",
            );
        });
        gBlur.detach();

        // L435, L696, L892: document.activeElement === null
        Object.defineProperty(document, "activeElement", {
            get: () => null,
            configurable: true,
        });
        try {
            const tpNull = mount(
                '<div class="tree-select"><button class="tree-select-trigger" role="combobox" aria-label="Choose" aria-haspopup="tree" aria-expanded="false"></button><div class="tree-select-panel" hidden></div></div>',
            );
            const dTpNull = attachTreePopup(tpNull);
            await expect(
                runPattern("tree-popup", { root: tpNull, hook: "tree-select" }),
            ).rejects.toThrow("focus");
            dTpNull();

            const dlgNull = mount(
                '<dialog aria-label="Info" aria-modal="true"><button>OK</button></dialog>',
            ) as HTMLDialogElement;
            let dReads = 0;
            Object.defineProperty(document, "activeElement", {
                get() {
                    dReads += 1;
                    // Return real activeElement during step 0 (open + focusInside), then null on step 1 (press Escape)
                    return dReads <= 2 ? desc.get!.call(this) : null;
                },
                configurable: true,
            });
            await expect(
                runPattern("dialog", {
                    root: dlgNull,
                    hook: "dialog",
                    open: () => dlgNull.showModal(),
                }),
            ).rejects.toThrow("focus");

            const treeNull = mount(`<ul role="tree">
                <li role="treeitem" tabindex="-1">Parent
                    <ul role="group"><li id="bn" role="treeitem" tabindex="0" aria-expanded="false">Branch</li></ul>
                </li>
            </ul>`);
            let tReads = 0;
            Object.defineProperty(document, "activeElement", {
                get() {
                    tReads += 1;
                    return tReads > 1 ? null : desc.get!.call(this);
                },
                configurable: true,
            });
            await expect(
                runPattern("tree-expand", {
                    root: treeNull.querySelector<HTMLElement>("#bn")!,
                    hook: "tree-list",
                }),
            ).rejects.toThrow("nothing has focus");
        } finally {
            if (desc) Object.defineProperty(document, "activeElement", desc);
            else delete (document as unknown as Record<string, unknown>).activeElement;
        }
    });
});
