/**
 * Single source of truth for the Syncura Digital Parking Tag artwork.
 * The on-screen preview, PNG export, SVG export and print all use this SVG.
 */

export const CAR_STICKER_WIDTH = 979;
export const CAR_STICKER_HEIGHT = 1278;
export const CAR_STICKER_DEFAULT_TEXT = "Scan to Contact Vehicle Owner";

const FONT = "Inter, Roboto, 'Helvetica Neue', Arial, sans-serif";

const COLOR = {
  graphite: "#0E1113",
  graphiteDark: "#0B0D0E",
  teal: "#0B7A72",
  tealDark: "#075F58",
  tealLuminous: "#3DD6C8",
  tealFocus: "#0E9488",
  tealTint: "#E3F7F5",
  white: "#FFFFFF",
  border: "#E3E7E8",
  textSecondary: "#3E474B",
} as const;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Nests the generated QR markup untouched; only its position and size are set. */
function placeQr(svgMarkup: string, x: number, y: number, size: number): string {
  const viewBox = svgMarkup.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 41 41";
  const inner = svgMarkup
    .replace(/^[\s\S]*?<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${escapeXml(viewBox)}" shape-rendering="crispEdges">${inner}</svg>`;
}

/** Keeps editable text inside the tag by compressing it only when needed. */
function fitText(
  text: string,
  averageGlyphWidth: number,
  maxWidth: number
): string {
  return text.length * averageGlyphWidth > maxWidth
    ? ` textLength="${maxWidth}" lengthAdjust="spacingAndGlyphs"`
    : "";
}

export function buildCarStickerSvg(params: {
  vehicleNumber: string;
  badgeLabel?: string;
  scanText: string;
  svgMarkup: string;
  logoDataUrl: string | null;
  width?: number;
}): string {
  const {
    vehicleNumber,
    badgeLabel = "Vehicle Owner ID",
    scanText,
    svgMarkup,
    logoDataUrl,
  } = params;
  const width = params.width ?? CAR_STICKER_WIDTH;
  const height = Math.round(
    (width * CAR_STICKER_HEIGHT) / CAR_STICKER_WIDTH
  );

  const headingFit =
    scanText === CAR_STICKER_DEFAULT_TEXT
      ? ` textLength="686" lengthAdjust="spacingAndGlyphs"`
      : fitText(scanText, 24, 860);

  const logo = logoDataUrl
    ? `<image href="${escapeXml(logoDataUrl)}" x="258" y="65" width="106" height="106"/>`
    : "";

  const vehiclePill = vehicleNumber
    ? `<rect x="271" y="974" width="437" height="108" rx="54" fill="${COLOR.tealTint}"/>
  <path d="M341 998 L364 1006 V1027 C364 1043 354 1052 341 1058 C328 1052 318 1043 318 1027 V1006 Z" fill="${COLOR.tealDark}" stroke="${COLOR.teal}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M331 1027 L338 1034 L352 1020" fill="none" stroke="${COLOR.white}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="397" y1="997" x2="397" y2="1059" stroke="${COLOR.teal}" stroke-width="2"/>
  <text x="426" y="1018" font-size="27" font-weight="500" fill="${COLOR.textSecondary}">${escapeXml(badgeLabel)}</text>
  <text x="426" y="1059" font-size="35" font-weight="800" fill="${COLOR.graphite}"${fitText(vehicleNumber, 22, 260)}>${escapeXml(vehicleNumber)}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${CAR_STICKER_WIDTH} ${CAR_STICKER_HEIGHT}" font-family="${FONT}">
  <defs>
    <clipPath id="tag"><rect width="979" height="1278" rx="46"/></clipPath>
    <linearGradient id="ribbon" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${COLOR.tealDark}"/>
      <stop offset="0.55" stop-color="${COLOR.tealFocus}"/>
      <stop offset="1" stop-color="${COLOR.tealTint}"/>
    </linearGradient>
    <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${COLOR.tealDark}"/>
      <stop offset="0.3" stop-color="${COLOR.tealFocus}"/>
      <stop offset="1" stop-color="${COLOR.teal}"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#tag)">
  <rect width="979" height="1278" fill="${COLOR.white}"/>

  <!-- Top-left soft teal curves -->
  <path d="M0 0 H205 C190 50 158 72 122 98 C74 134 78 178 52 208 C36 227 16 236 0 240 Z" fill="${COLOR.tealTint}" opacity="0.75"/>
  <path d="M0 0 H162 C140 60 112 76 74 100 C36 124 30 166 0 184 Z" fill="${COLOR.tealLuminous}" opacity="0.14"/>

  <!-- Top-right graphite corner and teal ribbon -->
  <path d="M938 0 H979 V169 H858 C892 122 915 62 938 0 Z" fill="${COLOR.graphiteDark}"/>
  <path d="M909 0 H957 C928 70 896 150 840 196 C815 216 786 220 757 218 C796 196 826 158 852 118 C877 80 893 40 909 0 Z" fill="url(#ribbon)"/>

  <!-- Brand lockup -->
  ${logo}
  <line x1="397" y1="71" x2="397" y2="166" stroke="${COLOR.teal}" stroke-width="2"/>
  <text x="426" y="124" font-size="56" font-weight="800" fill="${COLOR.graphite}" textLength="295" lengthAdjust="spacingAndGlyphs">SYNCURA</text>
  <text x="431" y="157" font-size="25" font-weight="600" letter-spacing="9" fill="${COLOR.teal}" textLength="300" lengthAdjust="spacing">SOLUTIONS</text>

  <!-- Smart Vehicle QR badge -->
  <line x1="48" y1="246" x2="248" y2="246" stroke="${COLOR.textSecondary}" stroke-opacity="0.45" stroke-width="2"/>
  <line x1="731" y1="246" x2="931" y2="246" stroke="${COLOR.textSecondary}" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="272" y="218" width="435" height="57" rx="28.5" fill="${COLOR.white}" stroke="${COLOR.teal}" stroke-width="2.5"/>
  <g transform="translate(302 222) scale(2)" fill="none" stroke="${COLOR.teal}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
    <circle cx="7" cy="17" r="2"/>
    <path d="M9 17h6"/>
    <circle cx="17" cy="17" r="2"/>
  </g>
  <text x="373" y="257" font-size="30" font-weight="600" fill="${COLOR.tealDark}" textLength="303" lengthAdjust="spacingAndGlyphs">SMART VEHICLE QR</text>

  <!-- Heading -->
  <text x="489.5" y="343" text-anchor="middle" font-size="47" font-weight="800" fill="${COLOR.graphite}"${headingFit}>${escapeXml(scanText)}</text>
  <text x="489.5" y="394" text-anchor="middle" font-size="33" fill="${COLOR.textSecondary}" textLength="762" lengthAdjust="spacingAndGlyphs">Wrong Parking? <tspan fill="${COLOR.teal}">&#160;•&#160;</tspan> Emergency? <tspan fill="${COLOR.teal}">&#160;•&#160;</tspan> Need Car Moved?</text>

  <!-- Corner brackets -->
  <g fill="none" stroke="${COLOR.tealFocus}" stroke-width="5" stroke-linecap="round" opacity="0.8">
    <path d="M128 538 V506 Q128 491 143 491 H176"/>
    <path d="M851 538 V506 Q851 491 836 491 H803"/>
    <path d="M128 868 V900 Q128 915 143 915 H176"/>
    <path d="M851 868 V900 Q851 915 836 915 H803"/>
  </g>

  <!-- QR frame: soft shadow, code, then teal border on top -->
  <rect x="228" y="437" width="523" height="523" rx="34" fill="${COLOR.graphite}" opacity="0.025"/>
  <rect x="231" y="437" width="517" height="519" rx="32" fill="${COLOR.graphite}" opacity="0.04"/>
  <rect x="231.5" y="433" width="516" height="516" rx="30" fill="${COLOR.white}"/>
  ${placeQr(svgMarkup, 236.5, 438, 506)}
  <rect x="231.5" y="433" width="516" height="516" rx="30" fill="none" stroke="${COLOR.teal}" stroke-width="4"/>

  <!-- Vehicle number -->
  ${vehiclePill}

  <!-- Flowing footer: teal wave, graphite body, teal accent line -->
  <path d="M0 1055 C130 1075 230 1134 450 1137 L0 1200 Z" fill="url(#wave)"/>
  <path d="M0 1168 C90 1100 270 1108 470 1134 C640 1145 810 1092 979 1045 V1278 H0 Z" fill="${COLOR.graphiteDark}"/>
  <path d="M0 1152 C105 1090 285 1100 540 1138 C300 1114 115 1108 0 1176 Z" fill="${COLOR.tealFocus}" opacity="0.75"/>

  <text x="263" y="1209" font-size="43" font-weight="700" letter-spacing="1" textLength="462" lengthAdjust="spacingAndGlyphs"><tspan fill="${COLOR.white}">SYNCURA </tspan><tspan fill="${COLOR.tealFocus}">SOLUTIONS</tspan></text>
  <line x1="186" y1="1241" x2="286" y2="1241" stroke="${COLOR.border}" stroke-opacity="0.6" stroke-width="2"/>
  <line x1="710" y1="1241" x2="794" y2="1241" stroke="${COLOR.border}" stroke-opacity="0.6" stroke-width="2"/>
  <text x="304" y="1249" font-size="22" font-weight="500" letter-spacing="6" fill="${COLOR.white}" textLength="385" lengthAdjust="spacing">DIGITAL PARKING TAG</text>

  <!-- Front-facing car -->
  <g transform="translate(831 1135) scale(4.2)" fill="none" stroke="${COLOR.white}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
    <path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/>
    <path d="M7 14h.01M17 14h.01M10 14h4"/>
    <rect width="18" height="8" x="3" y="10" rx="2"/>
    <path d="M5 18v2M19 18v2"/>
  </g>
  </g>
  <rect x="1" y="1" width="977" height="1276" rx="45" fill="none" stroke="${COLOR.border}" stroke-width="2"/>
</svg>`;
}
