import { useRef, useState } from 'react';
import { type SpringConfig, Underlay, type UseUnderlayReturn, useUnderlay } from 'underlay';
import { Bridge } from './Bridge';

type Device = 'mobile' | 'desktop';
type SpringName = 'natural' | 'gentle' | 'bouncy' | 'snappy';

const SPRINGS: Record<SpringName, SpringConfig> = {
  natural: { stiffness: 360, damping: 32 },
  gentle: { stiffness: 170, damping: 26 },
  bouncy: { stiffness: 300, damping: 18 },
  snappy: { stiffness: 560, damping: 44 },
};

/** 리빌 진행률을 실시간으로 보여주는 헤어라인 */
function RevealBar() {
  const { progress } = useUnderlay();
  return <div className="reveal-bar" style={{ transform: `scaleX(${progress})` }} aria-hidden />;
}

export function App() {
  const [device, setDevice] = useState<Device>('mobile');
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(64);
  const [parallax, setParallax] = useState(1);
  const [fade, setFade] = useState(0.6);
  const [springName, setSpringName] = useState<SpringName>('natural');
  const [draggable, setDraggable] = useState(true);
  const [dismissible, setDismissible] = useState(true);

  const apiRef = useRef<UseUnderlayReturn | null>(null);

  return (
    <main className="stage">
      <div className={`frame frame--${device}`}>
        {device === 'desktop' && (
          <div className="window-bar" aria-hidden>
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
            <span className="window-title">mug — checkout</span>
          </div>
        )}

        <Underlay.Root
          key={device}
          className="screen"
          open={open}
          onOpenChange={setOpen}
          peek={peek}
          dismissible={dismissible}
          spring={SPRINGS[springName]}
          scan={{ duration: 950, overlap: 0.45, velocity: -0.5 }}
        >
          <Bridge apiRef={apiRef} />

          <Underlay.Content className="beneath" parallax={parallax} fade={fade}>
            <Underlay.Trigger action="open" className="beneath-teaser">
              <span className="teaser-dot" aria-hidden />
              아래에 다음 제안이 있어요
            </Underlay.Trigger>
            <div className="beneath-body">
              <div className="beneath-copy">
                <p className="beneath-kicker">✦ 화면을 읽고 찾았어요</p>
                <h2 className="beneath-title">리필 쿠폰이 한 장 남아 있어요</h2>
                <p className="beneath-desc">
                  오늘 주문한 아메리카노, 다음 잔은 무료로 드실 수 있어요.
                </p>
              </div>
              <div className="beneath-actions">
                <button type="button" className="button solid">
                  쿠폰 쓰기
                </button>
                <Underlay.Trigger action="close" className="button quiet">
                  다음에
                </Underlay.Trigger>
              </div>
            </div>
          </Underlay.Content>

          <Underlay.Surface className="paper" draggable={draggable}>
            <RevealBar />
            <header className="paper-nav">
              <span className="paper-close">✕</span>
              <span className="paper-brand">MUG — 03</span>
              <span />
            </header>
            <div className="paper-body">
              <div className="paper-mark" aria-hidden>
                ✓
              </div>
              <h1 className="paper-title">결제가 완료됐어요</h1>
              <p className="paper-sub">아메리카노 2잔 · 9,000원</p>
            </div>
            <footer className="paper-footer">
              <Underlay.Trigger action="reveal" className="button solid wide">
                확인
              </Underlay.Trigger>
              <Underlay.Handle className="grab" aria-label="underlay 열기/닫기" />
            </footer>
            <Underlay.Scan className="scan-light" />
          </Underlay.Surface>
        </Underlay.Root>
      </div>

      <aside className="panel">
        <header className="panel-head">
          <h2 className="panel-title">
            underlay<span className="panel-cursor">_</span>
          </h2>
          <p className="panel-desc">위에 띄우지 않고, 아래에 있던 것을 드러내는 컴포넌트</p>
        </header>

        <section className="panel-section">
          <h3 className="panel-label">device</h3>
          <div className="segmented">
            {(['mobile', 'desktop'] as Device[]).map((name) => (
              <button
                key={name}
                type="button"
                className="segment"
                data-active={device === name ? '' : undefined}
                onClick={() => {
                  setDevice(name);
                  setOpen(false);
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        <section className="panel-section">
          <h3 className="panel-label">actions</h3>
          <div className="panel-actions">
            <button type="button" className="chip" onClick={() => setOpen(true)}>
              열기
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => apiRef.current?.setOpen(true, { instant: true })}
            >
              바로 열기
            </button>
            <button type="button" className="chip" onClick={() => apiRef.current?.reveal()}>
              스캔 후 열기
            </button>
            <button type="button" className="chip" onClick={() => setOpen(false)}>
              닫기
            </button>
          </div>
        </section>

        <section className="panel-section">
          <h3 className="panel-label">options</h3>
          <label className="knob">
            <span>peek</span>
            <input
              type="range"
              min={0}
              max={140}
              value={peek}
              onChange={(e) => setPeek(Number(e.target.value))}
            />
            <code>{peek}px</code>
          </label>
          <label className="knob">
            <span>parallax</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={parallax}
              onChange={(e) => setParallax(Number(e.target.value))}
            />
            <code>{parallax.toFixed(2)}</code>
          </label>
          <label className="knob">
            <span>fade</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={fade}
              onChange={(e) => setFade(Number(e.target.value))}
            />
            <code>{fade.toFixed(2)}</code>
          </label>
        </section>

        <section className="panel-section">
          <h3 className="panel-label">spring</h3>
          <div className="segmented">
            {(Object.keys(SPRINGS) as SpringName[]).map((name) => (
              <button
                key={name}
                type="button"
                className="segment"
                data-active={springName === name ? '' : undefined}
                onClick={() => setSpringName(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        <section className="panel-section">
          <h3 className="panel-label">behavior</h3>
          <label className="check">
            <input
              type="checkbox"
              checked={draggable}
              onChange={(e) => setDraggable(e.target.checked)}
            />
            surface 드래그
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={dismissible}
              onChange={(e) => setDismissible(e.target.checked)}
            />
            dismissible (ESC · 끌어내려 닫기)
          </label>
        </section>

        <p className="panel-hint">
          화면을 위로 끌거나, 하단 바를 잡아보세요. 스프링이 움직이는 중에도 잡아챌 수 있어요.
        </p>
      </aside>
    </main>
  );
}
