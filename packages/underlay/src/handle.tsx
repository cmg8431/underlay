import { forwardRef } from 'react';
import { useUnderlayContext } from './context';
import { Slot } from './slot';
import { useUnderlayDrag } from './use-drag';

export interface UnderlayHandleProps extends React.ComponentPropsWithoutRef<'button'> {
  /** Merge props onto the child element instead of rendering a `<button>`. */
  asChild?: boolean;
}

/**
 * A dedicated grab area — drag it to move the surface, tap (or Enter/Space)
 * to toggle. Useful when the surface itself has `draggable={false}` (e.g. it
 * contains scrollable content).
 */
export const Handle = forwardRef<HTMLButtonElement, UnderlayHandleProps>(function Handle(
  {
    asChild = false,
    style,
    onClick,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ...handleProps
  },
  ref,
) {
  const { open, setOpen, dragging } = useUnderlayContext('Underlay.Handle');
  const drag = useUnderlayDrag(true, 'Underlay.Handle');
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      ref={ref as React.Ref<HTMLButtonElement>}
      type={asChild ? undefined : 'button'}
      aria-expanded={open}
      data-underlay-handle=""
      data-state={open ? 'open' : 'closed'}
      data-dragging={dragging ? '' : undefined}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // The click that trails a real drag must not toggle again.
        if (drag.wasDrag()) return;
        setOpen(!open);
      }}
      onPointerDown={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event);
        drag.onPointerDown(event);
      }}
      onPointerMove={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerMove?.(event);
        drag.onPointerMove(event);
      }}
      onPointerUp={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerUp?.(event);
        drag.onPointerUp(event);
      }}
      onPointerCancel={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerCancel?.(event);
        drag.onPointerCancel(event);
      }}
      style={{
        touchAction: 'none',
        cursor: dragging ? 'grabbing' : 'grab',
        ...(asChild ? undefined : { border: 0, padding: 0, background: 'none' }),
        ...style,
      }}
      {...handleProps}
    />
  );
});
