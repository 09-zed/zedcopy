/**
 * Détection de stack technique et de tracking à partir du HTML public de la
 * page d'accueil — approche par signatures (scripts connus, patterns
 * d'initialisation de pixels), dans l'esprit de Wappalyzer/BuiltWith.
 * Aucune authentification ni contournement : uniquement des ressources
 * publiquement servies au navigateur de n'importe quel visiteur.
 */

const KNOWN_APPS: Record<string, string> = {
  "klaviyo.com": "Klaviyo",
  "static.klaviyo.com": "Klaviyo",
  "yotpo.com": "Yotpo",
  "judge.me": "Judge.me",
  "loox.io": "Loox",
  "loox.app": "Loox",
  "rechargepayments.com": "ReCharge",
  "privy.com": "Privy",
  "gorgias.chat": "Gorgias",
  "gorgias.io": "Gorgias",
  "smile.io": "Smile.io",
  "aftership.com": "AfterShip",
  "pagefly.io": "PageFly",
  "tidio.co": "Tidio",
  "hotjar.com": "Hotjar",
  "clarity.ms": "Microsoft Clarity",
  "attentive.com": "Attentive",
  "omnisend.com": "Omnisend",
  "bold.com": "Bold Commerce",
  "reviews.io": "Reviews.io",
  "stamped.io": "Stamped.io",
  "shogun.com": "Shogun",
  "gempages.net": "GemPages",
  "zendesk.com": "Zendesk",
  "intercom.io": "Intercom",
  "crisp.chat": "Crisp",
  "cart.js": "CartJS",
  "shopifycloud.com/checkout": "Shopify Checkout",
};

const APP_DOMAIN_LIST = Object.keys(KNOWN_APPS);

export interface DetectionResult {
  theme: string | null;
  currency: string | null;
  faviconUrl: string | null;
  detectedApps: string[];
  technologies: string[];
  metaPixelIds: string[];
  tiktokPixelIds: string[];
  googleAnalyticsIds: string[];
  primaryColors: string[];
  fonts: string[];
}

function uniq(values: string[]): string[] {
  return Array.from(new Set(values));
}

function extractTheme(html: string): string | null {
  const match = html.match(/Shopify\.theme\s*=\s*(\{[\s\S]*?\});/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]);
    return typeof parsed.name === "string" ? parsed.name : null;
  } catch {
    const nameMatch = match[1].match(/"name"\s*:\s*"([^"]+)"/);
    return nameMatch ? nameMatch[1] : null;
  }
}

function extractCurrency(html: string): string | null {
  const match = html.match(/Shopify\.currency\s*=\s*(\{[\s\S]*?\});/);
  if (match) {
    const activeMatch = match[1].match(/"active"\s*:\s*"([A-Z]{3})"/);
    if (activeMatch) return activeMatch[1];
  }
  const ogCurrency = html.match(
    /property=["']og:price:currency["']\s+content=["']([A-Z]{3})["']/,
  );
  return ogCurrency ? ogCurrency[1] : null;
}

function extractFavicon(html: string, origin: string): string | null {
  const match = html.match(
    /<link[^>]+rel=["'](?:shortcut icon|icon)["'][^>]+href=["']([^"']+)["']/i,
  );
  if (!match) return null;
  try {
    return new URL(match[1], origin).toString();
  } catch {
    return null;
  }
}

function extractApps(html: string): { apps: string[]; technologies: string[] } {
  const apps = new Set<string>();
  const technologies = new Set<string>(["Shopify"]);

  for (const domain of APP_DOMAIN_LIST) {
    if (html.includes(domain)) apps.add(KNOWN_APPS[domain]);
  }

  if (/cdn\.shopify\.com/.test(html)) technologies.add("Shopify CDN");
  if (/googletagmanager\.com\/gtm\.js/.test(html)) technologies.add("Google Tag Manager");
  if (/jquery(?:-|\.)[\d.]*\.min\.js/i.test(html)) technologies.add("jQuery");
  if (/cdn\.shopify\.com\/oxygen/.test(html) || /hydrogen/i.test(html))
    technologies.add("Shopify Hydrogen");
  if (/checkout\.shopifycs\.com/.test(html)) technologies.add("Shopify Checkout");

  return { apps: Array.from(apps), technologies: Array.from(technologies) };
}

function extractMetaPixelIds(html: string): string[] {
  const ids: string[] = [];
  const regex = /fbq\(\s*['"]init['"]\s*,\s*['"](\d{6,})['"]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html))) ids.push(match[1]);
  return uniq(ids);
}

function extractTikTokPixelIds(html: string): string[] {
  const ids: string[] = [];
  const regex = /ttq\.load\(\s*['"]([A-Z0-9]{10,})['"]/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html))) ids.push(match[1]);
  return uniq(ids);
}

function extractGoogleAnalyticsIds(html: string): string[] {
  const ids: string[] = [];
  const gtagRegex = /gtag\/js\?id=(G-[A-Z0-9]+|UA-\d+-\d+|AW-\d+)/g;
  let match: RegExpExecArray | null;
  while ((match = gtagRegex.exec(html))) ids.push(match[1]);

  const gtmRegex = /(GTM-[A-Z0-9]+)/g;
  while ((match = gtmRegex.exec(html))) ids.push(match[1]);

  return uniq(ids);
}

function extractColors(html: string): string[] {
  const hexRegex = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
  const counts = new Map<string, number>();
  let match: RegExpExecArray | null;
  while ((match = hexRegex.exec(html))) {
    const color = match[0].toLowerCase();
    if (["#ffffff", "#fff", "#000000", "#000"].includes(color)) continue;
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([color]) => color);
}

function extractFonts(html: string): string[] {
  const fonts = new Set<string>();

  const googleFontsRegex = /fonts\.googleapis\.com\/css2?\?family=([^&"'<>]+)/g;
  let match: RegExpExecArray | null;
  while ((match = googleFontsRegex.exec(html))) {
    const family = decodeURIComponent(match[1]).split(":")[0].replace(/\+/g, " ");
    fonts.add(family);
  }

  const fontFaceRegex = /font-family\s*:\s*['"]?([A-Za-z0-9 ,'-]+)['"]?\s*[;}]/g;
  while ((match = fontFaceRegex.exec(html))) {
    const family = match[1].split(",")[0].trim().replace(/['"]/g, "");
    if (family && !/^(inherit|sans-serif|serif|monospace|system-ui)$/i.test(family)) {
      fonts.add(family);
    }
  }

  return Array.from(fonts).slice(0, 6);
}

export function detectFromHomepage(html: string, origin: string): DetectionResult {
  const { apps, technologies } = extractApps(html);

  return {
    theme: extractTheme(html),
    currency: extractCurrency(html),
    faviconUrl: extractFavicon(html, origin),
    detectedApps: apps,
    technologies,
    metaPixelIds: extractMetaPixelIds(html),
    tiktokPixelIds: extractTikTokPixelIds(html),
    googleAnalyticsIds: extractGoogleAnalyticsIds(html),
    primaryColors: extractColors(html),
    fonts: extractFonts(html),
  };
}
