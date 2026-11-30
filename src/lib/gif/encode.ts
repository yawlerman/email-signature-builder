import { GIFEncoder, applyPalette, quantize } from "gifenc";
import type { LoopMode, SignatureInput } from "../types";
import { drawFrame } from "./draw";
import { ensureCanvasFont } from "./font";
import type { StyleSpec } from "./styles";
import { gifFrames, styleOf } from "./timeline";

const FORMAT = "rgb565" as const;
const RETRY_OVER = 160 * 1024;
const TARGET = 200 * 1024;

export interface EncodedGif {
  blob: Blob;
  width: number;
  height: number;
  displayWidth: number;
  displayHeight: number;
  frames: number;
  note: string | null;
}

/**
 * Netscape loop count written into the GIF.
 * -1 omits the extension, so the animation plays once.
 * 0 repeats forever.
 * A positive count is the loop count stored in the file.
 */
export function gifRepeat(loop: LoopMode): number {
  if (loop === "forever") return 0;
  if (loop === "once") return -1;
  return 3;
}

export function gifCacheKey(input: SignatureInput, logoToken: string): string {
  return JSON.stringify({
    name: input.fullName.trim(),
    company: input.company.trim(),
    tagline: input.tagline.trim(),
    badge: input.badgeLabel.trim(),
    primary: input.primary,
    accent: input.accent,
    animation: input.animation,
    loop: input.loop,
    logoToken,
  });
}

export async function encodeSignatureGif(
  input: SignatureInput,
  image: CanvasImageSource | null,
): Promise<EncodedGif> {
  const snapshot = snapshotImage(image);
  await ensureCanvasFont();
  const spec = styleOf(input);
  const hasImage = snapshot !== null;
  const first = renderGif(input, snapshot, spec, colorBudget(spec, hasImage, false), 1);
  if (first.blob.size <= RETRY_OVER) return first;

  const second = renderGif(input, snapshot, spec, colorBudget(spec, hasImage, true), 0.6);
  const smaller = second.blob.size < first.blob.size ? second : first;
  const note =
    smaller.blob.size > TARGET
      ? "This GIF is over 200 KB. A simpler logo image will shrink it."
      : "Colors and frames were reduced a little so the file stays small.";
  return { ...smaller, note };
}

function colorBudget(spec: StyleSpec, hasImage: boolean, retry: boolean): number {
  const base = spec.id === "logo-ring" && hasImage ? 48 : spec.maxColors;
  if (!retry) return base;
  return Math.max(12, Math.round(base * 0.5));
}

function renderGif(
  input: SignatureInput,
  image: CanvasImageSource | null,
  spec: StyleSpec,
  maxColors: number,
  motionScale: number,
): EncodedGif {
  const canvas = document.createElement("canvas");
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser can't draw the signature image.");

  const plans = gifFrames(spec, input, motionScale);
  if (!spec.seamless && plans[0]?.t !== 1) {
    throw new Error("The first GIF frame has to be the finished frame.");
  }

  const frames: Uint8ClampedArray[] = [];
  for (const plan of plans) {
    drawFrame({ ctx, spec, input, image, t: plan.t, caret: plan.caret });
    const pixels = ctx.getImageData(0, 0, spec.width, spec.height).data;
    frames.push(new Uint8ClampedArray(pixels));
  }

  const palette = quantize(sampleFrames(frames, 2), maxColors, { format: FORMAT });
  if (palette.length === 0) throw new Error("Could not build a color palette for the GIF.");

  const gif = GIFEncoder({ initialCapacity: 512 * 1024 });
  const repeat = gifRepeat(input.loop);
  plans.forEach((plan, index) => {
    const indexed = applyPalette(frames[index] ?? new Uint8ClampedArray(), palette, FORMAT);
    gif.writeFrame(indexed, spec.width, spec.height, {
      palette: index === 0 ? palette : undefined,
      delay: plan.delayMs,
      repeat: index === 0 ? repeat : undefined,
    });
  });
  gif.finish();

  const bytes = new Uint8Array(gif.bytes());
  return {
    blob: new Blob([bytes], { type: "image/gif" }),
    width: spec.width,
    height: spec.height,
    displayWidth: spec.displayWidth,
    displayHeight: spec.displayHeight,
    frames: plans.length,
    note: null,
  };
}

function sampleFrames(frames: Uint8ClampedArray[], stride: number): Uint8Array {
  let count = 0;
  for (const frame of frames) count += Math.ceil(frame.length / (4 * stride));
  const out = new Uint8Array(count * 4);
  let offset = 0;
  for (const frame of frames) {
    for (let index = 0; index < frame.length; index += stride * 4) {
      out[offset] = frame[index] ?? 0;
      out[offset + 1] = frame[index + 1] ?? 0;
      out[offset + 2] = frame[index + 2] ?? 0;
      out[offset + 3] = frame[index + 3] ?? 255;
      offset += 4;
    }
  }
  return out.slice(0, offset);
}

function snapshotImage(image: CanvasImageSource | null): HTMLCanvasElement | null {
  if (!image) return null;
  const width = "width" in image ? Number(image.width) : 0;
  const height = "height" in image ? Number(image.height) : 0;
  if (!width || !height) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  try {
    ctx.drawImage(image, 0, 0, width, height);
  } catch {
    return null;
  }
  return canvas;
}
