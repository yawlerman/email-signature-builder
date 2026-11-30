import { useEffect, useRef } from "react";
import { drawFrame } from "../lib/gif/draw";
import { ensureCanvasFont } from "../lib/gif/font";
import { previewAt, restingSample, styleOf } from "../lib/gif/timeline";
import type { SignatureInput } from "../lib/types";

export function AnimatedMark({
  input,
  image,
  reduced,
}: {
  input: SignatureInput;
  image: CanvasImageSource | null;
  reduced: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const spec = styleOf(input);
  const watch = [
    input.animation,
    input.fullName,
    input.company,
    input.tagline,
    input.badgeLabel,
    input.primary,
    input.accent,
    reduced ? "still" : "play",
  ].join("|");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let cancel = false;
    const handle = { frame: 0 };
    const paint = (t: number, caret: boolean) => {
      try {
        drawFrame({ ctx: context, spec: styleOf(input), input, image, t, caret });
      } catch {
        // The logo can be replaced between frames.
      }
    };

    void (async () => {
      await ensureCanvasFont();
      if (cancel) return;
      if (reduced) {
        const rest = restingSample(styleOf(input));
        paint(rest.t, rest.caret);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        if (cancel) return;
        const sample = previewAt(styleOf(input), input, now - start);
        paint(sample.t, sample.caret);
        handle.frame = requestAnimationFrame(tick);
      };
      handle.frame = requestAnimationFrame(tick);
    })();

    return () => {
      cancel = true;
      cancelAnimationFrame(handle.frame);
    };
  }, [watch, image, input]);

  return (
    <div style={{ width: "100%", maxWidth: spec.displayWidth }}>
      <canvas
        ref={ref}
        width={spec.width}
        height={spec.height}
        className="block h-auto w-full"
        aria-hidden="true"
      />
    </div>
  );
}
