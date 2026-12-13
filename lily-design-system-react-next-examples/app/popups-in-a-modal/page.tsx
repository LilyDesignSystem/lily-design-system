"use client";

// Popups opened inside a modal (tasks.md P76-T4), ported from the SvelteKit reference. A Dialog and a Drawer each hold a
// select, a combobox, a dropdown menu, a popover and a tooltip. Each popup opens and closes inside the modal: Escape
// closes the popup first and leaves the modal open with focus inside it; a second Escape closes the modal and focus
// returns to its opener. e2e/popups-in-a-modal.spec.ts checks it by keyboard and pointer. The date-time picker helper is
// not a dependency of this app, so it is not here; see tasks.md.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import Combobox from "@lily/Combobox";
import Dialog from "@lily/Dialog";
import Drawer from "@lily/Drawer";
import DropdownMenu from "@lily/DropdownMenu";
import MenuItem from "@lily/MenuItem";
import Popover from "@lily/Popover";
import Select from "@lily/Select";
import Tooltip from "@lily/Tooltip";

const CLINICS = ["Riverside Health Centre", "Hillview Surgery", "Harbour Clinic"];
type Place = "dialog" | "drawer";

// One modal's contents. Each modal keeps its own state, so the dialog and the drawer never share an open popup.
function Body({
    place,
    onChoose,
    onClose,
}: {
    place: Place;
    onChoose: (text: string) => void;
    onClose: () => void;
}) {
    const [time, setTime] = useState("09:00");
    const [clinic, setClinic] = useState("");
    const [clinicOpen, setClinicOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const [tipShown, setTipShown] = useState(false);
    const matches = CLINICS.filter((c) => c.toLowerCase().includes(clinic.toLowerCase()));
    return (
        <>
            <h2>Change your appointment</h2>
            <Select
                label="Time"
                value={time}
                onChange={setTime}
            >
                <option value="09:00">9:00</option>
                <option value="10:30">10:30</option>
                <option value="14:00">14:00</option>
            </Select>
            <Combobox
                label="Clinic"
                value={clinic}
                onChange={setClinic}
                open={clinicOpen}
                onOpenChange={setClinicOpen}
                onSelect={(value) => {
                    setClinic(value);
                    onChoose(`Clinic: ${value}`);
                }}
            >
                {matches.map((name) => (
                    <div
                        key={name}
                        role="option"
                        aria-selected="false"
                    >
                        {name}
                    </div>
                ))}
            </Combobox>
            <DropdownMenu
                label="More actions"
                open={menuOpen}
                onChange={setMenuOpen}
            >
                <MenuItem onClick={() => onChoose("Added to calendar")}>Add to calendar</MenuItem>
                <MenuItem onClick={() => onChoose("Directions shown")}>Show directions</MenuItem>
            </DropdownMenu>
            <Button
                aria-expanded={helpOpen}
                onClick={() => setHelpOpen(!helpOpen)}
            >
                Help with times
            </Button>
            <Popover
                label="Help with times"
                open={helpOpen}
                onChange={setHelpOpen}
            >
                <p>Morning times are kept for blood tests.</p>
            </Popover>
            <span
                role="group"
                aria-label="Save"
                onFocus={() => setTipShown(true)}
                onBlur={() => setTipShown(false)}
                onMouseEnter={() => setTipShown(true)}
                onMouseLeave={() => setTipShown(false)}
            >
                <Button aria-describedby={`${place}-save-tip`}>Save</Button>
                <Tooltip
                    id={`${place}-save-tip`}
                    label="Saves the new time and clinic"
                    visible={tipShown}
                />
            </span>
            <Button onClick={onClose}>Close</Button>
        </>
    );
}

export default function PopupsInAModal() {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [chosen, setChosen] = useState("");
    return (
        <>
            <main className="page-wrapper">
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
                    className="popups-in-a-modal-status"
                >
                    {chosen}
                </p>
            </main>
            <Dialog
                label="Change your appointment"
                open={dialogOpen}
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
                open={drawerOpen}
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
