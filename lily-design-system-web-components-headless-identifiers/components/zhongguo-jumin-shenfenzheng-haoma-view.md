# ZhongguoJuminShenfenzhengHaomaView

A headless read-only display of China's Resident Identity Card Number (居民身份证号码).

- Element: `<lily-zhongguo-jumin-shenfenzheng-haoma-view>`

## Usage

From the Storybook story, `components/zhongguo-jumin-shenfenzheng-haoma-view.stories.ts`.

```html
<lily-zhongguo-jumin-shenfenzheng-haoma-view
  label="Resident Identity Card Number (居民身份证号码)"
  value="11010119800101123X"
></lily-zhongguo-jumin-shenfenzheng-haoma-view>
```

## Format

Eighteen characters (GB 11643): region, date of birth, sequence with sex parity, then an ISO 7064 MOD 11-2 check character (may be X).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/zhongguo-jumin-shenfenzheng-haoma-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Resident_Identity_Card
