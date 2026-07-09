# underlay

> Not an overlay floating above the screen — an **underlay** that was always
> beneath it.

Bottom sheets, toasts, and push banners interrupt: they land *on top* of what
the user is doing. `underlay` inverts the metaphor — the screen the user is
already looking at (`Surface`) lifts away, revealing content (`Content`) that
was underneath it the whole time. Like peeling a shipping label off a box.

- **Headless** — you own every pixel; the library owns the motion
- **Spring physics** — rAF-driven, zero dependencies, catchable mid-flight,
  release velocity carries into the settle
- **Drag gestures** — direction-biased snapping, flick detection, rubber-banding
- **Peek** — keep a sliver revealed as a hint that something lives beneath
- **Scan reveal** — an optional light sweep that overlaps into the open motion
- Respects `prefers-reduced-motion`

## Install

```bash
npm install underlay
```

## Usage

```tsx
import { Underlay } from 'underlay';

function DoneScreen() {
  return (
    <Underlay.Root style={{ height: '100dvh' }} peek={64}>
      {/* Content that was always beneath the screen */}
      <Underlay.Content>
        <NextSuggestion />
      </Underlay.Content>

      {/* The screen the user is looking at — lift it to reveal */}
      <Underlay.Surface>
        <OrderComplete />
        <Underlay.Trigger action="reveal">Done</Underlay.Trigger>
        <Underlay.Scan className="scan" />
        <Underlay.Handle aria-label="Toggle underlay" />
      </Underlay.Surface>
    </Underlay.Root>
  );
}
```

## API

### `<Underlay.Root>`

| prop | type | default | |
| --- | --- | --- | --- |
| `open` / `defaultOpen` / `onOpenChange` | — | — | controlled or uncontrolled open state |
| `peek` | `number \| string` | `0` | revealed sliver while closed: `64`, `'64px'`, `'20%'` |
| `dismissible` | `boolean` | `true` | allow Escape / drag-down to close |
| `spring` | `{ stiffness?, damping?, mass? }` | `{ 360, 32, 1 }` | settle physics; lower damping = bouncier |
| `scan` | `{ duration?, overlap?, velocity? }` | `{ 950, 0.45, -0.5 }` | defaults for `reveal()` |
| `onProgressChange` | `(progress: number) => void` | — | per-frame reveal progress (0–1) |
| `onSettle` | `(open: boolean) => void` | — | fired when a settle animation completes |

### `<Underlay.Surface>` — `draggable?: boolean`

### `<Underlay.Content>` — `parallax?: number` (1 follows the surface, 0 stays
pinned), `fade?: number` (opacity while concealed)

### `<Underlay.Trigger>` — `action?: 'toggle' | 'open' | 'close' | 'reveal'`,
`instant?: boolean`, `asChild?: boolean`

### `<Underlay.Handle>` — a dedicated grab area; `asChild?: boolean`

### `<Underlay.Scan>`

Headless scan layer. Carries `data-active` while a sweep runs and exposes
`--underlay-scan-duration`:

```css
[data-underlay-scan][data-active] {
  animation: sweep var(--underlay-scan-duration) ease-in-out both;
}
```

### `useUnderlay()`

```ts
const { open, setOpen, reveal, scanning, progress, dragging } = useUnderlay();

setOpen(true, { instant: true }); // jump without animating
reveal({ duration: 1200 });       // scan sweep → overlapping open
```

### `useUnderlayDrag(enabled, name)`

The drag engine behind `Surface` and `Handle`, exported for building custom
draggable parts.

### Data attributes

Every part carries `data-state="open" | "closed"`. `Surface`/`Handle` add
`data-dragging` while dragged; `Root` adds `data-peek` and `data-scanning`.

## License

MIT
