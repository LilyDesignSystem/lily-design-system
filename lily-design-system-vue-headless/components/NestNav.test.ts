import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { defineComponent } from "vue";

import NestNav from "./NestNav.vue";
import NestList from "./NestList.vue";
import NestListItem from "./NestListItem.vue";
import NestButton from "./NestButton.vue";
import NestBackButton from "./NestBackButton.vue";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

const Menu = defineComponent({
    components: { NestNav, NestList, NestListItem, NestButton, NestBackButton },
    props: { path: { type: Array, default: undefined } },
    emits: ["update:path"],
    template: `
            <NestNav label="Services" :path="path" @update:path="$emit('update:path', $event)">
                <NestList>
                    <NestListItem><a href="#urgent">Urgent care</a></NestListItem>
                    <NestListItem value="appointments">
                        <NestButton>Appointments</NestButton>
                        <NestList label="Appointments" class="deeper" data-test="x">
                            <NestListItem>
                                <NestBackButton label="Back to all services">All services</NestBackButton>
                            </NestListItem>
                            <NestListItem><a href="#all">All appointments</a></NestListItem>
                        </NestList>
                    </NestListItem>
                </NestList>
            </NestNav>
    `,
});

describe("NestNav", () => {
    test("shows one level at a time, with focus following", async () => {
        const { emitted } = render(Menu);
        expect(screen.getByRole("navigation", { name: "Services" }).className).toContain(
            "nest-nav",
        );
        expect(link("All appointments")).toBeNull();
        await fireEvent.click(button("Appointments"));
        expect(emitted()["update:path"]!.at(-1)).toEqual([["appointments"]]);
        expect(link("Urgent care")).toBeNull();
        expect(document.activeElement).toBe(button("Back to all services"));
        const deeper = document.querySelector(".nest-list.deeper")!;
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        expect(button("Back to all services").classList.contains("nest-back-button")).toBe(true);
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
