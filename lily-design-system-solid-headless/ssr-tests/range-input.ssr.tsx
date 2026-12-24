import { expect, test } from "vitest";
import { renderToString } from "@solidjs/web";
import RangeInput from "../components/RangeInput";
import Slider from "../components/Slider";

for (const [name, Subject] of Object.entries({ RangeInput, Slider })) {
    test.each([
        [100, 200, 150, 150],
        [120, 50, 135, 120],
        [NaN, Infinity, NaN, 50],
    ])(
        name + " initial HTML has one bounded range value for %s to %s",
        (min, max, value, expected) => {
            const props = { label: "Speed", name: "speed", form: "settings", min, max, value };
            const html = renderToString(() => <Subject {...props} />);
            expect(html).toContain('type="range"');
            expect(html).toContain('form="settings"');
            expect(html.match(/\svalue="[^"]*"/g)).toEqual([` value="${expected}"`]);
        },
    );
}
