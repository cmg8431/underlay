import type { Ref, RefCallback } from 'react';

export function composeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref != null) {
        ref.current = node;
      }
    }
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Resolve a peek value to px. Numbers are px; strings accept `'64px'` or a
 * percentage of the content height like `'25%'`.
 */
export function resolvePeek(peek: number | string | undefined, contentHeight: number): number {
  if (peek === undefined || peek === null) return 0;
  if (typeof peek === 'number') return Math.max(0, peek);
  const parsed = Number.parseFloat(peek);
  if (Number.isNaN(parsed)) return 0;
  if (peek.trim().endsWith('%')) return Math.max(0, (parsed / 100) * contentHeight);
  return Math.max(0, parsed);
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
