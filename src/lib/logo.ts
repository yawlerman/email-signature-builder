export interface LoadedLogo {
  name: string;
  url: string;
  token: string;
  image: ImageBitmap;
}

const MAX_BYTES = 4 * 1024 * 1024;

export async function loadLogo(file: File): Promise<LoadedLogo> {
  if (file.size > MAX_BYTES) throw new Error("Use an image under 4 MB.");
  const allowedType = /^image\/(png|jpeg|webp|gif)$/.test(file.type);
  const allowedName = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
  if (!allowedType && !allowedName) throw new Error("Use a PNG, JPG, WebP, or GIF.");

  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    image = await createImageBitmap(file);
  }
  if (!image.width || !image.height) {
    image.close();
    throw new Error("That image has no pixels to draw.");
  }
  return {
    name: file.name,
    url: URL.createObjectURL(file),
    token: crypto.randomUUID(),
    image,
  };
}

export function releaseLogo(logo: LoadedLogo | null): void {
  if (!logo) return;
  URL.revokeObjectURL(logo.url);
  logo.image.close();
}
