import { badgeCopy, bannerCopy } from "../copy";
import { inkOn, inkOnWhite, mixHex } from "../color";
import { initials } from "../format";
import type { SignatureInput } from "../types";
import { CANVAS_FONT_FAMILY } from "./font";
import type { StyleSpec } from "./styles";

export interface DrawArgs {
  ctx: CanvasRenderingContext2D;
  spec: StyleSpec;
  input: SignatureInput;
  image: CanvasImageSource | null;
  /** 0 is the start of the motion, 1 is fully settled. */
  t: number;
  caret: boolean;
}

export function drawFrame(args: DrawArgs): void {
  args.ctx.lineCap = "butt";
  args.ctx.lineJoin = "miter";
  args.ctx.textAlign = "left";
  args.ctx.textBaseline = "alphabetic";
  switch (args.spec.id) {
    case "logo-ring":
      drawLogoRing(args);
      break;
    case "pulse-badge":
      drawPulseBadge(args);
      break;
    case "slide-banner":
      drawSlideBanner(args);
      break;
    case "typing-line":
      drawTypingLine(args);
      break;
  }
}

function drawLogoRing({ ctx, spec, input, image, t }: DrawArgs): void {
  const { width, height } = spec;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const photoR = 72;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR, 0, Math.PI * 2);
  ctx.clip();
  if (image) {
    drawCover(ctx, image, cx - photoR, cy - photoR, photoR * 2, photoR * 2);
  } else {
    ctx.fillStyle = input.primary;
    ctx.fillRect(cx - photoR, cy - photoR, photoR * 2, photoR * 2);
    ctx.fillStyle = inkOn(input.primary);
    ctx.font = `560 ${Math.round(photoR * 0.72)}px ${CANVAS_FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials(input.fullName), cx, cy + 2);
  }
  ctx.restore();

  const ringR = 86;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = mixHex(input.accent, "#ffffff", 0.78);
  ctx.stroke();

  const start = -Math.PI / 2 + clamp01(t) * Math.PI * 2;
  const sweep = Math.PI * 2 * 0.32;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, start, start + sweep);
  ctx.strokeStyle = input.accent;
  ctx.stroke();
}

function drawPulseBadge({ ctx, spec, input, t }: DrawArgs): void {
  const { width, height } = spec;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const label = badgeCopy(input);
  const maxPad = 18;
  const pillH = 72;
  const maxPillW = width - (maxPad + 10) * 2;
  const fitted = fitText(ctx, label, maxPillW - 92, 32, 18);
  ctx.font = `600 ${fitted.fontSize}px ${CANVAS_FONT_FAMILY}`;
  const textW = ctx.measureText(fitted.text).width;
  const chevron = 14;
  const groupW = textW + 14 + chevron;
  const pillW = Math.min(maxPillW, Math.max(groupW + 56, 240));
  const x = (width - pillW) / 2;
  const y = (height - pillH) / 2;
  const wave = 0.5 - 0.5 * Math.cos(clamp01(t) * Math.PI * 2);
  const pad = 4 + wave * 14;

  roundRect(ctx, x - pad, y - pad, pillW + pad * 2, pillH + pad * 2, (pillH + pad * 2) / 2);
  ctx.strokeStyle = input.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  roundRect(ctx, x, y, pillW, pillH, pillH / 2);
  ctx.fillStyle = input.primary;
  ctx.fill();

  const ink = inkOn(input.primary);
  const groupX = x + (pillW - groupW) / 2;
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(fitted.text, groupX, height / 2 + 1);
  chevronRight(ctx, groupX + textW + 14, height / 2, 12, ink);
}

function drawSlideBanner(args: DrawArgs): void {
  const { ctx, spec, input, image, t } = args;
  const { width, height } = spec;
  ctx.fillStyle = input.primary;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = input.accent;
  ctx.fillRect(0, 0, 10, height);

  const textStart = image ? drawMiniMark(ctx, image, height, inkOn(input.primary)) : 36;
  const full = bannerCopy(input);
  const maxWidth = width - textStart - 28;
  const fitted = fitText(ctx, full, maxWidth, 34, 20);
  const slide = easeOutCubic(t);
  const x = textStart + (1 - slide) * (width - textStart);

  ctx.save();
  ctx.beginPath();
  ctx.rect(textStart - 8, 0, width - textStart, height);
  ctx.clip();
  ctx.font = `600 ${fitted.fontSize}px ${CANVAS_FONT_FAMILY}`;
  ctx.fillStyle = inkOn(input.primary);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(fitted.text, x, height / 2 + 1);
  ctx.restore();
}

function drawTypingLine({ ctx, spec, input, image, t, caret }: DrawArgs): void {
  const { width, height } = spec;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = input.accent;
  ctx.fillRect(0, 0, 10, height);

  const textStart = image ? drawMiniMark(ctx, image, height, input.primary) : 36;
  const full = bannerCopy(input);
  const maxWidth = width - textStart - 28;
  const fitted = fitText(ctx, full, maxWidth, 34, 20);
  const progress = clamp01(t);
  const count = progress >= 1 ? fitted.text.length : Math.floor(fitted.text.length * progress);
  const shown = fitted.text.slice(0, count);
  const ink = inkOnWhite(input.primary);

  ctx.font = `600 ${fitted.fontSize}px ${CANVAS_FONT_FAMILY}`;
  ctx.fillStyle = ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(shown, textStart, height / 2 + 1);

  if (caret && progress < 1) {
    const caretX = textStart + ctx.measureText(shown).width + 4;
    ctx.fillStyle = input.accent;
    const caretH = fitted.fontSize * 0.82;
    ctx.fillRect(caretX, height / 2 - caretH / 2, 5, caretH);
  }
}

function drawMiniMark(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  height: number,
  ring: string,
): number {
  const radius = 36;
  const cx = 22 + radius;
  const cy = height / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  drawCover(ctx, image, cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  ctx.stroke();
  return cx + radius + 20;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const iw = "width" in image ? Number(image.width) : 0;
  const ih = "height" in image ? Number(image.height) : 0;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(image, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  preferred: number,
  minimum: number,
): { fontSize: number; text: string } {
  let size = preferred;
  const apply = (next: number) => {
    ctx.font = `600 ${next}px ${CANVAS_FONT_FAMILY}`;
  };
  apply(size);
  while (size > minimum && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    apply(size);
  }
  let shown = text;
  if (ctx.measureText(shown).width > maxWidth) {
    while (shown.length > 1 && ctx.measureText(`${shown}…`).width > maxWidth) {
      shown = shown.slice(0, -1);
    }
    shown = `${shown}…`;
  }
  return { fontSize: size, text: shown };
}

function chevronRight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - size / 2);
  ctx.lineTo(x + size * 0.55, y);
  ctx.lineTo(x, y + size / 2);
  ctx.stroke();
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function easeOutCubic(value: number): number {
  const t = clamp01(value);
  return 1 - (1 - t) ** 3;
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}
