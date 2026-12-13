// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, autoInit, showDecision } from "./cookie-banner";

const markup = (
    attrs = "",
    hide = true,
) => `<section class="cookie-banner" aria-label="Cookies" ${attrs}>
  <div class="cookie-banner-question"><p>Q</p><a href="/cookies">Read more</a><button type="button" class="more">More</button>
    <div class="cookie-banner-actions"><button type="button" class="cookie-banner-accept">Accept</button><button type="button" class="cookie-banner-reject">Reject</button></div>
  </div>
  <div class="cookie-banner-accepted" tabindex="-1">A</div>
  <div class="cookie-banner-rejected" tabindex="-1">R</div>
  ${hide ? '<button type="button" class="cookie-banner-hide">Hide</button>' : ""}
</section>`;

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

afterEach(() => {
    document.body.innerHTML = "";
});

describe("attach", () => {
    test("starts on the question, with the confirmations and hide button hidden", () => {
        document.body.innerHTML = markup();
        attach($(".cookie-banner"));
        expect($(".cookie-banner-question").hidden).toBe(false);
        expect($(".cookie-banner-accepted").hidden).toBe(true);
        expect($(".cookie-banner-rejected").hidden).toBe(true);
        expect($(".cookie-banner-hide").hidden).toBe(true);
        expect($(".cookie-banner").hasAttribute("data-decision")).toBe(false);
    });

    for (const [button, decision] of [
        ["accept", "accepted"],
        ["reject", "rejected"],
    ] as const) {
        test(`${button} records ${decision}, reports it, and shows and focuses its confirmation`, () => {
            document.body.innerHTML = markup();
            const order: string[] = [];
            const section = $(".cookie-banner");
            attach(section, { onDecision: (d) => order.push("onDecision " + d) });
            document.body.addEventListener("decision", (e) =>
                order.push("event " + (e as CustomEvent).detail),
            );
            $(`.cookie-banner-${button}`).click();
            expect(order).toEqual([`onDecision ${decision}`, `event ${decision}`]);
            expect(section.getAttribute("data-decision")).toBe(decision);
            expect($(".cookie-banner-question").hidden).toBe(true);
            expect($(`.cookie-banner-${decision}`).hidden).toBe(false);
            expect(document.activeElement).toBe($(`.cookie-banner-${decision}`));
            expect($(".cookie-banner-hide").hidden).toBe(false);
        });
    }

    test("a server-rendered decision shows its confirmation; an unknown one shows the question", () => {
        document.body.innerHTML = markup('data-decision="rejected"');
        attach($(".cookie-banner"));
        expect($(".cookie-banner-rejected").hidden).toBe(false);
        expect($(".cookie-banner-question").hidden).toBe(true);
        document.body.innerHTML = markup('data-decision="maybe"');
        attach($(".cookie-banner"));
        expect($(".cookie-banner-question").hidden).toBe(false);
        expect($(".cookie-banner").hasAttribute("data-decision")).toBe(false);
    });

    test("hide hides the banner; other clicks do nothing; destroy stops it", () => {
        document.body.innerHTML = markup() + '<button id="outside">x</button>';
        const section = $(".cookie-banner");
        const onDecision = vi.fn();
        const wired = attach(section, { onDecision });
        $("a").click();
        $("#outside").click();
        section.dispatchEvent(new Event("click"));
        expect(onDecision).not.toHaveBeenCalled();
        $(".cookie-banner-actions").click();
        $(".more").click();
        expect(onDecision).not.toHaveBeenCalled();
        $(".cookie-banner-hide").click();
        expect(section.hidden).toBe(true);
        wired.dispose();
        $(".cookie-banner-accept").click();
        expect(onDecision).not.toHaveBeenCalled();
    });

    test("a banner without parts or a hide button still works", () => {
        document.body.innerHTML = markup("", false);
        const section = $(".cookie-banner");
        $(".cookie-banner-accepted").remove();
        attach(section);
        $(".cookie-banner-accept").click();
        expect(section.getAttribute("data-decision")).toBe("accepted");
        showDecision(section, undefined);
        expect(section.hasAttribute("data-decision")).toBe(false);
    });
});

describe("autoInit", () => {
    test("wires every banner under the root, the document by default", () => {
        document.body.innerHTML = markup() + markup();
        const wired = autoInit();
        expect(wired).toHaveLength(2);
        document.querySelectorAll<HTMLElement>(".cookie-banner-reject")[1].click();
        expect(document.querySelectorAll(".cookie-banner")[1].getAttribute("data-decision")).toBe(
            "rejected",
        );
        expect(autoInit(document.body)).toHaveLength(2);
    });
});
