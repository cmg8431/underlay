import { forwardRef } from 'react';
import { useUnderlayContext } from './context';
import { Slot } from './slot';

export interface UnderlayTriggerProps extends React.ComponentPropsWithoutRef<'button'> {
  /**
   * What clicking does. `'reveal'` runs the scan sequence before opening
   * (see `Underlay.Scan`); the others move the underlay directly.
   */
  action?: 'toggle' | 'open' | 'close' | 'reveal';
  /** Skip animations — the underlay snaps to its target immediately. */
  instant?: boolean;
  /** Merge props onto the child element instead of rendering a `<button>`. */
  asChild?: boolean;
}

/** A button that opens/closes the underlay, or kicks off a reveal sequence. */
export const Trigger = forwardRef<HTMLButtonElement, UnderlayTriggerProps>(function Trigger(
  { action = 'toggle', instant = false, asChild = false, onClick, ...triggerProps },
  ref,
) {
  const { open, setOpen, reveal } = useUnderlayContext('Underlay.Trigger');
  const Component = asChild ? Slot : 'button';

  return (
    <Component
      ref={ref as React.Ref<HTMLButtonElement>}
      type={asChild ? undefined : 'button'}
      data-underlay-trigger=""
      data-state={open ? 'open' : 'closed'}
      aria-expanded={open}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (action === 'reveal') {
          reveal(instant ? { instant } : undefined);
          return;
        }
        setOpen(action === 'toggle' ? !open : action === 'open', { instant });
      }}
      {...triggerProps}
    />
  );
});
