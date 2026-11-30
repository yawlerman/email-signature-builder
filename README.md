# Signature Builder

A small, static tool for building an email signature with one animated element. You fill in your details, pick an animation, and leave with a GIF plus HTML you can paste into Gmail, Outlook, or Apple Mail.

Signature Builder is by [Good Timber Studio](https://goodtimber.studio). It does not create accounts, take payment, or store what you type. The GIF is encoded in your browser.

The form opens with sample details (a fictional Jordan Hale at Good Timber Studio) so the preview is filled on the first load. Replace them with your own.

## Run it locally

Requires Node.js 18.20 or newer.

```bash
npm install
npm run dev
```

Open the URL Astro prints (usually `http://localhost:4321`).

```bash
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`.

## Deploy

`render.yaml` describes one Render static site:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Pull request previews: automatic

Render’s current Blueprint field for that is `previews.generation: automatic`. It replaces the deprecated `pullRequestPreviewsEnabled: true` flag and has the same effect.

In the Render Dashboard, create a Blueprint from this repository (or create a Static Site by hand with the same build command and publish directory). This repository does not create the service for you. Static sites have a [free tier](https://render.com/pricing); bandwidth and build minutes past the workspace allowance can cost money.

The site is a single static page. It does not need a rewrite to `index.html`.

## How export works

Email clients do not run CSS or JavaScript animation, so the moving part is an animated GIF. Name, title, phone, email, and links stay as text in a table with inline styles.

1. **Download GIF.** The file is 2× the size it is displayed at, and the HTML sets the smaller width and height.
2. **Copy HTML.** The table source, for a client or tool that wants markup.
3. **Copy rendered signature.** A rich-text copy for Gmail’s signature editor, Outlook, and Apple Mail.

There is no image host yet. Upload the GIF somewhere public (a site or CDN that serves the image file itself), paste that URL into **GIF URL**, and copy again. Until you do, the HTML uses `https://example.com/your-signature.gif`.

A later hosting step can plug in at `src/lib/hosting.ts` (`SignatureAssetHost`). After a GIF is encoded, `maybeHostGif` will fill the URL field if a host is set.

### Animation styles

| Style | What moves |
| --- | --- |
| Logo ring | A highlight travels around your logo or initials. The mark itself stays still. |
| Pulse badge | A call-to-action pill breathes. It links to your website. |
| Slide banner | Your tagline slides into a brand-colored bar. |
| Typing line | Your tagline types on, then holds. |

Frame delay is 100ms. Several mail clients clamp anything faster. The GIF’s first frame is a finished frame, because classic Outlook for Windows only shows that frame.

Loop choices: forever, 3 times, or once. “3 times” writes Netscape loop count 3. “Once” omits the loop extension.

The live preview uses the same drawing code as the GIF. Social links are text, not icons, so they do not need extra hosted files. The type in the GIF is Outfit, rasterized into the image. The HTML text is Arial, which mail clients actually have.

GIFs are encoded with [gifenc](https://github.com/mattdesl/gifenc). It is a small pure-JavaScript encoder, so the page does not need a WASM binary or a worker script, it is fast enough at signature size, and it can set the Netscape loop count (forever, a fixed count, or once).

Measured in Chrome from the sample signature, with the GIF at 2× display size:

| Style | File |
| --- | --- |
| Logo ring, initials | about 35 KB (200×200) |
| Pulse badge | about 32 KB (640×128) |
| Slide banner | about 33 KB (640×128) |
| Typing line | about 38 KB (640×128) |
| Logo ring with a busy photo | about 108 KB |

All of those are under the 200 KB target. A noisy photograph is the heavy case. Flat logos stay small because most of each frame is the same color.

## Known limits

- Classic Outlook for Windows shows only the GIF’s first frame. That frame is the finished mark, badge, or line.
- The GIF is opaque white. Transparency is unreliable in Outlook, and dark-mode mail apps may show a white box behind the animation.
- One image per signature. That is the only file you have to host.
- Images are often blocked until the recipient allows them. The words and links still work.
- Apple Mail can restyle a pasted signature if “Always match my default message font” is checked.
- A busy headshot makes a larger GIF than initials or a flat logo. The encoder drops colors and frames when a file would otherwise pass 160 KB, and warns above 200 KB.
- Nothing is saved on a server. Refreshing the page clears the form.
