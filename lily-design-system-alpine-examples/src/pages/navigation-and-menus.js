// Navigation and menus, as an Alpine component: a navigation menu, a menu bar and a toolbar following the WAI-ARIA Authoring
// Practices keyboard patterns, and a disclosure for the mobile menu. The menus are popovers (popover="auto"), their open state synced
// from the toggle event. Choosing an item only says so. e2e/navigation-and-menus.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyNavigationAndMenus", () => ({
        menus: [
            { name: "File", items: ["New document", "Open…", "Save", "Export as PDF"] },
            { name: "Edit", items: ["Undo", "Redo", "Cut", "Copy", "Paste"] },
            { name: "View" },
            { name: "Help" },
        ],
        tools: [
            { name: "Bold", kind: "toggle" },
            { name: "Italic", kind: "toggle" },
            { name: "Underline", kind: "toggle" },
            { name: "Strikethrough", disabled: true },
            { name: "Align left", kind: "align" },
            { name: "Align centre", kind: "align" },
            { name: "Align right", kind: "align" },
        ],
        active: 0,
        open: null,
        chosen: "",
        tool: 0,
        pressed: {},
        align: "Align left",
        mobileOpen: false,
        bar(i) {
            return document.getElementById(`menubar-${i}`);
        },
        menuItems(i) {
            return [...document.getElementById(`menu-${i}`).querySelectorAll("[role=menuitem]")];
        },
        openMenu(i, focusLast = false) {
            const menu = document.getElementById(`menu-${i}`);
            if (!menu) return;
            if (!menu.matches(":popover-open")) menu.showPopover();
            this.open = i;
            const items = this.menuItems(i);
            (focusLast ? items[items.length - 1] : items[0]).focus();
        },
        closeMenu(returnFocus = true) {
            const i = this.open;
            if (i === null) return;
            const menu = document.getElementById(`menu-${i}`);
            if (menu?.matches(":popover-open")) menu.hidePopover();
            this.open = null;
            if (returnFocus) this.bar(i).focus();
        },
        toggle(i) {
            this.active = i;
            if (this.open === i) this.closeMenu();
            else {
                this.closeMenu(false);
                this.openMenu(i);
            }
        },
        // A popover closed by a click outside or by the browser's own Escape reports it here.
        syncToggle(event, i) {
            if (event.newState === "closed" && this.open === i) this.open = null;
        },
        moveBar(to) {
            const n = this.menus.length;
            this.active = (to + n) % n;
            this.bar(this.active).focus();
        },
        barKey(e) {
            const keys = {
                ArrowRight: () => this.moveBar(this.active + 1),
                ArrowLeft: () => this.moveBar(this.active - 1),
                Home: () => this.moveBar(0),
                End: () => this.moveBar(this.menus.length - 1),
            };
            if (keys[e.key]) {
                e.preventDefault();
                keys[e.key]();
            } else if (
                ["ArrowDown", "Enter", " "].includes(e.key) &&
                this.menus[this.active].items
            ) {
                e.preventDefault();
                this.openMenu(this.active);
            } else if (e.key === "ArrowUp" && this.menus[this.active].items) {
                e.preventDefault();
                this.openMenu(this.active, true);
            }
        },
        menuKey(e, i) {
            const items = this.menuItems(i);
            const at = items.indexOf(document.activeElement);
            const go = (n) => items[(n + items.length) % items.length].focus();
            if (e.key === "ArrowDown") go(at + 1);
            else if (e.key === "ArrowUp") go(at - 1);
            else if (e.key === "Home") go(0);
            else if (e.key === "End") go(items.length - 1);
            else if (e.key === "Escape") this.closeMenu();
            else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                // Left and Right move to the next menu bar item, opening its menu if it has one.
                this.closeMenu(false);
                this.moveBar(this.active + (e.key === "ArrowRight" ? 1 : -1));
                if (this.menus[this.active].items) this.openMenu(this.active);
            } else if (e.key === "Tab") this.closeMenu(false);
            else return;
            if (e.key !== "Tab") {
                e.preventDefault();
                e.stopPropagation();
            }
        },
        choose(item) {
            this.closeMenu();
            this.chosen = `Chose ${item} (nothing happens in this example).`;
        },
        isPressed(t) {
            return t.kind === "align" ? this.align === t.name : Boolean(this.pressed[t.name]);
        },
        press(t) {
            if (t.disabled) return;
            if (t.kind === "align") this.align = t.name;
            else this.pressed[t.name] = !this.pressed[t.name];
        },
        toolKey(e) {
            const n = this.tools.length;
            const to = { ArrowRight: this.tool + 1, ArrowLeft: this.tool - 1, Home: 0, End: n - 1 }[
                e.key
            ];
            if (to === undefined) return;
            e.preventDefault();
            this.tool = (to + n) % n;
            e.currentTarget.querySelectorAll("button")[this.tool].focus();
        },
    }));
