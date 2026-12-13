<script setup lang="ts">
// Popups opened inside a modal (tasks.md P76-T4), ported from the SvelteKit reference. A Dialog and a Drawer each hold a
// select, a combobox, a dropdown menu, a popover and a tooltip. Each popup opens and closes inside the modal: Escape
// closes the popup first and leaves the modal open with focus inside it; a second Escape closes the modal and focus
// returns to its opener. e2e/popups-in-a-modal.spec.ts checks it by keyboard and pointer. The date-time picker helper is
// not a dependency of this app, so it is not here; see tasks.md.
import { reactive, ref } from "vue";

type Place = "dialog" | "drawer";
const clinics = ["Riverside Health Centre", "Hillview Surgery", "Harbour Clinic"];
const both = <T,>(value: T) => reactive<Record<Place, T>>({ dialog: value, drawer: value });
const open = both(false);
const time = both("09:00");
const clinic = both("");
const clinicOpen = both(false);
const menuOpen = both(false);
const helpOpen = both(false);
const tipShown = both(false);
const chosen = ref("");

const matches = (place: Place) =>
    clinics.filter((c) => c.toLowerCase().includes(clinic[place].toLowerCase()));
</script>

<template>
    <div>
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Popups inside a modal</h1>
            <p>
                Change an appointment in a dialog or a drawer. Each list, menu and note opens inside
                it; Escape closes the list or menu first, and a second Escape closes the dialog or
                drawer.
            </p>
            <Button @click="open.dialog = true">Change in a dialog</Button>
            <Button @click="open.drawer = true">Change in a drawer</Button>
            <p
                role="status"
                class="popups-in-a-modal-status"
            >
                {{ chosen }}
            </p>
        </main>
        <Dialog
            v-model:open="open.dialog"
            label="Change your appointment"
        >
            <h2>Change your appointment</h2>
            <Select
                v-model="time.dialog"
                label="Time"
            >
                <option value="09:00">9:00</option>
                <option value="10:30">10:30</option>
                <option value="14:00">14:00</option>
            </Select>
            <Combobox
                v-model="clinic.dialog"
                v-model:open="clinicOpen.dialog"
                label="Clinic"
                @select="(value: string) => (chosen = `Clinic: ${value}`)"
            >
                <div
                    v-for="name in matches('dialog')"
                    :key="name"
                    role="option"
                    aria-selected="false"
                >
                    {{ name }}
                </div>
            </Combobox>
            <DropdownMenu
                v-model:open="menuOpen.dialog"
                label="More actions"
            >
                <MenuItem @click="chosen = 'Added to calendar'">Add to calendar</MenuItem>
                <MenuItem @click="chosen = 'Directions shown'">Show directions</MenuItem>
            </DropdownMenu>
            <Button
                :aria-expanded="helpOpen.dialog"
                @click="helpOpen.dialog = !helpOpen.dialog"
            >
                Help with times
            </Button>
            <Popover
                v-model:open="helpOpen.dialog"
                label="Help with times"
            >
                <p>Morning times are kept for blood tests.</p>
            </Popover>
            <span
                role="group"
                aria-label="Save"
                @focusin="tipShown.dialog = true"
                @focusout="tipShown.dialog = false"
                @mouseenter="tipShown.dialog = true"
                @mouseleave="tipShown.dialog = false"
            >
                <Button aria-describedby="dialog-save-tip">Save</Button>
                <Tooltip
                    id="dialog-save-tip"
                    v-model:visible="tipShown.dialog"
                    label="Saves the new time and clinic"
                />
            </span>
            <Button @click="open.dialog = false">Close</Button>
        </Dialog>
        <Drawer
            v-model:open="open.drawer"
            label="Change your appointment"
            side="right"
        >
            <h2>Change your appointment</h2>
            <Select
                v-model="time.drawer"
                label="Time"
            >
                <option value="09:00">9:00</option>
                <option value="10:30">10:30</option>
                <option value="14:00">14:00</option>
            </Select>
            <Combobox
                v-model="clinic.drawer"
                v-model:open="clinicOpen.drawer"
                label="Clinic"
                @select="(value: string) => (chosen = `Clinic: ${value}`)"
            >
                <div
                    v-for="name in matches('drawer')"
                    :key="name"
                    role="option"
                    aria-selected="false"
                >
                    {{ name }}
                </div>
            </Combobox>
            <DropdownMenu
                v-model:open="menuOpen.drawer"
                label="More actions"
            >
                <MenuItem @click="chosen = 'Added to calendar'">Add to calendar</MenuItem>
                <MenuItem @click="chosen = 'Directions shown'">Show directions</MenuItem>
            </DropdownMenu>
            <Button
                :aria-expanded="helpOpen.drawer"
                @click="helpOpen.drawer = !helpOpen.drawer"
            >
                Help with times
            </Button>
            <Popover
                v-model:open="helpOpen.drawer"
                label="Help with times"
            >
                <p>Morning times are kept for blood tests.</p>
            </Popover>
            <span
                role="group"
                aria-label="Save"
                @focusin="tipShown.drawer = true"
                @focusout="tipShown.drawer = false"
                @mouseenter="tipShown.drawer = true"
                @mouseleave="tipShown.drawer = false"
            >
                <Button aria-describedby="drawer-save-tip">Save</Button>
                <Tooltip
                    id="drawer-save-tip"
                    v-model:visible="tipShown.drawer"
                    label="Saves the new time and clinic"
                />
            </span>
            <Button @click="open.drawer = false">Close</Button>
        </Drawer>
    </div>
</template>
