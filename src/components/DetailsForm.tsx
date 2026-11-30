import { useEffect, useRef, useState, type ReactNode } from "react";
import { normalizeHex } from "../lib/color";
import type { LoadedLogo } from "../lib/logo";
import { fieldClass } from "../lib/ui";
import { MAX_SOCIALS, PLATFORMS, type AnimationId, type LoopMode, type SignatureInput, type SocialPlatform } from "../lib/types";
import { STYLE_LIST } from "../lib/gif/styles";

const LOOPS: { id: LoopMode; label: string }[] = [
  { id: "forever", label: "Forever" },
  { id: "thrice", label: "3 times" },
  { id: "once", label: "Once" },
];

export function DetailsForm({
  input,
  logo,
  logoError,
  onChange,
  onLogo,
  onReset,
}: {
  input: SignatureInput;
  logo: LoadedLogo | null;
  logoError: string | null;
  onChange: (patch: Partial<SignatureInput>) => void;
  onLogo: (file: File | null) => void;
  onReset: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function restore() {
    if (fileRef.current) fileRef.current.value = "";
    onReset();
  }

  return (
    <form
      className="rounded-2xl border border-line bg-surface shadow-[0_16px_40px_-28px_rgba(28,25,21,0.55)]"
      onSubmit={(event) => event.preventDefault()}
    >
      <section className="border-b border-line p-5 sm:p-6">
        <h2 className="text-sm font-semibold">Your details</h2>
        <p className="mt-1 text-sm leading-6 text-muted">These stay as real text in the email, so people can copy them and the links work.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input
              className={fieldClass}
              value={input.fullName}
              autoComplete="name"
              maxLength={80}
              onChange={(event) => onChange({ fullName: event.target.value })}
            />
          </Field>
          <Field label="Job title">
            <input
              className={fieldClass}
              value={input.jobTitle}
              autoComplete="organization-title"
              maxLength={60}
              onChange={(event) => onChange({ jobTitle: event.target.value })}
            />
          </Field>
          <Field label="Company">
            <input
              className={fieldClass}
              value={input.company}
              autoComplete="organization"
              maxLength={80}
              onChange={(event) => onChange({ company: event.target.value })}
            />
          </Field>
          <Field label="Phone">
            <input
              className={fieldClass}
              value={input.phone}
              type="tel"
              autoComplete="tel"
              maxLength={40}
              onChange={(event) => onChange({ phone: event.target.value })}
            />
          </Field>
          <Field label="Email">
            <input
              className={fieldClass}
              value={input.email}
              type="email"
              autoComplete="email"
              spellCheck={false}
              maxLength={80}
              onChange={(event) => onChange({ email: event.target.value })}
            />
          </Field>
          <Field label="Website">
            <input
              className={fieldClass}
              value={input.website}
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              maxLength={160}
              onChange={(event) => onChange({ website: event.target.value })}
            />
          </Field>
        </div>
      </section>

      <section className="border-b border-line p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold">Social links</h2>
          <p className="text-xs text-muted">Up to {MAX_SOCIALS}. Blank ones are left out.</p>
        </div>
        <div className="mt-4 space-y-3">
          {input.socials.map((social, index) => (
            <div key={social.id} className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor={`platform-${social.id}`}>
                Social {index + 1} platform
              </label>
              <select
                id={`platform-${social.id}`}
                className={`${fieldClass} sm:w-36`}
                value={social.platform}
                onChange={(event) =>
                  onChange({
                    socials: input.socials.map((item) =>
                      item.id === social.id
                        ? { ...item, platform: event.target.value as SocialPlatform }
                        : item,
                    ),
                  })
                }
              >
                {PLATFORMS.map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.label}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor={`url-${social.id}`}>
                Social {index + 1} URL
              </label>
              <input
                id={`url-${social.id}`}
                className={`${fieldClass} min-w-0 flex-1`}
                value={social.url}
                inputMode="url"
                spellCheck={false}
                placeholder="https://"
                onChange={(event) =>
                  onChange({
                    socials: input.socials.map((item) =>
                      item.id === social.id ? { ...item, url: event.target.value } : item,
                    ),
                  })
                }
              />
              <button
                type="button"
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-ink"
                onClick={() => onChange({ socials: input.socials.filter((item) => item.id !== social.id) })}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 text-sm font-semibold text-pine disabled:text-muted"
          disabled={input.socials.length >= MAX_SOCIALS}
          onClick={() => {
            const used = new Set(input.socials.map((item) => item.platform));
            const platform = PLATFORMS.find((item) => !used.has(item.id))?.id ?? "linkedin";
            onChange({
              socials: [...input.socials, { id: crypto.randomUUID(), platform, url: "" }],
            });
          }}
        >
          Add social link
        </button>
      </section>

      <section className="border-b border-line p-5 sm:p-6">
        <h2 className="text-sm font-semibold">Brand</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          The logo is drawn into the animation. PNG, JPG, WebP, or GIF, under 4 MB. Square images sit best in the ring.
        </p>
        <div className="mt-4">
          <label className="block">
            <span className="text-sm font-medium">Logo or headshot</span>
            <input
              ref={fileRef}
              className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-pine file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(event) => onLogo(event.target.files?.[0] ?? null)}
            />
          </label>
          {logo ? (
            <div className="mt-3 flex items-center gap-3">
              <img src={logo.url} alt="" className="size-12 rounded-full object-cover" />
              <div className="min-w-0">
                <p className="truncate text-sm">{logo.name}</p>
                <button
                  type="button"
                  className="text-sm font-medium text-pine"
                  onClick={() => {
                    if (fileRef.current) fileRef.current.value = "";
                    onLogo(null);
                  }}
                >
                  Remove image
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">No image yet. The logo ring uses your initials.</p>
          )}
          {logoError ? (
            <p className="mt-2 text-sm text-danger" role="alert">
              {logoError}
            </p>
          ) : null}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ColorField label="Primary" value={input.primary} onChange={(primary) => onChange({ primary })} />
          <ColorField label="Accent" value={input.accent} onChange={(accent) => onChange({ accent })} />
        </div>
      </section>

      <section className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold">Animation</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Mail apps can't run CSS or JavaScript, so this part is exported as a GIF. The tagline is used by the slide and typing styles. The badge label is the pulse. A blank tagline falls back to your company.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Tagline">
            <input
              className={fieldClass}
              value={input.tagline}
              maxLength={60}
              onChange={(event) => onChange({ tagline: event.target.value })}
            />
          </Field>
          <Field label="Badge label" hint="Links to your website.">
            <input
              className={fieldClass}
              value={input.badgeLabel}
              maxLength={28}
              onChange={(event) => onChange({ badgeLabel: event.target.value })}
            />
          </Field>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Animation style">
          {STYLE_LIST.map((style) => {
            const selected = input.animation === style.id;
            return (
              <label
                key={style.id}
                className={`cursor-pointer rounded-xl border p-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pine ${
                  selected ? "border-pine bg-pine/5" : "border-line hover:border-pine/30"
                }`}
              >
                <input
                  type="radio"
                  name="animation"
                  value={style.id}
                  checked={selected}
                  className="sr-only"
                  onChange={() => onChange({ animation: style.id as AnimationId })}
                />
                <span className="block text-sm font-semibold">{style.name}</span>
                <span className="mt-1 block text-xs leading-5 text-muted">{style.blurb}</span>
              </label>
            );
          })}
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">How many times the GIF plays</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LOOPS.map((loop) => {
              const selected = input.loop === loop.id;
              return (
                <label
                  key={loop.id}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pine ${
                    selected ? "border-pine bg-pine text-white" : "border-line text-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="loop"
                    value={loop.id}
                    checked={selected}
                    className="sr-only"
                    onChange={() => onChange({ loop: loop.id })}
                  />
                  {loop.label}
                </label>
              );
            })}
          </div>
        </fieldset>
        <button type="button" className="mt-5 text-sm font-medium text-muted hover:text-ink" onClick={restore}>
          Restore sample details
        </button>
      </section>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1.5 block text-xs leading-5 text-muted">{hint}</span> : null}
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <span className="mt-1.5 flex items-center gap-2">
        <input
          type="color"
          value={value}
          aria-label={`${label} color picker`}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-surface p-1"
        />
        <input
          className={fieldClass}
          value={draft}
          spellCheck={false}
          onChange={(event) => {
            setDraft(event.target.value);
            const next = normalizeHex(event.target.value);
            if (next) onChange(next);
          }}
          onBlur={() => setDraft(value)}
        />
      </span>
    </label>
  );
}
