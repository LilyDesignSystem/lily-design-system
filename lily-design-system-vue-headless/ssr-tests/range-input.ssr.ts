import { expect, test } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import RangeInput from "../components/RangeInput.vue";
import AngleSliderRangeInput from "../components/AngleSliderRangeInput.vue";
import Slider from "../components/Slider.vue";

for (const [name, Subject] of Object.entries({ RangeInput, Slider })) {
    test.each([
        [100, 200, 150, 150],
        [120, 50, 135, 120],
        [NaN, Infinity, NaN, 50],
    ])(
        name + " initial HTML has one bounded range value for %s to %s",
        async (min, max, value, expected) => {
            const props = {
                label: "Speed",
                name: "speed",
                form: "settings",
                min,
                max,
                modelValue: value,
            };
            const html = await renderToString(createSSRApp({ render: () => h(Subject, props) }));
            expect(html).toContain('type="range"');
            expect(html).toContain('form="settings"');
            expect(html.match(/\svalue="[^"]*"/g)).toEqual([` value="${expected}"`]);
        },
    );
}

test.each([
    [0, 360, 187.5, 195],
    [120, 20, 55, 120],
    [NaN, Infinity, NaN, 180],
])(
    "angle markup announces the submitted step between %s and %s",
    async (min, max, value, expected) => {
        const props = {
            label: "Rotation",
            min,
            max,
            step: 15,
            modelValue: value,
            valueTextSuffix: " degrees",
        };
        const html = await renderToString(
            createSSRApp({ render: () => h(AngleSliderRangeInput, props) }),
        );
        expect(html).toContain(` value="${expected}"`);
        expect(html).toContain(`aria-valuenow="${expected}"`);
        expect(html).toContain(`aria-valuetext="${expected} degrees"`);
    },
);
