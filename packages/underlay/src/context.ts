import { createContext, useContext } from 'react';
import type { ScanConfig } from './constants';

export interface OpenOptions {
  /** Skip the spring and jump straight to the target. */
  instant?: boolean;
  /** Initial velocity (px/ms) carried into the settle spring. */
  velocity?: number;
}

export interface RevealOptions extends ScanConfig {
  /** Skip the scan and the spring entirely. */
  instant?: boolean;
}

export interface UnderlayContextValue {
  open: boolean;
  setOpen: (open: boolean, options?: OpenOptions) => void;
  /**
   * Run the reveal sequence: the scan sweeps the surface and the underlay
   * starts opening before the sweep finishes, carrying its momentum.
   */
  reveal: (options?: RevealOptions) => void;
  /** Whether a scan sweep is currently running. */
  scanning: boolean;
  /** Duration of the active (or last) scan sweep, in ms. */
  scanDurationMs: number;
  dismissible: boolean;
  /** Measured height of the underlay content, in px. */
  contentHeight: number;
  setContentHeight: (height: number) => void;
  /** Resolved peek height in px (0 when no peek). */
  peekPx: number;
  /** Whether a drag session is currently moving the surface. */
  dragging: boolean;
  /** Current surface offset in px (negative = lifted). Frame-accurate. */
  getOffset: () => number;
  /** Subscribe to offset changes. Returns an unsubscribe function. */
  subscribe: (listener: () => void) => () => void;
  /** Cancel any running animation and return the offset to drag from. */
  startDrag: () => number;
  moveDrag: (offset: number) => void;
  endDrag: (velocity: number, cancelled: boolean) => void;
}

export const UnderlayContext = createContext<UnderlayContextValue | null>(null);

export function useUnderlayContext(consumerName: string): UnderlayContextValue {
  const context = useContext(UnderlayContext);
  if (context === null) {
    throw new Error(`\`${consumerName}\` must be used within \`Underlay.Root\``);
  }
  return context;
}
