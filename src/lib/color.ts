export function normalizeHex(input: string): string | null {
  let value = input.trim().toLowerCase();
  if (!value) return null;
  if (!value.startsWith("#")) value = `#${value}`;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  return null;
}

export function hexToRgb(input: string): [number, number, number] {
  const hex = normalizeHex(input) ?? "#1f3d32";
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const mix = (from: number, to: number) => from + (to - from) * t;
  return rgbToHex(mix(ar, br), mix(ag, bg), mix(ab, bb));
}

function channelLuminance(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function contrast(a: string, b: string): number {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const lum = (r: number, g: number, b: number) =>
    0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
  const l1 = lum(ar, ag, ab);
  const l2 = lum(br, bg, bb);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** Text color that stays readable on a solid brand fill. */
export function inkOn(background: string): string {
  return contrast(background, "#ffffff") >= contrast(background, "#1c1915") ? "#ffffff" : "#1c1915";
}

/**
 * Brand color for type that sits on white. Light picks are darkened so the
 * HTML part of the signature stays readable. The GIF fill still uses the
 * color as entered.
 */
export function inkOnWhite(color: string): string {
  if (contrast(color, "#ffffff") >= 3) return normalizeHex(color) ?? "#1f3d32";
  return mixHex(color, "#1c1915", 0.62);
}
