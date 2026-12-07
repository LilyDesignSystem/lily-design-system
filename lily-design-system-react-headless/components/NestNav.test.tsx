import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";

import NestNav from "./NestNav";
import NestList from "./NestList";
import NestListItem from "./NestListItem";
import NestButton from "./NestButton";
import NestBackButton from "./NestBackButton";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

function Menu(props: {
    path?: string[];
    defaultPath?: string[];
    onChange?: (path: string[]) => void;
}) {
    return (
        <NestNav
            label="Services"
            {...props}
        >
            <NestList>
                <NestListItem>
                    <a href="#urgent">Urgent care</a>
                </NestListItem>
                <NestListItem value="appointments">
                    <NestButton>Appointments</NestButton>
                    <NestList
                        label="Appointments"
                        className="deeper"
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

describe("NestNav", () => {
    test("shows one level at a time, with focus following", () => {
        const onChange = vi.fn();
        render(<Menu onChange={onChange} />);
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
