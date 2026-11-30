import { useState } from "react";
import { copyRich, copyText } from "../lib/clipboard";
import { cloneSignature, sampleSignature } from "../lib/defaults";
import { encodeSignatureGif, gifCacheKey, type EncodedGif } from "../lib/gif/encode";
import { slugify } from "../lib/format";
import { assetHost, maybeHostGif } from "../lib/hosting";
import { loadLogo, releaseLogo, type LoadedLogo } from "../lib/logo";
import { buildSignature } from "../lib/signatureHtml";
import type { SignatureInput } from "../lib/types";
import { DetailsForm } from "./DetailsForm";
import { ExportPanel } from "./ExportPanel";
import { InstallGuide } from "./InstallGuide";
import { PreviewPane } from "./PreviewPane";

interface StoredGif extends EncodedGif {
  url: string;
  key: string;
}

export default function App() {
  const [input, setInput] = useState<SignatureInput>(() => cloneSignature(sampleSignature));
  const [logo, setLogo] = useState<LoadedLogo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [gif, setGif] = useState<StoredGif | null>(null);
  const [showGif, setShowGif] = useState(false);
  const [encoding, setEncoding] = useState(false);
  const [status, setStatus] = useState("");

  const cacheKey = gifCacheKey(input, logo?.token ?? "");
  const stale = gif !== null && gif.key !== cacheKey;

  function patch(partial: Partial<SignatureInput>) {
    setInput((current) => ({ ...current, ...partial }));
  }

  async function handleLogo(file: File | null) {
    if (!file) {
      setLogo((current) => {
        releaseLogo(current);
        return null;
      });
      setLogoError(null);
      return;
    }
    try {
      const next = await loadLogo(file);
      setLogo((current) => {
        releaseLogo(current);
        return next;
      });
      setLogoError(null);
    } catch (error) {
      setLogoError(error instanceof Error ? error.message : "Could not read that image.");
    }
  }

  function reset() {
    setInput(cloneSignature(sampleSignature));
    setLogo((current) => {
      releaseLogo(current);
      return null;
    });
    setLogoError(null);
    setStatus("Sample details restored.");
  }

  async function buildGif(snapshot: SignatureInput, image: CanvasImageSource | null, key: string): Promise<StoredGif> {
    setEncoding(true);
    setStatus("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 30));
      const encoded = await encodeSignatureGif(snapshot, image);
      const filename = `signature-${slugify(snapshot.fullName)}.gif`;
      const hostedUrl = await maybeHostGif(assetHost, encoded.blob, filename);
      if (hostedUrl) setInput((current) => ({ ...current, gifUrl: hostedUrl }));
      const url = URL.createObjectURL(encoded.blob);
      const stored: StoredGif = { ...encoded, url, key };
      setGif((current) => {
        if (current) URL.revokeObjectURL(current.url);
        return stored;
      });
      setShowGif(true);
      return stored;
    } finally {
      setEncoding(false);
    }
  }

  async function download() {
    try {
      const snapshot = cloneSignature(input);
      const image = logo?.image ?? null;
      const key = gifCacheKey(snapshot, logo?.token ?? "");
      const stored = gif && gif.key === key ? gif : await buildGif(snapshot, image, key);
      const filename = `signature-${slugify(snapshot.fullName)}.gif`;
      const link = document.createElement("a");
      link.href = stored.url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setStatus(`Downloaded ${filename}. Upload it, then paste the public URL below.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not build the GIF.");
    }
  }

  async function copyHtml() {
    try {
      const doc = buildSignature(input);
      await copyText(doc.html);
      setStatus(
        doc.imageReady
          ? "Copied the HTML."
          : "Copied the HTML. It still points at a placeholder image. Add the public GIF URL, then copy again.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not copy the HTML.");
    }
  }

  async function copyRendered() {
    try {
      const doc = buildSignature(input);
      await copyRich(doc.html, doc.plain);
      setStatus(
        doc.imageReady
          ? "Copied the rendered signature. Paste it into Gmail, Outlook, or Apple Mail."
          : "Copied the rendered signature. The image is still a placeholder. Upload the GIF, paste its URL, and copy again before you install it.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not copy the signature.");
    }
  }

  return (
    <div className="min-h-screen">
      <div className="h-1 bg-pine" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine font-serif text-lg text-paper" aria-hidden="true">
              S
            </span>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Signature Builder</h1>
              <p className="mt-1 text-sm text-muted">by Good Timber Studio</p>
            </div>
          </div>
          <a href="#preview" className="mt-2 text-sm font-semibold text-pine lg:hidden">
            Preview
          </a>
        </header>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          Fill in your details, pick an animation, and leave with a signature you can paste into Gmail, Outlook, and Apple Mail.
        </p>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
          <DetailsForm
            input={input}
            logo={logo}
            logoError={logoError}
            onChange={patch}
            onLogo={(file) => void handleLogo(file)}
            onReset={reset}
          />
          <div id="preview" className="space-y-6 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-auto lg:pr-1">
            <PreviewPane
              input={input}
              image={logo?.image ?? null}
              gifUrl={gif?.url ?? null}
              showGif={showGif}
              stale={stale}
              onToggleGif={setShowGif}
            />
            <ExportPanel
              input={input}
              gif={gif}
              encoding={encoding}
              onGifUrl={(gifUrl) => patch({ gifUrl })}
              onDownload={() => void download()}
              onCopyHtml={() => void copyHtml()}
              onCopyRendered={() => void copyRendered()}
            />
            <InstallGuide />
            <p className="sr-only" aria-live="polite">
              {status}
            </p>
            {status ? <p className="text-sm leading-6 text-ink">{status}</p> : null}
          </div>
        </div>

        <footer className="mt-10 border-t border-line pt-6 text-sm leading-6 text-muted">
          <p>Signature Builder by Good Timber Studio.</p>
          <p className="mt-1">
            Your details stay in this browser. The moving part of the signature is a GIF because email clients do not run CSS or JavaScript animation.
          </p>
        </footer>
      </div>
    </div>
  );
}
