# ZhongguoJuminShenfenzhengHaomaInput

A headless input for entering China's Resident Identity Card Number (居民身份证号码).

- Element: `<lily-zhongguo-jumin-shenfenzheng-haoma-input>`

## Usage

From the Storybook story, `components/zhongguo-jumin-shenfenzheng-haoma-input.stories.ts`.

```html
<lily-zhongguo-jumin-shenfenzheng-haoma-input
  label="Resident Identity Card Number (居民身份证号码)"
></lily-zhongguo-jumin-shenfenzheng-haoma-input>
```

## Format

Eighteen characters (GB 11643): region, date of birth, sequence with sex parity, then an ISO 7064 MOD 11-2 check character (may be X).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/zhongguo-jumin-shenfenzheng-haoma-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Resident_Identity_Card
