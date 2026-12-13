// Picks the text colour for the site's primary colour, so the chat's buttons stay readable on any primary:
// Infima's inverse text colour is white in light mode whatever the primary is, which fails on yellow or pastel.
const LIGHT_INK = '#ffffff';
const DARK_INK = '#0b0d12';
/** WCAG relative luminance of DARK_INK. */
const DARK_INK_LUMINANCE = 0.00403;

type Rgb = [number, number, number];

/** Reads #rgb, #rrggbb (alpha ignored) and rgb()/rgba(); anything else, such as a color-mix(), gives null. */
export function rgbOf(color: string): Rgb | null {
  const value = color.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value)?.[1];
  if (hex !== undefined) {
    const full = hex.length <= 4 ? Array.from(hex.slice(0, 3), (digit) => digit + digit).join('') : hex.slice(0, 6);
    return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16)) as Rgb;
  }
  const channels = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(value);
  if (channels) {
    return [Number(channels[1]), Number(channels[2]), Number(channels[3])];
  }
  return null;
}

/** WCAG 2 relative luminance. */
function luminanceOf(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** The ink with more contrast on the given colour, or null when the colour can't be read. */
export function accentInkFor(color: string): string | null {
  const rgb = rgbOf(color);
  if (!rgb) {
    return null;
  }
  const background = luminanceOf(rgb);
  const light = contrast(background, 1);
  const dark = contrast(background, DARK_INK_LUMINANCE);
  return light >= dark ? LIGHT_INK : DARK_INK;
}

export const forTests = { luminanceOf, DARK_INK, DARK_INK_LUMINANCE };
