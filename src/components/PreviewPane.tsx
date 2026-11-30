import { useEffect, useState } from "react";
import { styleOf } from "../lib/gif/timeline";
import type { SignatureInput } from "../lib/types";
import { SignatureLive } from "./SignatureLive";

export function PreviewPane({
  input,
  image,
  gifUrl,
  showGif,
  stale,
  onToggleGif,
}: {
  input: SignatureInput;
  image: CanvasImageSource | null;
  gifUrl: string | null;
  showGif: boolean;
  stale: boolean;
  onToggleGif: (show: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const spec = styleOf(input);
  const showingFile = showGif && Boolean(gifUrl);

  return (
    <section className="rounded-2xl border border-line bg-surface shadow-[0_16px_40px_-28px_rgba(28,25,21,0.55)]" aria-labelledby="preview-heading">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 id="preview-heading" className="text-sm font-semibold">
            Preview
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-5 text-muted">
            {reduced
              ? "Animation is paused here because your system asks for reduced motion. The exported GIF still moves."
              : showingFile
                ? "This is the exported GIF. Mail apps play the same file."
                : "Live preview. Mail apps play this as a GIF."}
          </p>
        </div>
        <div className="flex rounded-full border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Preview source">
          <button
            type="button"
            className={`rounded-full px-3 py-1.5 ${showingFile ? "text-muted" : "bg-pine text-white"}`}
            aria-pressed={!showingFile}
            onClick={() => onToggleGif(false)}
          >
            Live
          </button>
          <button
            type="button"
            className={`rounded-full px-3 py-1.5 disabled:text-muted/50 ${showingFile ? "bg-pine text-white" : "text-muted"}`}
            aria-pressed={showingFile}
            disabled={!gifUrl}
            onClick={() => onToggleGif(true)}
          >
            Exported GIF
          </button>
        </div>
      </div>
      {stale && gifUrl ? (
        <p className="border-b border-line bg-[#faf6ee] px-5 py-2 text-xs leading-5 text-ink">
          The form changed after this GIF was made. Download it again before you upload the file.
        </p>
      ) : null}
      <div className="px-5 py-5">
        <p className="text-xs text-muted">
          To <span className="text-ink">Alex Rivera</span>
        </p>
        <p className="text-xs text-muted">
          Subject <span className="text-ink">Introduction</span>
        </p>
        <div className="mt-4 rounded-xl bg-white px-4 py-4 text-[15px] leading-6" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
          <p>Hi Alex,</p>
          <p className="mt-3">It was good to meet you. My details are below.</p>
          <p className="mt-3">Best,</p>
          <div className="mt-4 overflow-x-auto">
            <SignatureLive
              input={input}
              image={image}
              gifUrl={gifUrl}
              showGif={showingFile}
              reduced={reduced}
            />
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted">
          {spec.name} is drawn at {spec.width}×{spec.height} and shown at {spec.displayWidth}×{spec.displayHeight}, so it stays sharp on retina screens.
        </p>
      </div>
    </section>
  );
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}
