import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { defineComponent } from "vue";

import DrillNav from "./DrillNav.vue";
import DrillList from "./DrillList.vue";
import DrillListItem from "./DrillListItem.vue";
import DrillButton from "./DrillButton.vue";
import DrillBackButton from "./DrillBackButton.vue";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

const Menu = defineComponent({
    components: { DrillNav, DrillList, DrillListItem, DrillButton, DrillBackButton },
    props: { path: { type: Array, default: undefined } },
    emits: ["update:path"],
    template: `
            <DrillNav label="Services" :path="path" @update:path="$emit('update:path', $event)">
                <DrillList>
                    <DrillListItem><a href="#urgent">Urgent care</a></DrillListItem>
                    <DrillListItem value="appointments">
                        <DrillButton>Appointments</DrillButton>
                        <DrillList label="Appointments" class="deeper" data-test="x">
                            <DrillListItem>
                                <DrillBackButton label="Back to all services">All services</DrillBackButton>
                            </DrillListItem>
                            <DrillListItem><a href="#all">All appointments</a></DrillListItem>
                        </DrillList>
                    </DrillListItem>
                </DrillList>
            </DrillNav>
    `,
});

describe("DrillNav", () => {
    test("shows one level at a time, with focus following", async () => {
        const { emitted } = render(Menu);
        expect(screen.getByRole("navigation", { name: "Services" }).className).toContain(
            "drill-nav",
        );
        expect(link("All appointments")).toBeNull();
        await fireEvent.click(button("Appointments"));
        expect(emitted()["update:path"]!.at(-1)).toEqual([["appointments"]]);
        expect(link("Urgent care")).toBeNull();
        expect(document.activeElement).toBe(button("Back to all services"));
        const deeper = document.querySelector(".drill-list.deeper")!;
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        expect(button("Back to all services").classList.contains("drill-back-button")).toBe(true);
        expect(button("Back to all services").getAttribute("type")).toBe("button");
        await fireEvent.click(button("Back to all services"));
        expect(emitted()["update:path"]!.at(-1)).toEqual([[]]);
        expect(document.activeElement).toBe(button("Appointments"));
    });

    test("follows the path prop, and stops listening when removed", async () => {
        const { rerender, unmount } = render(Menu, { props: { path: ["appointments"] } });
        expect(link("All appointments")).not.toBeNull();
        await rerender({ path: [] });
        expect(link("All appointments")).toBeNull();
        expect(() => unmount()).not.toThrow();
    });
});
