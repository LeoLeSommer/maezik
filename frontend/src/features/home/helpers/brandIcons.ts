import { getLinkHost } from "@/features/home/helpers/linkWidget";

// Keys mirror the network ids supported by react-social-icons.
export const BRAND_DOMAINS = {
  "bsky.app": ["bsky.app"],
  behance: ["behance.net"],
  discord: ["discord.com", "discord.gg"],
  dribbble: ["dribbble.com"],
  facebook: ["facebook.com", "fb.com"],
  github: ["github.com"],
  gitlab: ["gitlab.com"],
  google: ["google.com", "google.fr"],
  instagram: ["instagram.com"],
  linkedin: ["linkedin.com"],
  medium: ["medium.com"],
  pinterest: ["pinterest.com", "pinterest.fr"],
  reddit: ["reddit.com"],
  slack: ["slack.com"],
  snapchat: ["snapchat.com"],
  soundcloud: ["soundcloud.com"],
  spotify: ["spotify.com"],
  stackoverflow: ["stackoverflow.com"],
  substack: ["substack.com"],
  telegram: ["telegram.org", "telegram.me", "t.me"],
  threads: ["threads.net", "threads.com"],
  tiktok: ["tiktok.com"],
  twitch: ["twitch.tv"],
  vimeo: ["vimeo.com"],
  whatsapp: ["whatsapp.com", "wa.me"],
  x: ["x.com", "twitter.com"],
  youtube: ["youtube.com", "youtu.be"],
} as const;

export type LinkBrand = keyof typeof BRAND_DOMAINS;

const BRAND_IDS = Object.keys(BRAND_DOMAINS) as LinkBrand[];

export function getLinkBrand(url: string): LinkBrand | null {
  const host = getLinkHost(url);

  if (host === "") {
    return null;
  }

  for (const brand of BRAND_IDS) {
    const domains = BRAND_DOMAINS[brand];

    if (
      domains.some((domain) => host === domain || host.endsWith(`.${domain}`))
    ) {
      return brand;
    }
  }

  return null;
}
