import { fireEvent, render, screen } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import NestNav from "./NestNav";
import NestList from "./NestList";
import NestListItem from "./NestListItem";
import NestButton from "./NestButton";
import NestBackButton from "./NestBackButton";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

describe("NestNav", () => {
    test("shows one level at a time, with focus following", () => {
        const onChange = vi.fn();
        render(() => (
            <NestNav
                label="Services"
                onChange={onChange}
            >
                <NestList>
                    <NestListItem>
                        <a href="#urgent">Urgent care</a>
                    </NestListItem>
                    <NestListItem value="appointments">
                        <NestButton>Appointments</NestButton>
                        <NestList
                            label="Appointments"
                            class="deeper"
                            data-test="x"
                        >
                            <NestListItem>
                                <NestBackButton label="Back to all services">
                                    All services
                                </NestBackButton>
                            </NestListItem>
                            <NestListItem>
                                <a href="#all">All appointments</a>
                            </NestListItem>
                        </NestList>
                    </NestListItem>
                </NestList>
            </NestNav>
        ));
        flush();
        expect(screen.getByRole("navigation", { name: "Services" }).className).toContain(
            "nest-nav",
        );
        expect(link("All appointments")).toBeNull();
        fireEvent.click(button("Appointments"));
        expect(onChange).toHaveBeenLastCalledWith(["appointments"]);
        expect(link("Urgent care")).toBeNull();
        expect(document.activeElement).toBe(button("Back to all services"));
        const deeper = document.querySelector(".nest-list.deeper")!;
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        expect(button("Back to all services").classList.contains("nest-back-button")).toBe(true);
        expect(button("Back to all services").getAttribute("type")).toBe("button");
        fireEvent.click(button("Back to all services"));
        expect(onChange).toHaveBeenLastCalledWith([]);
        expect(document.activeElement).toBe(button("Appointments"));
    });

    test("follows the path prop", () => {
        const [path, setPath] = createSignal<string[]>(["appointments"]);
        render(() => (
            <NestNav
                label="Services"
                path={path()}
            >
                <NestList>
                    <NestListItem>
                        <a href="#urgent">Urgent care</a>
                    </NestListItem>
                    <NestListItem value="appointments">
                        <NestButton>Appointments</NestButton>
                        <NestList
                            label="Appointments"
                            class="deeper"
                            data-test="x"
                        >
                            <NestListItem>
                                <NestBackButton label="Back to all services">
                                    All services
                                </NestBackButton>
                            </NestListItem>
                            <NestListItem>
                                <a href="#all">All appointments</a>
                            </NestListItem>
                        </NestList>
                    </NestListItem>
                </NestList>
            </NestNav>
        ));
        flush();
        expect(link("All appointments")).not.toBeNull();
        setPath([]);
        flush();
        expect(link("All appointments")).toBeNull();
    });
});
