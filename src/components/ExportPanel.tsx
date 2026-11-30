import { formatBytes } from "../lib/format";
import type { EncodedGif } from "../lib/gif/encode";
import { buildSignature } from "../lib/signatureHtml";
import type { SignatureInput } from "../lib/types";
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "../lib/ui";

export function ExportPanel({
  input,
  gif,
  encoding,
  onGifUrl,
  onDownload,
  onCopyHtml,
  onCopyRendered,
}: {
  input: SignatureInput;
  gif: (EncodedGif & { url: string }) | null;
  encoding: boolean;
  onGifUrl: (url: string) => void;
  onDownload: () => void;
  onCopyHtml: () => void;
  onCopyRendered: () => void;
}) {
  const doc = buildSignature(input);
  const loopLabel = input.loop === "forever" ? "loops forever" : input.loop === "once" ? "plays once" : "plays 3 times";

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_40px_-28px_rgba(28,25,21,0.55)] sm:p-6" aria-labelledby="export-heading">
      <h2 id="export-heading" className="text-sm font-semibold">
        Export
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted">
        Download the GIF, put it somewhere public, paste that address below, then copy the signature.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button type="button" className={primaryButtonClass} disabled={encoding} onClick={onDownload}>
          {encoding ? "Encoding GIF…" : "Download GIF"}
        </button>
        <button type="button" className={secondaryButtonClass} onClick={onCopyHtml}>
          Copy HTML
        </button>
        <button type="button" className={secondaryButtonClass} onClick={onCopyRendered}>
          Copy rendered signature
        </button>
      </div>
      {gif ? (
        <p className={`mt-3 text-sm leading-6 ${gif.blob.size > 200 * 1024 ? "text-danger" : "text-ink"}`}>
          Last export: {formatBytes(gif.blob.size)} · {gif.width}×{gif.height} px, shown at {gif.displayWidth}×
          {gif.displayHeight} · {gif.frames} frames · {loopLabel}.
          {gif.note ? ` ${gif.note}` : ""}
        </p>
      ) : (
        <p className="mt-3 text-sm leading-6 text-muted">The GIF is built in your browser when you download it. Nothing is uploaded.</p>
      )}

      <label className="mt-5 block">
        <span className="text-sm font-medium">GIF URL</span>
        <input
          className={`${fieldClass} mt-1.5`}
          value={input.gifUrl}
          inputMode="url"
          spellCheck={false}
          placeholder="https://cdn.example.com/jordan-hale.gif"
          onChange={(event) => onGifUrl(event.target.value)}
        />
      </label>
      <p className="mt-2 text-sm leading-6 text-muted">
        The signature HTML points at this address. Use a link that opens the image itself, not a page about the file. Until you paste one, the HTML uses {doc.imageUrl}.
      </p>
      {doc.imageReady ? null : (
        <p className="mt-3 rounded-lg border border-gold/40 bg-[#faf6ee] px-3 py-2 text-sm leading-6 text-ink">
          Recipients will not see the animation until this is a public image URL. Download the GIF, upload it, paste the URL, then copy the signature again.
        </p>
      )}

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-pine">View HTML</summary>
        <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-paper p-3 text-xs leading-5 break-all whitespace-pre-wrap text-ink">
          {doc.html}
        </pre>
      </details>
    </section>
  );
}
