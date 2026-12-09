// Family: page feedback (page-feedback). The behaviour is page-feedback.js (shared/page-feedback.ts).

export default {
    "page-feedback": {
        tag: "section",
        keyboard: "Tab to yes and no; Enter or Space answers, and focus moves to the response",
        aria: 'a section named by aria-label (a region); two native buttons; the response takes focus (tabindex="-1")',
        markup: `<section class="page-feedback" aria-label="Page feedback" x-data="lilyPageFeedback()" :data-answer="answer">
  <div class="page-feedback-question">
    <h2>Is this page useful?</h2>
    <div class="page-feedback-actions">
      <button type="button" class="page-feedback-yes">Yes</button>
      <button type="button" class="page-feedback-no">No</button>
    </div>
  </div>
  <div class="page-feedback-yes-response" tabindex="-1" hidden>
    <p>Thank you for your feedback.</p>
  </div>
  <div class="page-feedback-no-response" tabindex="-1" hidden>
    <p>Thank you. You can <a href="#report">tell us what was wrong with this page</a>.</p>
  </div>
</section>`,
        test: `
  it("an answer sets answer, shows and focuses its response", async () => {
    await mount("page-feedback"); await tick();
    el().querySelector(".page-feedback-yes").click(); await tick();
    expect(window.Alpine.$data(el()).answer).toBe("yes");
    expect(el().getAttribute("data-answer")).toBe("yes");
    expect(el().querySelector(".page-feedback-question").hidden).toBe(true);
    expect(document.activeElement).toBe(el().querySelector(".page-feedback-yes-response"));
  });`,
        sel: "section.page-feedback",
    },
};
