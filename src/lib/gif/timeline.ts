import { bannerCopy } from "../copy";
import type { SignatureInput } from "../types";
import { STYLES, type StyleSpec } from "./styles";

export interface FramePlan {
  /** 0 is the start of the motion, 1 is the settled frame. */
  t: number;
  delayMs: number;
  caret: boolean;
}

export function frameCount(spec: StyleSpec, input: SignatureInput): number {
  if (spec.id !== "typing-line") return spec.frames;
  const motion = Math.min(16, Math.max(6, bannerCopy(input).length));
  return motion + 1;
}

/**
 * Non-seamless GIFs lead with the settled frame. Classic Outlook for Windows
 * only paints frame one, so that frame has to be the finished logo, badge,
 * or line rather than a blank in-between.
 */
export function gifFrames(spec: StyleSpec, input: SignatureInput, motionScale = 1): FramePlan[] {
  if (spec.seamless) {
    const total = Math.max(6, Math.round(spec.frames * motionScale));
    return Array.from({ length: total }, (_, index) => ({
      t: index / total,
      delayMs: spec.frameDelayMs,
      caret: false,
    }));
  }

  const fullMotion = frameCount(spec, input) - 1;
  const motion = Math.max(4, Math.round(fullMotion * motionScale));
  const frames: FramePlan[] = [{ t: 1, delayMs: spec.holdMs, caret: false }];
  for (let index = 0; index < motion; index += 1) {
    frames.push({
      t: index / motion,
      delayMs: spec.frameDelayMs,
      caret: spec.id === "typing-line" && index % 2 === 0,
    });
  }
  return frames;
}

export function restingSample(spec: StyleSpec): { t: number; caret: boolean } {
  return spec.seamless ? { t: 0, caret: false } : { t: 1, caret: false };
}

/** Smooth clock for the on-screen preview. The GIF uses the discrete plan. */
export function previewAt(
  spec: StyleSpec,
  input: SignatureInput,
  elapsedMs: number,
): { t: number; caret: boolean } {
  const frames = gifFrames(spec, input);
  if (spec.seamless) {
    const period = frames.reduce((sum, frame) => sum + frame.delayMs, 0) || 1;
    return { t: (elapsedMs % period) / period, caret: false };
  }

  const motion = frames.slice(1);
  const motionMs = motion.reduce((sum, frame) => sum + frame.delayMs, 0) || 1;
  const holdMs = frames[0]?.delayMs ?? 0;
  const period = motionMs + holdMs || 1;
  const elapsed = elapsedMs % period;
  if (elapsed < motionMs) {
    return {
      t: elapsed / motionMs,
      caret: spec.id === "typing-line" && Math.floor(elapsed / 280) % 2 === 0,
    };
  }
  return { t: 1, caret: false };
}

export function styleOf(input: SignatureInput): StyleSpec {
  return STYLES[input.animation];
}
