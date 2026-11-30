import type { AnimationId } from "../types";

export interface StyleSpec {
  id: AnimationId;
  name: string;
  blurb: string;
  kind: "mark" | "banner";
  /** Pixel size of the GIF. Twice the size mail clients display. */
  width: number;
  height: number;
  displayWidth: number;
  displayHeight: number;
  frames: number;
  frameDelayMs: number;
  /** Extra time on the settled frame. Seamless styles ignore this. */
  holdMs: number;
  /**
   * Seamless styles loop a cycle whose first frame is already a finished
   * frame, so Outlook's first-frame fallback still looks complete.
   */
  seamless: boolean;
  maxColors: number;
}

export const STYLES: Record<AnimationId, StyleSpec> = {
  "logo-ring": {
    id: "logo-ring",
    name: "Logo ring",
    blurb: "Your mark stays put while a highlight travels around it.",
    kind: "mark",
    width: 200,
    height: 200,
    displayWidth: 100,
    displayHeight: 100,
    frames: 12,
    frameDelayMs: 100,
    holdMs: 0,
    seamless: true,
    maxColors: 32,
  },
  "pulse-badge": {
    id: "pulse-badge",
    name: "Pulse badge",
    blurb: "A short call-to-action breathes, then settles.",
    kind: "banner",
    width: 640,
    height: 128,
    displayWidth: 320,
    displayHeight: 64,
    frames: 12,
    frameDelayMs: 100,
    holdMs: 0,
    seamless: true,
    maxColors: 24,
  },
  "slide-banner": {
    id: "slide-banner",
    name: "Slide banner",
    blurb: "Your tagline slides into a brand bar and rests.",
    kind: "banner",
    width: 640,
    height: 128,
    displayWidth: 320,
    displayHeight: 64,
    frames: 11,
    frameDelayMs: 100,
    holdMs: 1400,
    seamless: false,
    maxColors: 32,
  },
  "typing-line": {
    id: "typing-line",
    name: "Typing line",
    blurb: "Your tagline types on, then holds still.",
    kind: "banner",
    width: 640,
    height: 128,
    displayWidth: 320,
    displayHeight: 64,
    frames: 17,
    frameDelayMs: 100,
    holdMs: 1400,
    seamless: false,
    maxColors: 32,
  },
};

export const STYLE_LIST: StyleSpec[] = [
  STYLES["logo-ring"],
  STYLES["pulse-badge"],
  STYLES["slide-banner"],
  STYLES["typing-line"],
];
