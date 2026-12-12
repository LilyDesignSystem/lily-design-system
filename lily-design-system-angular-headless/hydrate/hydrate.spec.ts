// Hydration (tasks.md P75-T3): every component is rendered on the server with hydration on, as an Angular SSR app
// does, then the browser app is bootstrapped over that HTML with provideClientHydration. Angular checks each node it
// claims and reports a mismatch (NG05xx) to the ErrorHandler; a component also fails when any element the server
// rendered is gone afterwards. Two phases in plain Node: every server render first, with no `window` or `document`, as
// on a server; then a jsdom window is installed as the globals, as in a browser, and each component is hydrated.
import "@angular/compiler";
import {
    ApplicationRef,
    Component,
    destroyPlatform,
    ErrorHandler,
    provideZonelessChangeDetection,
    Type,
} from "@angular/core";
import { NgComponentOutlet } from "@angular/common";
import { bootstrapApplication, provideClientHydration } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { JSDOM } from "jsdom";
import * as lily from "../index";

type Inputs = Record<string, unknown>;

/** Required inputs that the name-based default below cannot guess (as in prerender/prerender.spec.ts). */
const INPUTS: Record<string, Inputs> = {
    BarcodeImage: { src: "a.png", alt: "x" },
    Collapsible: { summary: "x" },
    CurrencyInput: { currencyCode: "XTS" },
    HeatmapChartWithYearOfDays: { year: 2026, weekStart: 1 },
    InputWithMask: { mask: "##" },
    InternationalPatientSummary: {
        requiredHeadings: { medications: "x", allergies: "x", problems: "x" },
    },
    InternationalPatientSummarySection: { section: "allergies" },
    KbdShortcut: { keys: ["K"] },
    MiddleTruncation: { text: "x", ellipsis: "x" },
    OneTimePasswordInput: { length: 6 },
    PinInputDiv: { digitLabel: undefined },
    ScrollerVideo: { src: "a.mp4", alt: "x" },
    TextAreaInputWithCharacterCounter: { maxLength: 10, counterTemplate: "x" },
    // Read only in the browser, where its countdown starts, so the server render alone does not need it.
    TimerButton: { duration: 10 },
    VideoPlayer: { src: "a.mp4" },
    WheelPicker: { options: [{ value: "a", label: "A" }] },
};

const TEXT = /label|title|text|name|id$/i;

let current: { type: Type<unknown>; inputs: Inputs };

const OUTLET = `<ng-container *ngComponentOutlet="type; inputs: inputs" />`;

abstract class Outlet {
    readonly type = current.type;
    readonly inputs = current.inputs;
}

@Component({ selector: "app-root", imports: [NgComponentOutlet], template: OUTLET })
class Host extends Outlet {}

// A table part is an attribute component on the real element (`tr[lily-data-table-row]`), and the HTML parser drops a
// `<tr>` or `<td>` outside a table, so each is hosted inside the table structure it belongs in, as in an app.
@Component({
    selector: "app-root",
    imports: [NgComponentOutlet],
    template: `<table>${OUTLET}</table>`,
})
class InTable extends Outlet {}

@Component({
    selector: "app-root",
    imports: [NgComponentOutlet],
    template: `<table><tbody>${OUTLET}</tbody></table>`,
})
class InTbody extends Outlet {}

@Component({
    selector: "app-root",
    imports: [NgComponentOutlet],
    template: `<table><tbody><tr>${OUTLET}</tr></tbody></table>`,
})
class InTr extends Outlet {}

function hostFor(tag: string): Type<unknown> {
    if (tag === "thead" || tag === "tbody" || tag === "tfoot") return InTable;
    if (tag === "tr") return InTbody;
    if (tag === "td" || tag === "th") return InTr;
    return Host;
}

class Collect implements ErrorHandler {
    static errors: string[] = [];
    handleError(error: unknown) {
        Collect.errors.push(String((error as Error)?.message ?? error));
    }
}

const providers = () => [
    provideZonelessChangeDetection(),
    provideClientHydration(),
    { provide: ErrorHandler, useClass: Collect },
];

