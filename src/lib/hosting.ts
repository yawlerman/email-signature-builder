/**
 * Phase 2 seam. The MVP does not host GIF files.
 *
 * A host uploads the encoded bytes and returns a public HTTPS URL.
 * Set `assetHost` to an implementation and the builder will write that URL
 * into the GIF URL field after each export. Signature HTML already reads
 * from that field, so no export code needs to change.
 */
export interface SignatureAssetHost {
  uploadGif(bytes: Uint8Array, filename: string): Promise<string>;
}

export const assetHost: SignatureAssetHost | null = null;

export const PLACEHOLDER_GIF_URL = "https://example.com/your-signature.gif";

export interface ResolvedGifUrl {
  url: string;
  /** True when the URL can be fetched by a mail client as an image. */
  ready: boolean;
}

export function resolveGifUrl(userUrl: string): ResolvedGifUrl {
  const trimmed = userUrl.trim();
  if (!trimmed) return { url: PLACEHOLDER_GIF_URL, ready: false };
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { url: trimmed, ready: false };
    }
    const placeholderHost = url.hostname === "example.com" || url.hostname.endsWith(".example.com");
    return { url: trimmed, ready: !placeholderHost };
  } catch {
    return { url: trimmed, ready: false };
  }
}

export async function maybeHostGif(
  host: SignatureAssetHost | null,
  blob: Blob,
  filename: string,
): Promise<string | null> {
  if (!host) return null;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return host.uploadGif(bytes, filename);
}
