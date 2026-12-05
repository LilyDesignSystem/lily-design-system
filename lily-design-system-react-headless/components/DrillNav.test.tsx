import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";

import DrillNav from "./DrillNav";
import DrillList from "./DrillList";
import DrillListItem from "./DrillListItem";
import DrillButton from "./DrillButton";
import DrillBackButton from "./DrillBackButton";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

function Menu(props: {
    path?: string[];
    defaultPath?: string[];
    onChange?: (path: string[]) => void;
}) {
    return (
        <DrillNav
            label="Services"
            {...props}
        >
            <DrillList>
                <DrillListItem>
                    <a href="#urgent">Urgent care</a>
                </DrillListItem>
                <DrillListItem value="appointments">
                    <DrillButton>Appointments</DrillButton>
                    <DrillList
                        label="Appointments"
                        className="deeper"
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
    );
}

function Controlled() {
    const [path, setPath] = useState<string[]>([]);
    return (
        <>
            <Menu
                path={path}
                onChange={setPath}
            />
            <output>{path.join("/")}</output>
        </>
    );
}

describe("DrillNav", () => {
    test("shows one level at a time, with focus following", () => {
        const onChange = vi.fn();
        render(<Menu onChange={onChange} />);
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

    test("controlled: the level follows the path given back", async () => {
        render(<Controlled />);
        await act(async () => button("Appointments").click());
        expect(screen.getByRole("status").textContent).toBe("appointments");
        expect(document.activeElement).toBe(button("Back to all services"));
        expect(link("Urgent care")).toBeNull();
    });

    test("controlled: a path the parent keeps keeps the level", () => {
        render(<Menu path={[]} />);
        fireEvent.click(button("Appointments"));
        expect(link("All appointments")).toBeNull();
    });

    test("starts at defaultPath", () => {
        render(<Menu defaultPath={["appointments"]} />);
        expect(link("All appointments")).not.toBeNull();
        expect(document.activeElement).toBe(document.body);
    });
});
