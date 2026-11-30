import type { SignatureInput } from "./types";

export function bannerCopy(input: SignatureInput): string {
  return input.tagline.trim() || input.company.trim() || input.fullName.trim() || "Hello";
}

export function badgeCopy(input: SignatureInput): string {
  return input.badgeLabel.trim() || "Let's talk";
}
