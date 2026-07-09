# underlay

> 위에 띄우는 것(overlay)이 아니라, **원래 아래에 있던 것이 드러나는** React 컴포넌트.

바텀시트·토스트·푸시는 화면 *위에* 올라와 사용자의 행동을 방해합니다.
underlay는 반대로 동작합니다 — 지금 보고 있는 화면(Surface)이 들리면서,
그 아래에 처음부터 존재하던 콘텐츠(Content)가 모습을 드러냅니다.
택배 송장을 떼어내면 밑에 있던 책 표지가 드러나듯이요.

스타일은 전부 사용자 몫인 headless 컴포넌트이고, 모션(스프링 물리, 드래그
제스처, velocity 스냅, peek, 스캔 리빌)만 라이브러리가 책임집니다.

## 설치

```bash
bun add underlay
```

## 사용법

```tsx
import { Underlay } from 'underlay';

function DoneScreen() {
  return (
    <Underlay.Root style={{ height: '100dvh' }} peek={64}>
      {/* 화면 아래에 원래부터 존재하는 콘텐츠 */}
      <Underlay.Content>
        <NextSuggestion />
      </Underlay.Content>

      {/* 사용자가 보고 있는 화면 — 들어 올리면 아래가 드러난다 */}
      <Underlay.Surface>
        <TransferComplete />
        <Underlay.Trigger action="reveal">확인</Underlay.Trigger>
        <Underlay.Scan className="scan" />
        <Underlay.Handle aria-label="열기/닫기" />
      </Underlay.Surface>
    </Underlay.Root>
  );
}
```

## 인터랙션 모델

- **스프링 물리** — CSS 트랜지션이 아닌 rAF 스프링으로 움직입니다. 드래그를
  놓으면 릴리즈 속도가 그대로 스프링에 이어져 모션이 끊기지 않고, 낮은
  damping에서는 살짝 출렁이며 정착합니다.
- **잡아채기(catchable)** — 스프링이 움직이는 중에도 표면을 잡으면 그 자리에서
  멈추고 손을 따라옵니다.
- **방향 비대칭 스냅** — 열 때는 25%만 끌어올려도 열리고, 닫을 때는 절반 아래로
  내려야 닫힙니다. 빠른 플릭은 거리와 무관하게 방향을 따릅니다.
- **peek** — 닫힌 상태에서도 underlay 일부가 보이게 해 "아래에 무언가 있다"는
  힌트를 줍니다.
- **스캔 리빌** — `reveal()`을 호출하면 스캔 빛이 화면을 훑고, 스윕이 끝나기
  *전에* underlay가 그 운동량을 이어받아 열리기 시작합니다. 두 모션이
  오버랩되어 하나의 동작처럼 느껴집니다.
- `prefers-reduced-motion` 환경에서는 애니메이션 없이 즉시 전환됩니다.

## API

### `<Underlay.Root>`

장면 전체의 클리핑 뷰포트. `position: relative; overflow: hidden`이 적용됩니다.

| prop               | type                          | default | 설명                                              |
| ------------------ | ----------------------------- | ------- | ------------------------------------------------- |
| `open`             | `boolean`                     | —       | controlled open 상태                              |
| `defaultOpen`      | `boolean`                     | `false` | uncontrolled 초기 상태                            |
| `onOpenChange`     | `(open: boolean) => void`     | —       | 상태 변경 콜백                                    |
| `peek`             | `number \| string`            | `0`     | 닫혀 있어도 보이는 높이. `64`, `'64px'`, `'20%'`  |
| `dismissible`      | `boolean`                     | `true`  | ESC·끌어내려 닫기 허용                            |
| `spring`           | `SpringConfig`                | `{ stiffness: 360, damping: 32, mass: 1 }` | 정착 스프링. damping을 낮추면 더 출렁임 |
| `scan`             | `ScanConfig`                  | `{ duration: 950, overlap: 0.45, velocity: -0.5 }` | `reveal()` 기본 타이밍 |
| `onProgressChange` | `(progress: number) => void`  | —       | 매 프레임 리빌 진행률(0–1) 콜백                   |
| `onSettle`         | `(open: boolean) => void`     | —       | 정착 애니메이션 완료 시 콜백                      |

