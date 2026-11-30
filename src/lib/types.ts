export const PLATFORMS = [
  { id: "linkedin", label: "LinkedIn" },
  { id: "x", label: "X" },
  { id: "instagram", label: "Instagram" },
  { id: "github", label: "GitHub" },
  { id: "youtube", label: "YouTube" },
  { id: "dribbble", label: "Dribbble" },
] as const;

export type SocialPlatform = (typeof PLATFORMS)[number]["id"];

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
}

export type AnimationId = "logo-ring" | "pulse-badge" | "slide-banner" | "typing-line";

export type LoopMode = "forever" | "thrice" | "once";

export interface SignatureInput {
  fullName: string;
  jobTitle: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  tagline: string;
  badgeLabel: string;
  socials: SocialLink[];
  primary: string;
  accent: string;
  animation: AnimationId;
  loop: LoopMode;
  gifUrl: string;
}

export const MAX_SOCIALS = 4;

export function platformLabel(platform: SocialPlatform): string {
  return PLATFORMS.find((item) => item.id === platform)?.label ?? platform;
}
