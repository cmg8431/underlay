import { forwardRef, useEffect, useRef } from 'react';
import { useUnderlayContext } from './context';
import { clamp, composeRefs } from './util';

export interface UnderlayContentProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * How the content behaves while being revealed. `1` follows the surface
   * exactly (sheet-like — a peek shows the *top* of the content), `0` stays
   * pinned in place (pure underlay — a peek shows its *bottom* edge).
   * Defaults to 1.
   */
  parallax?: number;
  /** Opacity while fully concealed, fading up to 1 as it reveals. Defaults to 0.55. */
  fade?: number;
}

/**
 * The content that was always beneath the surface. Anchored to the bottom of
 * `Underlay.Root`; its measured height determines how far the surface lifts.
 */
export const Content = forwardRef<HTMLDivElement, UnderlayContentProps>(function Content(
  { parallax = 1, fade = 0.55, style, ...contentProps },
  ref,
) {
  const { open, contentHeight, setContentHeight, peekPx, getOffset, subscribe } =
    useUnderlayContext('Underlay.Content');
  const nodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    setContentHeight(node.getBoundingClientRect().height);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setContentHeight(entry.contentRect.height);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      setContentHeight(0);
    };
  }, [setContentHeight]);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const apply = () => {
      const revealed = -getOffset();
      const span = Math.max(contentHeight - peekPx, 0);
      const beyondPeek = span === 0 ? 1 : clamp((revealed - peekPx) / span, 0, 1);
      const progress = contentHeight === 0 ? 0 : clamp(revealed / contentHeight, 0, 1);
      node.style.transform = `translate3d(0, ${(1 - beyondPeek) * parallax * span}px, 0)`;
      node.style.opacity = String(fade + (1 - fade) * progress);
    };
    apply();
    return subscribe(apply);
  }, [getOffset, subscribe, contentHeight, peekPx, parallax, fade]);

  return (
    <div
      ref={composeRefs(nodeRef, ref)}
      data-underlay-content=""
      data-state={open ? 'open' : 'closed'}
      aria-hidden={!open && peekPx === 0}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 0,
        willChange: 'transform, opacity',
        ...style,
      }}
      {...contentProps}
    />
  );
});
