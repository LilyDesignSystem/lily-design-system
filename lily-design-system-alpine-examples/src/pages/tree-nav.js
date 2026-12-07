// Tree navigation (tasks.md P70-T2), as an Alpine component spread over the plugin's lilyTree, which has the keys.
// Enter and Space click the item; here that follows the item's own link rather than opening a branch (the arrows and the
// toggle do that), and the followed page becomes the current one and the tree's one Tab stop.
// e2e/tree-nav.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyTreeNavDemo", () => ({
        labels: {
            "getting-started": "Getting started",
            registering: "Registering",
            "first-appointment": "Your first appointment",
            clinics: "Clinics",
            physiotherapy: "Physiotherapy",
            referrals: "Referrals",
            exercises: "Exercises at home",
            dietetics: "Dietetics",
            accessibility: "Accessibility",
            "contact-us": "Contact us",
        },
        page: "first-appointment",
        // The current page is the Tab stop when the tree is first reached.
        current: "first-appointment",
        activate(id) {
            this.itemFor(id).querySelector(":scope > .tree-link").click();
        },
        follow(id) {
            this.page = id;
            this.current = id;
        },
        trail() {
            return this.pathOf(this.page)
                .map((id) => this.labels[id])
                .join(" › ");
        },
    }));
