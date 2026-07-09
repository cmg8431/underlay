import { useSyncExternalStore } from 'react';
import type { OpenOptions, RevealOptions } from './context';
import { useUnderlayContext } from './context';
import { clamp } from './util';

export interface UseUnderlayReturn {
  open: boolean;
  /** `setOpen(true, { instant: true })` jumps without animating. */
  setOpen: (open: boolean, options?: OpenOptions) => void;
  /** Run the scan sequence, then open — the two motions overlap. */
  reveal: (options?: RevealOptions) => void;
  /** Whether a scan sweep is currently running. */
  scanning: boolean;
  /** Live reveal progress, 0 (hidden) → 1 (fully revealed). Updates every frame. */
  progress: number;
  /** Whether the surface is currently being dragged. */
  dragging: boolean;
}

/** Read and control the underlay from anywhere inside `Underlay.Root`. */
export function useUnderlay(): UseUnderlayReturn {
  const { open, setOpen, reveal, scanning, contentHeight, dragging, subscribe, getOffset } =
    useUnderlayContext('useUnderlay');
  const offset = useSyncExternalStore(subscribe, getOffset, getOffset);
  const progress = contentHeight === 0 ? 0 : clamp(-offset / contentHeight, 0, 1);
  return { open, setOpen, reveal, scanning, progress, dragging };
}
