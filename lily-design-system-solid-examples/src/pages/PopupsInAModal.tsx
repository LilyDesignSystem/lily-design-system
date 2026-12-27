import type { JSX } from "@solidjs/web";
import { For, createSignal } from "solid-js";
import {
    BackLink,
    Button,
    Combobox,
    Dialog,
    Drawer,
    DropdownMenu,
    MenuItem,
    Popover,
    Select,
    Tooltip,
} from "@lilydesignsystem/solid-headless";

// Popups inside a modal (tasks.md P76-T4), ported from the SvelteKit reference as in the React app. A Dialog and a Drawer
// each hold a select, a combobox, a dropdown menu, a popover and a tooltip. Each popup opens and closes inside the modal:
// Escape closes the popup first and leaves the modal open with focus inside it; a second Escape closes the modal and focus
// returns to its opener. e2e/popups-in-a-modal.spec.ts checks it by keyboard and pointer. The date-time picker helper is
// not a dependency of this app, so it is not here; see tasks.md.

const CLINICS = ["Riverside Health Centre", "Hillview Surgery", "Harbour Clinic"];
type Place = "dialog" | "drawer";

// One modal's contents. Each modal keeps its own state, so the dialog and the drawer never share an open popup.
function Body(props: { place: Place; onChoose: (text: string) => void; onClose: () => void }) {
    const [time, setTime] = createSignal("09:00");
    const [clinic, setClinic] = createSignal("");
    const [clinicOpen, setClinicOpen] = createSignal(false);
    const [menuOpen, setMenuOpen] = createSignal(false);
    const [helpOpen, setHelpOpen] = createSignal(false);
    const [tipShown, setTipShown] = createSignal(false);
    const matches = () => CLINICS.filter((c) => c.toLowerCase().includes(clinic().toLowerCase()));
    const saveTip = () => `${props.place}-save-tip`;
    return (
        <>
            <h2>Change your appointment</h2>
            <Select
                label="Time"
                value={time()}
                onChange={setTime}
            >
                <option value="09:00">9:00</option>
                <option value="10:30">10:30</option>
                <option value="14:00">14:00</option>
            </Select>
            <Combobox
                label="Clinic"
                value={clinic()}
                onChange={setClinic}
                open={clinicOpen()}
                onOpenChange={setClinicOpen}
                onSelect={(value) => {
                    setClinic(value);
                    props.onChoose(`Clinic: ${value}`);
                }}
            >
                <For each={matches()}>
                    {(name) => (
                        <div
                            role="option"
                            aria-selected="false"
                        >
                            {name}
                        </div>
                    )}
                </For>
            </Combobox>
            <DropdownMenu
                label="More actions"
                open={menuOpen()}
                onChange={setMenuOpen}
            >
                <MenuItem onClick={() => props.onChoose("Added to calendar")}>
                    Add to calendar
                </MenuItem>
                <MenuItem onClick={() => props.onChoose("Directions shown")}>
                    Show directions
                </MenuItem>
            </DropdownMenu>
            <Button
                aria-expanded={helpOpen()}
                onClick={() => setHelpOpen(!helpOpen())}
            >
                Help with times
            </Button>
            <Popover
                label="Help with times"
                open={helpOpen()}
                onChange={setHelpOpen}
            >
                <p>Morning times are kept for blood tests.</p>
            </Popover>
            {/* focusin and focusout: unlike focus and blur, they reach the wrapper from the button inside */}
            <span
                role="group"
                aria-label="Save"
                onFocusIn={() => setTipShown(true)}
                onFocusOut={() => setTipShown(false)}
                onMouseEnter={() => setTipShown(true)}
                onMouseLeave={() => setTipShown(false)}
            >
                <Button aria-describedby={saveTip()}>Save</Button>
                <Tooltip
                    id={saveTip()}
                    label="Saves the new time and clinic"
                    visible={tipShown()}
                />
            </span>
            <Button onClick={() => props.onClose()}>Close</Button>
        </>
    );
}

export default function PopupsInAModal(): JSX.Element {
    const [dialogOpen, setDialogOpen] = createSignal(false);
    const [drawerOpen, setDrawerOpen] = createSignal(false);
    const [chosen, setChosen] = createSignal("");
    return (
        <>
            <main class="page-wrapper">
                <BackLink href="/">Back to examples</BackLink>
                <h1>Popups inside a modal</h1>
                <p>
                    Change an appointment in a dialog or a drawer. Each list, menu and note opens
                    inside it; Escape closes the list or menu first, and a second Escape closes the
                    dialog or drawer.
                </p>
                <Button onClick={() => setDialogOpen(true)}>Change in a dialog</Button>
                <Button onClick={() => setDrawerOpen(true)}>Change in a drawer</Button>
                <p
                    role="status"
                    class="popups-in-a-modal-status"
                >
                    {chosen()}
                </p>
            </main>
            <Dialog
                label="Change your appointment"
                open={dialogOpen()}
                onChange={setDialogOpen}
            >
                <Body
                    place="dialog"
                    onChoose={setChosen}
                    onClose={() => setDialogOpen(false)}
                />
            </Dialog>
            <Drawer
                label="Change your appointment"
                open={drawerOpen()}
                onChange={setDrawerOpen}
                side="right"
            >
                <Body
                    place="drawer"
                    onChoose={setChosen}
                    onClose={() => setDrawerOpen(false)}
                />
            </Drawer>
        </>
    );
}
