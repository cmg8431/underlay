import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CLOSE_THRESHOLD,
  DEFAULT_SCAN,
  DEFAULT_SPRING,
  OPEN_THRESHOLD,
  type ScanConfig,
  type SpringConfig,
  VELOCITY_THRESHOLD,
} from './constants';
import {
  type OpenOptions,
  type RevealOptions,
  UnderlayContext,
  type UnderlayContextValue,
} from './context';
import { useControllableState } from './use-controllable-state';
import { clamp, prefersReducedMotion, resolvePeek } from './util';

export interface UnderlayRootProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Sliver of the underlay that stays revealed while closed — a hint that
   * something lives beneath. Px number, `'64px'`, or `'20%'` of the content
   * height. Defaults to 0 (fully hidden).
   */
  peek?: number | string;
  /** When `true` (default), Escape and downward drags can close the underlay. */
  dismissible?: boolean;
  /** Spring physics for the settle animation. Lower damping = bouncier. */
  spring?: SpringConfig;
  /** Default timing for the `reveal()` scan sequence. */
  scan?: ScanConfig;
  /** Called every animation frame with the reveal progress (0–1). */
  onProgressChange?: (progress: number) => void;
  /** Called when a settle animation (or instant jump) reaches its target. */
  onSettle?: (open: boolean) => void;
}

/**
 * Clipping viewport for the whole underlay scene. Place `Underlay.Content`
 * and `Underlay.Surface` inside — the surface lifts, the content is revealed
 * beneath it.
 */