/** Install a jsdom window's globals (`window`, `document`, `Node`, …) on globalThis; returns their removal. */
function installWindow(window: JSDOM["window"]) {
    const added = Object.getOwnPropertyNames(window).filter(
        (key) => !(key in globalThis) || key === "window" || key === "document",
    );
    const saved = new Map(
        added.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
    );
    for (const key of added) {
        const value = (window as unknown as Record<string, unknown>)[key];
        Object.defineProperty(globalThis, key, {
            configurable: true,
            writable: true,
            value: typeof value === "function" && !/^[A-Z]/.test(key) ? value.bind(window) : value,
        });
    }
    return () => {
        for (const [key, descriptor] of saved) {
            if (descriptor) Object.defineProperty(globalThis, key, descriptor);
            else delete (globalThis as Record<string, unknown>)[key];
        }
    };
}

const components = Object.entries(lily).flatMap(([name, value]) => {
    const cmp = (value as { ɵcmp?: { inputs: Inputs; selectors: unknown[][] } } | undefined)?.ɵcmp;
    return cmp
        ? [
              {
                  name,
                  type: value as Type<unknown>,
                  inputs: Object.keys(cmp.inputs),
                  host: hostFor(String(cmp.selectors[0]?.[0] ?? "")),
              },
          ]
        : [];
});

async function serverRender(host: Type<unknown>, type: Type<unknown>, inputs: Inputs) {
    current = { type, inputs };
    Collect.errors = [];
    const html = await renderApplication(
        (context) =>
            bootstrapApplication(
                host,
                { providers: [...providers(), provideServerRendering()] },
                context,
            ),
        {
            document: "<!doctype html><html><head></head><body><app-root></app-root></body></html>",
            url: "/",
        },
    );
    destroyPlatform();
    return { html, errors: [...Collect.errors] };
}

async function hydrate(host: Type<unknown>, type: Type<unknown>, inputs: Inputs, html: string) {
    current = { type, inputs };
    Collect.errors = [];
    const parsed = new DOMParser().parseFromString(html, "text/html");
    document.head.replaceChildren(
        ...[...parsed.head.childNodes].map((n) => document.importNode(n, true)),
    );
    document.body.replaceChildren(
        ...[...parsed.body.childNodes].map((n) => document.importNode(n, true)),
    );
    const root = document.querySelector("app-root")!;
    const serverElements = [...root.querySelectorAll("*")];
    const app = await bootstrapApplication(host, { providers: providers() });
    await app.whenStable();
    const dropped = serverElements.filter((element) => !root.contains(element));
    app.destroy();
    destroyPlatform();
    return { errors: [...Collect.errors], dropped: dropped.map((e) => e.outerHTML.slice(0, 80)) };
}

describe("hydration", () => {
    beforeAll(() => {
        // Angular logs its development mode on every bootstrap.
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    it("finds the components", () => {
        expect(components.length).toBeGreaterThan(480);
    });

    it("hydrates every component without a mismatch", async () => {
        const rendered = [];
        for (const { name, type, inputs, host } of components) {
            const closed = {
                ...Object.fromEntries(inputs.filter((k) => TEXT.test(k)).map((k) => [k, "x"])),
                ...INPUTS[name],
            };
            rendered.push({
                name,
                type,
                host,
                inputs: closed,
                ...(await serverRender(host, type, closed)),
            });
        }
        expect(typeof document, "the server renders had no DOM").toBe("undefined");
        const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
            url: "http://localhost/",
            pretendToBeVisual: true,
        });
        const restore = installWindow(dom.window);
        const failures: Record<string, unknown> = {};
        try {
            for (const { name, type, host, inputs, html, errors: serverErrors } of rendered) {
                let result: { errors: string[]; dropped: string[] };
                try {
                    result = await hydrate(host, type, inputs, html);
                } catch (error) {
                    result = { errors: [String((error as Error)?.message ?? error)], dropped: [] };
                    destroyPlatform();
                }
                const { errors, dropped } = result;
                if (serverErrors.length || errors.length || dropped.length)
                    failures[name] = { serverErrors, errors: [...new Set(errors)], dropped };
            }
        } finally {
            restore();
            dom.window.close();
        }
        expect(failures).toEqual({});
    });
});
