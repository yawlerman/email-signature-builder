import type { CSSProperties } from "react";
import { inkOnWhite } from "../lib/color";
import { EMAIL } from "../lib/emailStyle";
import { buildSignature, signatureLineColor, type SignatureLine } from "../lib/signatureHtml";
import { styleOf } from "../lib/gif/timeline";
import type { SignatureInput } from "../lib/types";
import { AnimatedMark } from "./AnimatedMark";

export function SignatureLive({
  input,
  image,
  gifUrl,
  showGif,
  reduced,
}: {
  input: SignatureInput;
  image: CanvasImageSource | null;
  gifUrl: string | null;
  showGif: boolean;
  reduced: boolean;
}) {
  const doc = buildSignature(input);
  const spec = styleOf(input);
  const link = inkOnWhite(input.primary);
  const visual =
    showGif && gifUrl ? (
      <img
        src={gifUrl}
        alt={doc.alt}
        width={spec.displayWidth}
        height={spec.displayHeight}
        className="block h-auto w-full"
      />
    ) : (
      <div role="img" aria-label={doc.alt}>
        <AnimatedMark input={input} image={image} reduced={reduced} />
      </div>
    );

  const text = (
    <div style={{ fontFamily: EMAIL.font, minWidth: 0 }}>
      {doc.lines.map((line, lineIndex) => {
        const pad = lineIndex === doc.lines.length - 1 ? 0 : 2;
        return (
          <p key={line.role} style={paragraphStyle(line.role, link, pad)}>
            {line.runs.map((run, index) => {
              const color = run.color ?? signatureLineColor(line.role, link);
              if (run.href) {
                return (
                  <a
                    key={index}
                    href={run.href}
                    style={{ color, textDecoration: "none" }}
                    onClick={(event) => event.preventDefault()}
                  >
                    {run.text}
                  </a>
                );
              }
              return (
                <span key={index} style={run.color ? { color: run.color } : undefined}>
                  {run.text}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );

  if (spec.kind === "mark") {
    return (
      <div className="flex items-center" style={{ gap: EMAIL.columnGap }}>
        <div className="shrink-0" style={{ width: spec.displayWidth }}>
          {visual}
        </div>
        {text}
      </div>
    );
  }

  return (
    <div>
      {text}
      <div style={{ marginTop: EMAIL.bannerGap, maxWidth: spec.displayWidth }}>{visual}</div>
    </div>
  );
}

function paragraphStyle(role: SignatureLine["role"], link: string, pad: number): CSSProperties {
  return {
    fontFamily: EMAIL.font,
    color: signatureLineColor(role, link),
    fontSize: role === "name" ? EMAIL.nameSize : EMAIL.bodySize,
    lineHeight: role === "name" ? EMAIL.nameLine : EMAIL.bodyLine,
    fontWeight: role === "name" || role === "company" ? 700 : 400,
    margin: 0,
    paddingBottom: pad,
    wordBreak: "break-word",
  };
}
