import { forwardRef } from 'react';
import { useUnderlayContext } from './context';

export interface UnderlayScanProps extends React.ComponentPropsWithoutRef<'div'> {}

/**
 * The scan layer that sweeps the surface during `reveal()`. Headless: it only
 * carries `data-active` while a sweep runs and exposes the sweep length as
 * `--underlay-scan-duration`, so the visual is entirely yours:
 *
 * ```css
 * [data-underlay-scan][data-active] {
 *   animation: sweep var(--underlay-scan-duration) ease-in-out both;
 * }
 * ```
 *
 * Place it inside `Underlay.Surface`.
 */
export const Scan = forwardRef<HTMLDivElement, UnderlayScanProps>(function Scan(
  { style, ...scanProps },
  ref,
) {
  const { scanning, scanDurationMs } = useUnderlayContext('Underlay.Scan');

  return (
    <div
      ref={ref}
      aria-hidden
      data-underlay-scan=""
      data-active={scanning ? '' : undefined}
      style={
        {
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          '--underlay-scan-duration': `${scanDurationMs}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...scanProps}
    />
  );
});
