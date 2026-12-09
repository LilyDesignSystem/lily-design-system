// Family: cookie banner (cookie-banner). The behaviour is cookie-banner.js (shared/cookie-banner.ts).

export default {
    "cookie-banner": {
        tag: "section",
        keyboard:
            "Tab to accept, reject and any link; Enter or Space chooses, and focus moves to the confirmation; then Tab to hide",
        aria: 'a section named by aria-label (a region); two native buttons of equal weight; the confirmation takes focus (tabindex="-1")',
        markup: `<section class="cookie-banner" aria-label="Cookies on Example Service" x-data="lilyCookieBanner()" :data-decision="decision">
  <div class="cookie-banner-question">
    <p>We'd like to use analytics cookies to improve this service.</p>
    <div class="cookie-banner-actions">
      <button type="button" class="cookie-banner-accept">Accept additional cookies</button>
      <button type="button" class="cookie-banner-reject">Reject additional cookies</button>
    </div>
  </div>
  <div class="cookie-banner-accepted" tabindex="-1" hidden><p>You've accepted additional cookies.</p></div>
  <div class="cookie-banner-rejected" tabindex="-1" hidden><p>You've rejected additional cookies.</p></div>
  <button type="button" class="cookie-banner-hide" hidden>Hide cookie message</button>
</section>`,
        test: `
  it("a choice sets decision, shows and focuses its confirmation; hide hides", async () => {
    await mount("cookie-banner"); await tick();
    el().querySelector(".cookie-banner-accept").click(); await tick();
    expect(window.Alpine.$data(el()).decision).toBe("accepted");
    expect(el().getAttribute("data-decision")).toBe("accepted");
    expect(el().querySelector(".cookie-banner-question").hidden).toBe(true);
    expect(document.activeElement).toBe(el().querySelector(".cookie-banner-accepted"));
    el().querySelector(".cookie-banner-hide").click(); await tick();
    expect(el().hidden).toBe(true);
  });`,
        sel: "section.cookie-banner",
    },
};
