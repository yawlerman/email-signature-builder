const GUIDES = [
  {
    id: "gmail",
    title: "Gmail",
    steps: [
      "Download the GIF and upload it where a browser can open the image file directly.",
      "Paste that address into GIF URL, then choose Copy rendered signature.",
      "In Gmail, open Settings → See all settings → General → Signature.",
      "Create a signature, paste, then scroll down and save changes.",
    ],
  },
  {
    id: "outlook-web",
    title: "Outlook on the web",
    steps: [
      "Paste the public GIF URL, then copy the rendered signature.",
      "Open Settings → Mail → Compose and reply.",
      "Paste into Email signature and save.",
    ],
  },
  {
    id: "outlook-desktop",
    title: "Outlook for Windows",
    steps: [
      "File → Options → Mail → Signatures. Create one and paste the rendered signature.",
      "Classic Outlook shows only the first frame of a GIF. That frame is the finished logo, badge, or line, so the signature still reads.",
      "Outlook on the web and Outlook for Mac play the animation.",
    ],
  },
  {
    id: "apple-mail",
    title: "Apple Mail",
    steps: [
      "Paste the public GIF URL, then copy the rendered signature.",
      "Mail → Settings → Signatures. Choose the account and add a signature.",
      "Uncheck “Always match my default message font” before you paste, or Mail may restyle it.",
      "Paste. Apple Mail on Mac and iPhone plays GIFs.",
    ],
  },
];

export function InstallGuide() {
  return (
    <section className="rounded-2xl border border-line bg-surface px-5 shadow-[0_16px_40px_-28px_rgba(28,25,21,0.55)] sm:px-6" aria-labelledby="install-heading">
      <div className="border-b border-line py-4">
        <h2 id="install-heading" className="text-sm font-semibold">
          Install
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Send yourself a test message after pasting. Some apps hide images until the reader allows them. The words stay as text, so the phone, email, and links still work when images are off.
        </p>
      </div>
      {GUIDES.map((guide) => (
        <details key={guide.id} className="group border-b border-line last:border-b-0">
          <summary className="cursor-pointer list-none py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <span className="mr-2 text-muted group-open:hidden" aria-hidden="true">
              +
            </span>
            <span className="mr-2 hidden text-muted group-open:inline" aria-hidden="true">
              –
            </span>
            {guide.title}
          </summary>
          <ol className="list-decimal space-y-1.5 pb-4 pl-5 text-sm leading-6 text-muted">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}
