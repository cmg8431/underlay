import { useRef } from 'react';
import { OVERDRAG_DAMPING, TAP_SLOP } from './constants';
import { useUnderlayContext } from './context';

interface DragSession {
  pointerId: number;
  startY: number;
  base: number;
  moved: boolean;
  lastY: number;
  lastTime: number;
  velocity: number;
}

export interface DragHandlers {
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: React.PointerEvent<HTMLElement>) => void;
  /**
   * Reads (and clears) whether the last released pointer actually dragged.
   * Lets click handlers ignore the click that follows a drag.
   */
  wasDrag: () => boolean;
}

/**
 * Shared drag engine for Surface and Handle. Grabbing mid-animation catches
 * the surface exactly where it is; releasing hands the velocity back to the
 * settle spring.
 */
export function useUnderlayDrag(enabled: boolean, consumerName: string): DragHandlers {
  const { contentHeight, peekPx, startDrag, moveDrag, endDrag } = useUnderlayContext(consumerName);
  const session = useRef<DragSession | null>(null);
  const lastMoved = useRef(false);

  const release = (event: React.PointerEvent<HTMLElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return {
    onPointerDown(event) {
      if (event.defaultPrevented || !enabled || contentHeight === 0) return;
      if (!event.isPrimary || event.button !== 0) return;
      session.current = {
        pointerId: event.pointerId,
        startY: event.clientY,
        base: startDrag(),
        moved: false,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        velocity: 0,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },

    onPointerMove(event) {
      const drag = session.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      const delta = event.clientY - drag.startY;
      if (!drag.moved && Math.abs(delta) < TAP_SLOP) return;
      drag.moved = true;

      const elapsed = event.timeStamp - drag.lastTime;
      if (elapsed > 0) {
        const instantaneous = (event.clientY - drag.lastY) / elapsed;
        // Exponential smoothing keeps flick detection stable across jittery inputs.
        drag.velocity = drag.velocity * 0.4 + instantaneous * 0.6;
      }
      drag.lastY = event.clientY;
      drag.lastTime = event.timeStamp;

      const min = -contentHeight;
      const max = -peekPx;
      let next = drag.base + delta;
      // Rubber-band past the bounds instead of hard-stopping.
      if (next > max) next = max + (next - max) * OVERDRAG_DAMPING;
      else if (next < min) next = min + (next - min) * OVERDRAG_DAMPING;
      moveDrag(next);
    },

    onPointerUp(event) {
      const drag = session.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      session.current = null;
      release(event);
      lastMoved.current = drag.moved;
      if (drag.moved) {
        endDrag(drag.velocity, false);
      } else {
        // A tap: resume whatever the surface was doing.
        endDrag(0, true);
      }
    },

    onPointerCancel(event) {
      const drag = session.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      session.current = null;
      release(event);
      lastMoved.current = drag.moved;
      endDrag(0, true);
    },

    wasDrag() {
      const value = lastMoved.current;
      lastMoved.current = false;
      return value;
    },
  };
}
