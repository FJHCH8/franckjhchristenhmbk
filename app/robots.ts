import type { MetadataRoute } from "next";
import { DEFAULT_SITE_URL } from "@/lib/site";

/**
 * Les robots des intelligences artificielles et les aspirateurs de sites : interdits partout (leur user-agent est
 * aussi repéré par lib/sanctions.ts). Les moteurs de recherche (Google, Bing…) restent permis.
 * robots.txt n'est qu'une demande polie : les robots qui l'ignorent finissent dans l'ombre (lib/sanctions.ts).
 */
const ROBOTS_IA = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "PerplexityBot",
  "Perplexity-User",
  "Bytespider",
  "Amazonbot",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "Omgili",
  "Webzio",
  "YouBot",
  "Timpibot",
  "AI2Bot",
  "FriendlyCrawler",
  "img2dataset",
  "MistralAI-User",
  "DuckAssistBot",
  "PetalBot",
  "Scrapy",
  "HTTrack",
  "WebCopier",
  "SiteSucker",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/edition", "/test/labo", "/acces-reserve"] },
      { userAgent: ROBOTS_IA, disallow: "/" },
    ],
    sitemap: `${DEFAULT_SITE_URL}/sitemap.xml`,
  };
}
