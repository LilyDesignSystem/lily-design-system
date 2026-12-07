// Rail navigation (tasks.md P70-T2), as an Alpine component: the search shared by the sidebar and the drawer, and the
// drawer closing when a link is followed. The rail itself is the plugin's lilyRailNav. e2e/rail-nav.spec.ts checks it.
import { attach } from "../../../lily-design-system-alpine-headless/tooltip-trigger.js";

export default (Alpine) =>
    Alpine.data("lilyRailNavDemo", () => {
        // Kept out of the reactive data, whose proxy would wrap the element.
        let drawer;
        return {
            query: "",
            // Looked up here, not with $refs: the sidebar's elements are inside the nested lilyRailNav, whose refs this
            // component cannot see.
            init() {
                drawer = this.$el.querySelector("dialog.drawer");
                attach(this.$el.querySelector("#sidebar-search-tooltip"), "sidebar-search-button");
            },
            matches(label) {
                return label.toLocaleLowerCase().includes(this.query.toLocaleLowerCase());
            },
            // A link opened in a new tab or window leaves the drawer as it is.
            leave(event) {
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey && drawer.open)
                    drawer.close();
            },
        };
    });