### `<Underlay.Surface>`

사용자가 보고 있던 화면. 열리면 Content의 측정된 높이만큼 위로 이동합니다.

| prop        | type      | default | 설명                            |
| ----------- | --------- | ------- | ------------------------------- |
| `draggable` | `boolean` | `true`  | 표면 자체를 드래그해 열고 닫기  |

### `<Underlay.Content>`

Root 하단에 고정된, 표면 아래의 콘텐츠. 높이는 `ResizeObserver`로 자동 측정됩니다.

| prop       | type     | default | 설명                                                            |
| ---------- | -------- | ------- | --------------------------------------------------------------- |
| `parallax` | `number` | `1`     | `1` = 표면을 따라옴(peek 시 콘텐츠 상단이 보임), `0` = 제자리 고정 |
| `fade`     | `number` | `0.55`  | 완전히 가려졌을 때의 opacity. 드러나며 1로 페이드                |

### `<Underlay.Scan>`

`reveal()` 중에 표면을 훑는 스캔 레이어. headless — 스윕 중 `data-active`가
붙고 `--underlay-scan-duration` CSS 변수가 노출될 뿐, 시각 효과는 CSS로
직접 정의합니다.

```css
[data-underlay-scan][data-active] {
  animation: sweep var(--underlay-scan-duration) ease-in-out both;
}
```

### `<Underlay.Trigger>`

| prop      | type                                          | default    | 설명                                |
| --------- | --------------------------------------------- | ---------- | ----------------------------------- |
| `action`  | `'toggle' \| 'open' \| 'close' \| 'reveal'`   | `'toggle'` | `'reveal'`은 스캔 시퀀스 후 열기    |
| `instant` | `boolean`                                     | `false`    | 애니메이션 없이 즉시 전환           |
| `asChild` | `boolean`                                     | `false`    | 버튼 대신 자식 엘리먼트에 props 병합 |

### `<Underlay.Handle>`

전용 그립 영역(`<button>`). 드래그하면 표면이 따라오고, 탭/Enter/Space로
토글됩니다. `asChild`를 지원합니다.

### `useUnderlay()`

`Root` 내부 어디서든 상태를 읽고 제어합니다.

```ts
const { open, setOpen, reveal, scanning, progress, dragging } = useUnderlay();

setOpen(true, { instant: true });  // 바로 열기
reveal({ duration: 1200 });        // 스캔 스윕 → 오버랩 열기
```

### `useUnderlayDrag(enabled, name)`

Surface·Handle이 쓰는 드래그 엔진을 그대로 노출합니다. 커스텀 파트를 만들 때
사용하세요.

### 데이터 어트리뷰트

모든 파트에 `data-state="open" | "closed"`가 붙습니다. Surface/Handle에는
드래그 중 `data-dragging`, Root에는 `data-peek`·`data-scanning`이 붙습니다.

```css
[data-underlay-surface][data-state='open'] { /* ... */ }
[data-underlay-handle][data-dragging] { /* ... */ }
```

## 개발

```bash
bun install
bun run dev          # 플레이그라운드 — mobile/desktop 프레임, 옵션 실시간 조절
bun run test         # bun test (happy-dom + testing-library)
bun run build        # 라이브러리 빌드 (tsup)
bun run typecheck    # 워크스페이스 전체 타입체크
bun run lint         # Biome
```

### 구조

```
packages/underlay/   # 라이브러리 (headless compound component) + 테스트
playground/          # 데모 앱 — 컨트롤 패널로 모든 옵션을 조절
.github/workflows/   # CI (lint · typecheck · test · build)
```

## License

MIT
