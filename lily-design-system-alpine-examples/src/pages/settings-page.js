// The settings page: switches that report their state through aria-checked, a language select, a font-size radio group, and a
// Save that confirms in a status message. Nothing leaves the page. e2e/settings-page.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilySettings", () => ({
        settings: { dark: false, language: "en", fontSize: "medium", push: true, digest: true },
        saved: "",
        init() {
            // A change after a save makes the confirmation out of date, so it goes.
            this.$watch("settings", () => (this.saved = ""), { deep: true });
        },
        save() {
            this.saved = "Settings saved.";
        },
    }));
