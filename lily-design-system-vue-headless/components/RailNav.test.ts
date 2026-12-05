import { cleanup, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, ref } from "vue";
import { afterEach, describe, expect, test } from "vitest";

import RailLink from "./RailLink.vue";
import RailNav from "./RailNav.vue";

afterEach(cleanup);

const nav = () => screen.getByRole("navigation", { name: "Main" });
const shown = () =>
    Array.from(document.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"))
        .filter((el) => !el.hidden)
        .map((el) => el.textContent?.trim());

const host = (start = true, collapsible = true) =>
    defineComponent({
        components: { RailNav, RailLink },
        setup: () => ({ expanded: ref(start), collapsible }),
        template: `
            <RailNav label="Main" expand-label="Expand navigation" collapse-label="Collapse navigation"
                v-model:expanded="expanded" :collapsible="collapsible">
                <template #icon>M</template>
                <ul>
                    <li><RailLink href="/roadmaps" label="Roadmaps" initials="Ro" current /></li>
                    <li><RailLink href="/reports" label="Reports"><template #icon>R</template></RailLink></li>
                </ul>
            </RailNav>
            <button type="button" @click="expanded = true">Search</button>`,
    });

describe("RailNav", () => {
    test("folds and expands with focus kept, renaming the button", async () => {
        const user = userEvent.setup();
        render(host());
        expect(nav().getAttribute("data-state")).toBe("expanded");
        const button = screen.getByRole("button", { name: "Collapse navigation" });
        await user.tab();
        await user.keyboard("{Enter}");
        expect(nav().getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
    });

    test("the application can set the state", async () => {
        const user = userEvent.setup();
        render(host(false));
        expect(nav().getAttribute("data-state")).toBe("compact");
        await user.click(screen.getByRole("button", { name: "Search" }));
        expect(nav().getAttribute("data-state")).toBe("expanded");
    });

    test("without collapsible there is no fold button", () => {
        render(host(true, false));
        expect(screen.queryByRole("button", { name: "Collapse navigation" })).toBeNull();
    });

    test("compact: links keep their names and reveal them on focus; Escape hides", async () => {
        const user = userEvent.setup();
        render(host(false));
        screen.getByRole("link", { name: "Roadmaps" }).focus();
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "Reports" }));
        expect(shown()).toEqual(["Reports"]);
        await user.keyboard("{Escape}");
        expect(shown()).toEqual([]);
    });
});
