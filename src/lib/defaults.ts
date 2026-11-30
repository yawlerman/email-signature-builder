import type { SignatureInput } from "./types";

function freezeSignature(input: SignatureInput): SignatureInput {
  for (const social of input.socials) Object.freeze(social);
  Object.freeze(input.socials);
  return Object.freeze(input);
}

/** Fictional person at the studio, so the preview is filled on first load. */
export const sampleSignature: SignatureInput = freezeSignature({
  fullName: "Jordan Hale",
  jobTitle: "Studio Lead",
  company: "Good Timber Studio",
  phone: "(503) 555-0194",
  email: "jordan@goodtimber.studio",
  website: "https://goodtimber.studio",
  tagline: "Custom software, built to last.",
  badgeLabel: "Let's talk",
  socials: [
    {
      id: "social-linkedin",
      platform: "linkedin",
      url: "https://www.linkedin.com/in/jordan-hale",
    },
    {
      id: "social-github",
      platform: "github",
      url: "https://github.com/goodtimber",
    },
  ],
  primary: "#1f3d32",
  accent: "#c4a265",
  animation: "logo-ring",
  loop: "forever",
  gifUrl: "",
});

export function cloneSignature(input: SignatureInput): SignatureInput {
  return {
    ...input,
    socials: input.socials.map((social) => ({ ...social })),
  };
}
