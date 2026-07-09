import { forwardRef, useEffect, useRef } from 'react';
import { useUnderlayContext } from './context';
import { useUnderlayDrag } from './use-drag';
import { composeRefs } from './util';

export interface UnderlaySurfaceProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Allow dragging the surface up/down to reveal or hide the underlay. */
  draggable?: boolean;
}

/**
 * The screen the user is already looking at. It sits on top of the content
 * and lifts to reveal what was always beneath it.
 */
export const Surface = forwardRef<HTMLDivElement, UnderlaySurfaceProps>(function Surface(
  {
    draggable = true,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ...surfaceProps
  },
  ref,
) {
  const { open, dragging, getOffset, subscribe } = useUnderlayContext('Underlay.Surface');
  const drag = useUnderlayDrag(draggable, 'Underlay.Surface');
  const nodeRef = useRef<HTMLDivElement | null>(null);

  // The offset lives outside React state — write the transform straight to
  // the DOM so drags and springs never wait on a render.
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const apply = () => {
      node.style.transform = `translate3d(0, ${getOffset()}px, 0)`;
    };
    apply();
    return subscribe(apply);
  }, [getOffset, subscribe]);

  return (
    <div
      ref={composeRefs(nodeRef, ref)}
      data-underlay-surface=""
      data-state={open ? 'open' : 'closed'}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        drag.onPointerDown(event);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        drag.onPointerMove(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        drag.onPointerUp(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        drag.onPointerCancel(event);
      }}
      style={{
        position: 'relative',
        zIndex: 1,
        transform: `translate3d(0, ${getOffset()}px, 0)`,
        touchAction: draggable ? 'none' : undefined,
        willChange: 'transform',
        ...style,
      }}
      {...surfaceProps}
    />
  );
});
