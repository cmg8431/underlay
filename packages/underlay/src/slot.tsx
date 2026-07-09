import { cloneElement, forwardRef, isValidElement } from 'react';
import { composeRefs } from './util';

type AnyProps = Record<string, unknown>;

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps, ...childProps };
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];
    if (/^on[A-Z]/.test(key)) {
      if (typeof slotValue === 'function' && typeof childValue === 'function') {
        merged[key] = (...args: unknown[]) => {
          (childValue as (...a: unknown[]) => void)(...args);
          (slotValue as (...a: unknown[]) => void)(...args);
        };
      } else {
        merged[key] = childValue ?? slotValue;
      }
    } else if (key === 'style') {
      merged[key] = { ...(slotValue as object), ...(childValue as object) };
    } else if (key === 'className') {
      merged[key] = [slotValue, childValue].filter(Boolean).join(' ');
    }
  }
  return merged;
}

function getElementRef(element: React.ReactElement): React.Ref<unknown> | undefined {
  // React 19 exposes refs via props; older versions via element.ref.
  const fromProps = (element.props as { ref?: React.Ref<unknown> }).ref;
  return fromProps ?? (element as unknown as { ref?: React.Ref<unknown> }).ref;
}

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

/**
 * Merges its props onto its single element child — the mechanism behind the
 * `asChild` prop, à la Radix. Event handlers are composed (child first),
 * `style` and `className` are merged, everything else the child wins.
 */
export const Slot = forwardRef<HTMLElement, SlotProps>(function Slot(
  { children, ...slotProps },
  ref,
) {
  if (!isValidElement(children)) {
    throw new Error('`asChild` expects a single React element child.');
  }
  const childProps = children.props as AnyProps;
  return cloneElement(children, {
    ...mergeProps(slotProps as AnyProps, childProps),
    ref: composeRefs(ref, getElementRef(children)),
  } as AnyProps);
});
