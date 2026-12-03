// A tabbed interface, as an Alpine component: two tabs on the WAI-ARIA pattern, and in each panel an accordion of notifications whose
// buttons sit inside their headings, as the accordion pattern has them. e2e/tabbed-interface.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyTabbedInterface", () => ({
        tabs: [
            { id: "all", label: "All" },
            { id: "unread", label: "Unread" },
        ],
        notes: [
            {
                id: "welcome",
                title: "Welcome",
                kind: ["default", "Information"],
                body: "Thanks for signing up!",
                unread: false,
            },
            {
                id: "update",
                title: "Update available",
                kind: ["default", "Information"],
                body: "Version 2.0 is ready.",
                unread: true,
            },
            {
                id: "disk",
                title: "Disk space low",
                kind: ["warning", "Warning"],
                body: "Less than 10% remaining.",
                unread: true,
            },
            {
                id: "build",
                title: "Build failed",
                kind: ["error", "Error"],
                body: "CI pipeline error on main.",
                unread: true,
            },
        ],
        selected: 0,
        open: {},
        unread() {
            return this.notes.filter((n) => n.unread);
        },
        isOpen(tab, id) {
            return Boolean(this.open[`${tab}-${id}`]);
        },
        toggle(tab, id) {
            this.open[`${tab}-${id}`] = !this.isOpen(tab, id);
        },
        tabKey(e) {
            const n = this.tabs.length;
            const to = {
                ArrowRight: this.selected + 1,
                ArrowLeft: this.selected - 1,
                Home: 0,
                End: n - 1,
            }[e.key];
            if (to === undefined) return;
            e.preventDefault();
            this.selected = (to + n) % n;
            this.$nextTick(() =>
                document.getElementById(`tab-${this.tabs[this.selected].id}`).focus(),
            );
        },
    }));
