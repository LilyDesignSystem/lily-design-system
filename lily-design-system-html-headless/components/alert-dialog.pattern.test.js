const path = require("path");
const { runPattern } = require("../../shared/pattern-browser.cjs");

describe("AlertDialog pattern", function () {
    it("meets the dialog contract, opened by the consumer's showModal()", async function () {
        await browser.url("file://" + path.resolve(__dirname, "alert-dialog.html"));
        await runPattern(browser, "dialog", "dialog.alert-dialog", "alert-dialog", "Example", {
            open: "root.showModal()",
        });
    });
});
