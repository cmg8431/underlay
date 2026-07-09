export interface SpringConfig {
  /** Spring stiffness. Higher = faster. Default 360. */
  stiffness?: number;
  /** Spring damping. Lower = bouncier. Default 32. */
  damping?: number;
  /** Attached mass. Default 1. */
  mass?: number;
}

export interface ScanConfig {
  /** Total scan sweep time in ms. Default 950. */
  duration?: number;
  /**
   * Fraction of the sweep still remaining when the underlay starts opening
   * (0–1). Higher = the reveal rides the scan more closely. Default 0.45.
   */
  overlap?: number;
  /** Initial spring velocity (px/ms) handed to the open animation. Default -0.5. */
  velocity?: number;
}

export const DEFAULT_SPRING: Required<SpringConfig> = {
  stiffness: 360,
  damping: 32,
  mass: 1,
};

export const DEFAULT_SCAN: Required<ScanConfig> = {
  duration: 950,
  overlap: 0.45,
  velocity: -0.5,
};

/** Release velocity (px/ms) beyond which the drag direction wins outright. */
export const VELOCITY_THRESHOLD = 0.2;
/** Reveal progress a closed underlay must pass to open on release. */
export const OPEN_THRESHOLD = 0.25;
/** Reveal progress an open underlay must stay above to remain open. */
export const CLOSE_THRESHOLD = 0.5;
/** Pointer travel (px) under which a drag is treated as a tap. */
export const TAP_SLOP = 4;
/** Damping applied to drag distance beyond the reveal bounds. */
export const OVERDRAG_DAMPING = 0.18;
