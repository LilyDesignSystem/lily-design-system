// Pages for the browser tests (tasks.md P75-T1): each holds its overlay's open state, as a consumer does, and shows it in
// #state.
import { useState } from "react";
import ActionGroup from "../components/ActionGroup";
import AlertDialog from "../components/AlertDialog";
import ContextMenu from "../components/ContextMenu";
import ContextualHelp from "../components/ContextualHelp";
import Dialog from "../components/Dialog";
import Drawer from "../components/Drawer";
import DropdownMenu from "../components/DropdownMenu";
import Popover from "../components/Popover";
import Sheet from "../components/Sheet";
import SplitButton from "../components/SplitButton";

const State = ({ value }: { value: string }) => <output id="state">{value}</output>;

export function DialogPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                id="opener"
                onClick={() => setOpen(true)}
            >
                Open
            </button>
            <button
                type="button"
                id="behind"
            >
                Behind
            </button>
            <State value={open ? "open" : "closed"} />
            <Dialog
                label="Confirm"
                open={open}
                onChange={setOpen}
            >
                <p>Are you sure?</p>
                <button
                    type="button"
                    id="first"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    id="close"
                    onClick={() => setOpen(false)}
                >
                    Confirm
                </button>
            </Dialog>
        </>
    );
}

export function PopoverPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                id="trigger"
                {...{ command: "toggle-popover", commandfor: "info" }}
            >
                Toggle
            </button>
            <button
                type="button"
                id="outside"
                style={{ position: "fixed", insetBlockEnd: 0, insetInlineEnd: 0 }}
            >
                Outside
            </button>
            <button
                type="button"
                id="script-open"
                onClick={() => setOpen(true)}
            >
                Open by script
            </button>
            <State value={open ? "open" : "closed"} />
            <Popover
                id="info"
                label="Information"
                open={open}
                onChange={setOpen}
            >
                <button
                    type="button"
                    id="inside"
                >
                    Inside
                </button>
            </Popover>
        </>
    );
}

export function DropdownMenuPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <State value={open ? "open" : "closed"} />
            <DropdownMenu
                label="Actions"
                open={open}
                onChange={setOpen}
            >
                <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                >
                    Edit
                </button>
                <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                >
                    Copy
                </button>
                <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                >
                    Delete
                </button>
            </DropdownMenu>
        </>
    );
}

export function DrawerPage() {
    const [drawer, setDrawer] = useState(false);
    const [sheet, setSheet] = useState(false);
    return (
        <>
            <button
                type="button"
                id="open-drawer"
                onClick={() => setDrawer(true)}
            >
                Open drawer
            </button>
            <button
                type="button"
                id="open-sheet"
                onClick={() => setSheet(true)}
            >
                Open sheet
            </button>
            <button
                type="button"
                id="behind"
            >
                Behind
            </button>
            <State value={drawer ? "drawer" : sheet ? "sheet" : "closed"} />
            <Drawer
                label="Filters"
                open={drawer}
                onChange={setDrawer}
            >
                <button
                    type="button"
                    id="drawer-tip"
                    {...{ command: "toggle-popover", commandfor: "drawer-info" }}
                >
                    Tip
                </button>
                <Popover
                    id="drawer-info"
                    label="Tip"
                >
                    <button
                        type="button"
                        id="drawer-tip-inside"
                    >
                        Inside
                    </button>
                </Popover>
            </Drawer>
            <Sheet
                label="Details"
                open={sheet}
                onChange={setSheet}
            >
                <button
                    type="button"
                    id="sheet-first"
                >
                    First
                </button>
            </Sheet>
        </>
    );
}

export function AlertDialogPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                id="opener"
                onClick={() => setOpen(true)}
            >
                Delete
            </button>
            <State value={open ? "open" : "closed"} />
            <AlertDialog
                title="Delete the file?"
                description="This cannot be undone."
                open={open}
                onChange={setOpen}
            >
                <button
                    type="button"
                    id="cancel"
                    onClick={() => setOpen(false)}
                >
                    Cancel
                </button>
            </AlertDialog>
        </>
    );
}

export function ContextMenuPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                id="target"
                onContextMenu={(event) => {
                    event.preventDefault();
                    setOpen(true);
                }}
            >
                Record
            </button>
            <p id="outside">Outside</p>
            <State value={open ? "open" : "closed"} />
            <ContextMenu
                label="Record actions"
                open={open}
                onChange={setOpen}
            >
                <div
                    role="menuitem"
                    tabIndex={-1}
                >
                    Open
                </div>
                <div
                    role="menuitem"
                    tabIndex={-1}
                >
                    Rename
                </div>
                <div
                    role="menuitem"
                    tabIndex={-1}
                >
                    Delete
                </div>
            </ContextMenu>
        </>
    );
}

export function SplitButtonPage() {
    const [open, setOpen] = useState(false);
    const [chosen, setChosen] = useState("");
    return (
        <>
            <State value={open ? "open" : "closed"} />
            <output id="chosen">{chosen}</output>
            <SplitButton
                label="Save options"
                primaryLabel="Save"
                menuLabel="More save options"
                menuOpen={open}
                onChange={setOpen}
            >
                <div role="menu">
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => setChosen("draft")}
                    >
                        Save as draft
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => setChosen("copy")}
                    >
                        Save a copy
                    </button>
                </div>
            </SplitButton>
        </>
    );
}

export function ActionGroupPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <State value={open ? "open" : "closed"} />
            <ActionGroup
                label="Text"
                overflowLabel="More actions"
                overflowOpen={open}
                onChange={setOpen}
                overflow={
                    <button
                        type="button"
                        id="overflow-item"
                    >
                        Select all
                    </button>
                }
            >
                <button type="button">Cut</button>
                <button type="button">Copy</button>
                <button type="button">Paste</button>
            </ActionGroup>
        </>
    );
}

export function ContextualHelpPage() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <State value={open ? "open" : "closed"} />
            <ContextualHelp
                label="About NHS numbers"
                triggerLabel="?"
                expanded={open}
                onChange={setOpen}
            >
                <p>Your NHS number is on letters from your GP.</p>
            </ContextualHelp>
            <button
                type="button"
                id="outside"
                style={{ position: "fixed", insetBlockEnd: 0, insetInlineEnd: 0 }}
            >
                Outside
            </button>
        </>
    );
}