export const Root = forwardRef<HTMLDivElement, UnderlayRootProps>(function Root(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    peek,
    dismissible = true,
    spring,
    scan,
    onProgressChange,
    onSettle,
    style,
    children,
    ...rootProps
  },
  ref,
) {
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [contentHeight, setContentHeight] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDurationMs, setScanDurationMs] = useState(DEFAULT_SCAN.duration);

  const peekPx = resolvePeek(peek, contentHeight);

  // --- refs mirroring the latest values, so callbacks stay referentially stable ---
  const openRef = useRef(open);
  openRef.current = open;
  const contentHeightRef = useRef(contentHeight);
  contentHeightRef.current = contentHeight;
  const peekPxRef = useRef(peekPx);
  peekPxRef.current = peekPx;
  const dismissibleRef = useRef(dismissible);
  dismissibleRef.current = dismissible;
  const scanningRef = useRef(scanning);
  scanningRef.current = scanning;
  const springRef = useRef({ ...DEFAULT_SPRING, ...spring });
  springRef.current = { ...DEFAULT_SPRING, ...spring };
  const scanRef = useRef({ ...DEFAULT_SCAN, ...scan });
  scanRef.current = { ...DEFAULT_SCAN, ...scan };
  const onProgressChangeRef = useRef(onProgressChange);
  onProgressChangeRef.current = onProgressChange;
  const onSettleRef = useRef(onSettle);
  onSettleRef.current = onSettle;

  // --- offset store: frame-accurate value outside React state ---
  const offsetRef = useRef(0);
  const listenersRef = useRef(new Set<() => void>());
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef<number | null>(null);
  const measuredRef = useRef(false);

  const getOffset = useCallback(() => offsetRef.current, []);

  const subscribe = useCallback((listener: () => void) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const writeOffset = useCallback((value: number) => {
    offsetRef.current = value;
    for (const listener of listenersRef.current) listener();
    const height = contentHeightRef.current;
    onProgressChangeRef.current?.(height === 0 ? 0 : clamp(-value / height, 0, 1));
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  /**
   * Spring integrator. Carries the release velocity of a drag (or a reveal
   * sequence) into the settle so motion never visibly "restarts".
   */
  const animateTo = useCallback(
    (target: number, velocityPxMs = 0, instant = false, settleOpen?: boolean) => {
      stopAnimation();
      targetRef.current = target;
      const settle = () => onSettleRef.current?.(settleOpen ?? openRef.current);
      if (instant || prefersReducedMotion()) {
        writeOffset(target);
        settle();
        return;
      }
      const { stiffness, damping, mass } = springRef.current;
      let position = offsetRef.current;
      let velocity = velocityPxMs * 1000; // px/s
      let last: number | null = null;
      const step = (now: number) => {
        const dt = last === null ? 1 / 60 : Math.min((now - last) / 1000, 1 / 30);
        last = now;
        const acceleration = (-stiffness * (position - target) - damping * velocity) / mass;
        velocity += acceleration * dt;
        position += velocity * dt;
        if (Math.abs(velocity) < 2 && Math.abs(position - target) < 0.3) {
          rafRef.current = null;
          writeOffset(target);
          settle();
          return;
        }
        writeOffset(position);
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [stopAnimation, writeOffset],
  );

  useEffect(() => stopAnimation, [stopAnimation]);

  const targetFor = useCallback(
    (isOpen: boolean) => (isOpen ? -contentHeightRef.current : -peekPxRef.current),
    [],
  );

  // --- reveal sequence (scan sweep → overlapping open) ---
  const scanTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const cancelScan = useCallback(() => {
    for (const timer of scanTimersRef.current) clearTimeout(timer);
    scanTimersRef.current = [];
    setScanning(false);
  }, []);

  useEffect(() => cancelScan, [cancelScan]);

  const setOpen = useCallback(
    (next: boolean, options?: OpenOptions) => {
      // Closing interrupts a reveal-in-progress; opening lets the sweep finish.
      if (!next) cancelScan();
      animateTo(targetFor(next), options?.velocity ?? 0, options?.instant ?? false, next);
      setOpenState(next);
    },
    [animateTo, targetFor, setOpenState, cancelScan],
  );

  const reveal = useCallback(
    (options?: RevealOptions) => {
      if (openRef.current || scanningRef.current) return;
      if (options?.instant || prefersReducedMotion()) {
        setOpen(true, { instant: true });
        return;
      }
      const config = { ...scanRef.current, ...options };
      const overlap = clamp(config.overlap, 0, 1);
      setScanning(true);
      setScanDurationMs(config.duration);
      scanTimersRef.current = [
        setTimeout(
          () => setOpen(true, { velocity: config.velocity }),
          config.duration * (1 - overlap),
        ),
        setTimeout(() => setScanning(false), config.duration),
      ];
    },
    [setOpen],
  );

  // --- drag plumbing shared by Surface and Handle ---
  const startDrag = useCallback(() => {
    stopAnimation();
    return offsetRef.current;
  }, [stopAnimation]);

  const moveDrag = useCallback(
    (offset: number) => {
      setDragging(true);
      writeOffset(offset);
    },
    [writeOffset],
  );

  const endDrag = useCallback(
    (velocity: number, cancelled: boolean) => {
      setDragging(false);
      const wasOpen = openRef.current;
      let nextOpen = wasOpen;
      if (!cancelled) {
        if (Math.abs(velocity) > VELOCITY_THRESHOLD) {
          nextOpen = velocity < 0;
        } else {
          const openTarget = -contentHeightRef.current;
          const closedTarget = -peekPxRef.current;
          const span = openTarget - closedTarget;
          const progress = span === 0 ? 0 : (offsetRef.current - closedTarget) / span;
          nextOpen = progress > (wasOpen ? CLOSE_THRESHOLD : OPEN_THRESHOLD);
        }
      }
      if (!dismissibleRef.current && wasOpen) nextOpen = true;
      if (!nextOpen) cancelScan();
      animateTo(targetFor(nextOpen), velocity, false, nextOpen);
      setOpenState(nextOpen);
    },
    [animateTo, targetFor, setOpenState, cancelScan],
  );

  // Settle toward the current target whenever open state, measured height, or
  // peek change — covers controlled updates, first measure, and live resizes.
  useEffect(() => {
    if (dragging) return;
    const target = open ? -contentHeight : -peekPx;
    if (targetRef.current === target) return;
    const firstSync = !measuredRef.current;
    if (contentHeight > 0) measuredRef.current = true;
    animateTo(target, 0, firstSync && open, open);
  }, [open, contentHeight, peekPx, dragging, animateTo]);

  useEffect(() => {
    if (!open || !dismissible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, dismissible, setOpen]);

  const context = useMemo<UnderlayContextValue>(
    () => ({
      open,
      setOpen,
      reveal,
      scanning,
      scanDurationMs,
      dismissible,
      contentHeight,
      setContentHeight,
      peekPx,
      dragging,
      getOffset,
      subscribe,
      startDrag,
      moveDrag,
      endDrag,
    }),
    [
      open,
      setOpen,
      reveal,
      scanning,
      scanDurationMs,
      dismissible,
      contentHeight,
      peekPx,
      dragging,
      getOffset,
      subscribe,
      startDrag,
      moveDrag,
      endDrag,
    ],
  );

  return (
    <UnderlayContext.Provider value={context}>
      <div
        ref={ref}
        data-underlay-root=""
        data-state={open ? 'open' : 'closed'}
        data-peek={peekPx > 0 ? '' : undefined}
        data-scanning={scanning ? '' : undefined}
        style={{ position: 'relative', overflow: 'hidden', ...style }}
        {...rootProps}
      >
        {children}
      </div>
    </UnderlayContext.Provider>
  );
});
