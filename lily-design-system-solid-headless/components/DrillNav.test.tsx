import { fireEvent, render, screen } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import DrillNav from "./DrillNav";
import DrillList from "./DrillList";
import DrillListItem from "./DrillListItem";
import DrillButton from "./DrillButton";
import DrillBackButton from "./DrillBackButton";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

describe("DrillNav", () => {
    test("shows one level at a time, with focus following", () => {
        const onChange = vi.fn();
        render(() => (
            <DrillNav
                label="Services"
                onChange={onChange}
            >
                <DrillList>
                    <DrillListItem>
                        <a href="#urgent">Urgent care</a>
                    </DrillListItem>
                    <DrillListItem value="appointments">
                        <DrillButton>Appointments</DrillButton>
                        <DrillList
                            label="Appointments"
                            class="deeper"
                            data-test="x"
                        >
                            <DrillListItem>
                                <DrillBackButton label="Back to all services">
                                    All services
                                </DrillBackButton>
                            </DrillListItem>
                            <DrillListItem>
                                <a href="#all">All appointments</a>
                            </DrillListItem>
                        </DrillList>
                    </DrillListItem>
                </DrillList>
            </DrillNav>
        ));
        flush();
        expect(screen.getByRole("navigation", { name: "Services" }).className).toContain(
            "drill-nav",
        );
        expect(link("All appointments")).toBeNull();
        fireEvent.click(button("Appointments"));
        expect(onChange).toHaveBeenLastCalledWith(["appointments"]);
        expect(link("Urgent care")).toBeNull();
        expect(document.activeElement).toBe(button("Back to all services"));
        const deeper = document.querySelector(".drill-list.deeper")!;
        expect(deeper.getAttribute("aria-label")).toBe("Appointments");
        expect(deeper.getAttribute("data-test")).toBe("x");
        expect(button("Back to all services").classList.contains("drill-back-button")).toBe(true);
        expect(button("Back to all services").getAttribute("type")).toBe("button");
        fireEvent.click(button("Back to all services"));
        expect(onChange).toHaveBeenLastCalledWith([]);
        expect(document.activeElement).toBe(button("Appointments"));
    });

    test("follows the path prop", () => {
        const [path, setPath] = createSignal<string[]>(["appointments"]);
        render(() => (
            <DrillNav
                label="Services"
                path={path()}
            >
                <DrillList>
                    <DrillListItem>
                        <a href="#urgent">Urgent care</a>
                    </DrillListItem>
                    <DrillListItem value="appointments">
                        <DrillButton>Appointments</DrillButton>
                        <DrillList
                            label="Appointments"
                            class="deeper"
                            data-test="x"
                        >
                            <DrillListItem>
                                <DrillBackButton label="Back to all services">
                                    All services
                                </DrillBackButton>
                            </DrillListItem>
                            <DrillListItem>
                                <a href="#all">All appointments</a>
                            </DrillListItem>
                        </DrillList>
                    </DrillListItem>
                </DrillList>
            </DrillNav>
        ));
        flush();
        expect(link("All appointments")).not.toBeNull();
        setPath([]);
        flush();
        expect(link("All appointments")).toBeNull();
    });
});
