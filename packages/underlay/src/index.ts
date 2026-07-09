import { Content } from './content';
import { Handle } from './handle';
import { Root } from './root';
import { Scan } from './scan';
import { Surface } from './surface';
import { Trigger } from './trigger';

export type { ScanConfig, SpringConfig } from './constants';
export type { UnderlayContentProps } from './content';
export type { OpenOptions, RevealOptions } from './context';
export type { UnderlayHandleProps } from './handle';
export type { UnderlayRootProps } from './root';
export type { UnderlayScanProps } from './scan';
export { Slot, type SlotProps } from './slot';
export type { UnderlaySurfaceProps } from './surface';
export type { UnderlayTriggerProps } from './trigger';
export { type DragHandlers, useUnderlayDrag } from './use-drag';
export { type UseUnderlayReturn, useUnderlay } from './use-underlay';
export { Content, Handle, Root, Scan, Surface, Trigger };

export const Underlay = {
  Root,
  Surface,
  Content,
  Trigger,
  Handle,
  Scan,
};
