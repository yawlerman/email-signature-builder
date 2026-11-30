export const CANVAS_FONT_FAMILY = '"Outfit Variable", sans-serif';

export async function ensureCanvasFont(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts?.load) return;
  await document.fonts.load(`600 32px ${CANVAS_FONT_FAMILY}`);
  await document.fonts.ready;
}
