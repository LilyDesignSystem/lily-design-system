// Behaviour tests for FilterBuilder.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-filter
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../FilterBuilder.razor.js");

beforeEach(() =>
    openPage(undefined, '<button data-a="1">a</button><button data-a="2" id="two">b</button>'),
);

test("moves focus to the match, and does nothing without one", () => {
    module.focusOn('[data-a="2"]');
    assert.equal(document.activeElement.id, "two");
    module.focusOn(".absent");
    assert.equal(document.activeElement.id, "two");
});
