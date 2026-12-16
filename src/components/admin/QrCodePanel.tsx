"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Car,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Printer,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { CardStatus } from "@/types/database";

interface QrCodePanelProps {
  businessName: string;
  categoryLabel: string;
  tagline: string;
  brandHex: string;
  templateKey?: string;
  vehicleNumber?: string;
  slug: string;
  status: CardStatus;
  publicUrl: string;
  pngDataUrl: string;
  svgMarkup: string;
}

const CALLOUT_PRESETS = [
  "Scan to View Digital Card",
  "Scan for Menu & Prices",
  "Scan for Contact & Directions",
  "Scan to Contact Vehicle Owner",
] as const;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function extractInnerSvgContent(svgMarkup: string): {
  viewBox: string;
  inner: string;
} {
  const viewBoxMatch = svgMarkup.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch?.[1] ?? "0 0 41 41";
  const inner = svgMarkup
    .replace(/^[\s\S]*?<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");
  return { viewBox, inner };
}

async function fetchLogoAsDataUrl(): Promise<string | null> {
  try {
    const res = await fetch("/syncura-logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function buildCarStickerSvg(params: {
  vehicleNumber: string;
  scanText: string;
  svgMarkup: string;
  logoDataUrl: string | null;
}): string {
  const { vehicleNumber, scanText, svgMarkup, logoDataUrl } = params;
  const { viewBox, inner } = extractInnerSvgContent(svgMarkup);

  const logoSvg = logoDataUrl
    ? `<image href="${escapeXml(logoDataUrl)}" x="302" y="54" width="84" height="84" />`
    : "";

  const vehiclePill = vehicleNumber
    ? `<rect x="330" y="1095" width="420" height="84" rx="42" fill="#E3F7F5" stroke="#CDD3D5" stroke-width="2"/>
       <text x="540" y="1127" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="16" font-weight="600" fill="#5F696D">Vehicle Owner ID</text>
       <text x="540" y="1162" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="28" font-weight="800" fill="#0E1113">${escapeXml(vehicleNumber)}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1380" viewBox="0 0 1080 1380">
  <rect width="1080" height="1380" rx="40" fill="#ffffff"/>
  <path d="M900 0 L1040 0 C1062 0 1080 18 1080 40 L1080 180 C1020 120 960 65 900 0 Z" fill="#0B7A72" opacity="0.14"/>
  <path d="M950 0 L1040 0 C1062 0 1080 18 1080 40 L1080 120 C1035 75 995 35 950 0 Z" fill="#0B0D0E"/>
  ${logoSvg}
  <line x1="412" y1="60" x2="412" y2="132" stroke="#CDD3D5" stroke-width="2"/>
  <text x="438" y="96" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="44" font-weight="800" letter-spacing="1" fill="#0E1113">SYNCURA</text>
  <text x="440" y="130" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="22" font-weight="700" letter-spacing="8" fill="#0B7A72">SOLUTIONS</text>
  <line x1="90" y1="192" x2="365" y2="192" stroke="#CDD3D5" stroke-width="2"/>
  <rect x="380" y="168" width="320" height="48" rx="24" fill="#ffffff" stroke="#0B7A72" stroke-width="2"/>
  <text x="540" y="199" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="19" font-weight="700" letter-spacing="1.5" fill="#075F58">SMART VEHICLE QR</text>
  <line x1="715" y1="192" x2="990" y2="192" stroke="#CDD3D5" stroke-width="2"/>
  <text x="540" y="276" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="36" font-weight="800" fill="#0E1113">${escapeXml(scanText)}</text>
  <text x="540" y="320" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="22" font-weight="500" fill="#3E474B">Wrong Parking?  ·  Emergency?  ·  Need Car Moved?</text>
  <path d="M165 445 L165 405 Q165 390 180 390 L220 390" fill="none" stroke="#3DD6C8" stroke-width="5" stroke-linecap="round"/>
  <path d="M915 445 L915 405 Q915 390 900 390 L860 390" fill="none" stroke="#3DD6C8" stroke-width="5" stroke-linecap="round"/>
  <path d="M165 965 L165 1005 Q165 1020 180 1020 L220 1020" fill="none" stroke="#3DD6C8" stroke-width="5" stroke-linecap="round"/>
  <path d="M915 965 L915 1005 Q915 1020 900 1020 L860 1020" fill="none" stroke="#3DD6C8" stroke-width="5" stroke-linecap="round"/>
  <rect x="220" y="375" width="640" height="640" rx="30" fill="#ffffff" stroke="#0B7A72" stroke-width="4"/>
  <svg x="255" y="410" width="570" height="570" viewBox="${escapeXml(viewBox)}">
    ${inner}
  </svg>
  ${vehiclePill}
  <path d="M0 1235 Q540 1190 1080 1235 L1080 1340 C1080 1362 1062 1380 1040 1380 L40 1380 C18 1380 0 1362 0 1340 Z" fill="#0B0D0E"/>
  <text x="540" y="1292" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="28" font-weight="800" letter-spacing="2">
    <tspan fill="#ffffff">SYNCURA </tspan><tspan fill="#3DD6C8">SOLUTIONS</tspan>
  </text>
  <text x="540" y="1334" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="16" font-weight="600" letter-spacing="4" fill="#CDD3D5">DIGITAL PARKING TAG</text>
  <rect x="1" y="1" width="1078" height="1378" rx="39" fill="none" stroke="#CDD3D5" stroke-width="2"/>
</svg>`;
}

async function renderCarStickerPngDataUrl(params: {
  vehicleNumber: string;
  scanText: string;
  qrPngDataUrl: string;
}): Promise<string> {
  const { vehicleNumber, scanText, qrPngDataUrl } = params;

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1380;
  const ctx = canvas.getContext("2d");
  if (!ctx) return qrPngDataUrl;

  // White card base
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(0, 0, 1080, 1380, 40);
  ctx.fill();

  // Top-right corner accent
  ctx.fillStyle = "rgba(11, 122, 114, 0.14)";
  ctx.beginPath();
  ctx.moveTo(890, 0);
  ctx.lineTo(1080, 0);
  ctx.lineTo(1080, 190);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0B0D0E";
  ctx.beginPath();
  ctx.moveTo(955, 0);
  ctx.lineTo(1080, 0);
  ctx.lineTo(1080, 125);
  ctx.closePath();
  ctx.fill();

  // Official Syncura Logo
  try {
    const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = "/syncura-logo.png";
    });
    ctx.drawImage(logoImg, 302, 54, 84, 84);
  } catch {
    // Continue if logo fails to load
  }

  // Divider + Brand Lockup
  ctx.strokeStyle = "#CDD3D5";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(412, 60);
  ctx.lineTo(412, 132);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0E1113";
  ctx.font = "800 44px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("SYNCURA", 438, 98);

  ctx.fillStyle = "#0B7A72";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("S O L U T I O N S", 440, 130);

  // SMART VEHICLE QR Pill
  ctx.strokeStyle = "#CDD3D5";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 192);
  ctx.lineTo(365, 192);
  ctx.moveTo(715, 192);
  ctx.lineTo(990, 192);
  ctx.stroke();

  ctx.strokeStyle = "#0B7A72";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(380, 168, 320, 48, 24);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#075F58";
  ctx.font = "700 18px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("SMART VEHICLE QR", 540, 199);

  // Heading & Subtitle
  ctx.fillStyle = "#0E1113";
  ctx.font = "800 36px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(scanText, 540, 276);

  ctx.fillStyle = "#3E474B";
  ctx.font = "500 22px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Wrong Parking?  ·  Emergency?  ·  Need Car Moved?", 540, 320);

  // Viewfinder brackets
  ctx.strokeStyle = "#3DD6C8";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(165, 445);
  ctx.lineTo(165, 395);
  ctx.lineTo(215, 395);
  ctx.moveTo(915, 445);
  ctx.lineTo(915, 395);
  ctx.lineTo(865, 395);
  ctx.moveTo(165, 965);
  ctx.lineTo(165, 1015);
  ctx.lineTo(215, 1015);
  ctx.moveTo(915, 965);
  ctx.lineTo(915, 1015);
  ctx.lineTo(865, 1015);
  ctx.stroke();

  // QR Frame
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0B7A72";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(220, 375, 640, 640, 30);
  ctx.fill();
  ctx.stroke();

  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrPngDataUrl;
  });
  ctx.drawImage(qrImg, 255, 410, 570, 570);

  // Vehicle Owner ID pill
  if (vehicleNumber) {
    ctx.fillStyle = "#E3F7F5";
    ctx.strokeStyle = "#CDD3D5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(330, 1095, 420, 84, 42);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5F696D";
    ctx.font = "600 16px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Vehicle Owner ID", 540, 1127);

    ctx.fillStyle = "#0E1113";
    ctx.font = "800 28px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(vehicleNumber, 540, 1162);
  }

  // Graphite Dark curved footer
  ctx.fillStyle = "#0B0D0E";
  ctx.beginPath();
  ctx.moveTo(0, 1235);
  ctx.quadraticCurveTo(540, 1190, 1080, 1235);
  ctx.lineTo(1080, 1340);
  ctx.quadraticCurveTo(1080, 1380, 1040, 1380);
  ctx.lineTo(40, 1380);
  ctx.quadraticCurveTo(0, 1380, 0, 1340);
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 28px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("SYNCURA SOLUTIONS", 540, 1292);

  ctx.fillStyle = "#CDD3D5";
  ctx.font = "600 16px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("D I G I T A L   P A R K I N G   T A G", 540, 1334);

  return canvas.toDataURL("image/png");
}

function buildBrandedSvg(params: {
  businessName: string;
  categoryLabel: string;
  brandHex: string;
  accentHex?: string;
  eyebrowHex?: string;
  lightHeader?: boolean;
  publicUrl?: string;
  scanText: string;
  svgMarkup: string;
}): string {
  const {
    businessName,
    categoryLabel,
    brandHex,
    accentHex = brandHex,
    eyebrowHex = "#e2e8f0",
    lightHeader = false,
    publicUrl = "",
    scanText,
    svgMarkup,
  } = params;
  const { viewBox, inner } = extractInnerSvgContent(svgMarkup);
  const nameLines = wrapLines(businessName, 24);
  const urlLines = publicUrl ? wrapLines(publicUrl, 48) : [];

  const titleFill = lightHeader ? "#0E1113" : "#ffffff";
  const headerFill = lightHeader ? "#F5F7F7" : brandHex;
  const eyebrowFill = lightHeader ? "#0B7A72" : eyebrowHex;

  const nameSvg = nameLines
    .map(
      (line, idx) =>
        `<text x="540" y="${162 + idx * 54}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="44" font-weight="800" fill="${titleFill}">${escapeXml(line)}</text>`
    )
    .join("");

  const urlSvg = urlLines
    .map(
      (line, idx) =>
        `<text x="540" y="${1165 + idx * 32}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="22" fill="#0E1113">${escapeXml(line)}</text>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1380" viewBox="0 0 1080 1380">
  <rect width="1080" height="1380" rx="40" fill="#ffffff"/>
  <path d="M0 40 C0 18 18 0 40 0 L1040 0 C1062 0 1080 18 1080 40 L1080 285 L0 285 Z" fill="${escapeXml(headerFill)}"/>
  <path d="M0 40 C0 18 18 0 40 0 L1040 0 C1062 0 1080 18 1080 40 L1080 16 L0 16 Z" fill="${escapeXml(accentHex)}"/>
  <line x1="0" y1="285" x2="1080" y2="285" stroke="#E3E7E8" stroke-width="2"/>
  <text x="540" y="92" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="20" font-weight="700" letter-spacing="3" fill="${escapeXml(eyebrowFill)}">${escapeXml(categoryLabel.toUpperCase())}</text>
  ${nameSvg}
  <rect x="190" y="360" width="700" height="700" rx="28" fill="#ffffff" stroke="#CDD3D5" stroke-width="3"/>
  <svg x="225" y="395" width="630" height="630" viewBox="${escapeXml(viewBox)}">
    ${inner}
  </svg>
  <text x="540" y="1120" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="32" font-weight="700" fill="#0E1113">${escapeXml(scanText)}</text>
  ${urlSvg}
  <line x1="120" y1="1265" x2="960" y2="1265" stroke="#E3E7E8" stroke-width="2"/>
  <text x="540" y="1318" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="20" font-weight="700" letter-spacing="1.5" fill="#0B7A72">SYNCURA SOLUTIONS</text>
  <rect x="1" y="1" width="1078" height="1378" rx="39" fill="none" stroke="#CDD3D5" stroke-width="2"/>
</svg>`;
}

async function renderBrandedPngDataUrl(params: {
  businessName: string;
  categoryLabel: string;
  brandHex: string;
  accentHex?: string;
  eyebrowHex?: string;
  lightHeader?: boolean;
  publicUrl?: string;
  scanText: string;
  qrPngDataUrl: string;
}): Promise<string> {
  const {
    businessName,
    categoryLabel,
    brandHex,
    accentHex = brandHex,
    eyebrowHex = "rgba(255,255,255,0.82)",
    lightHeader = false,
    publicUrl = "",
    scanText,
    qrPngDataUrl,
  } = params;

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1380;
  const ctx = canvas.getContext("2d");
  if (!ctx) return qrPngDataUrl;

  // White card background
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(0, 0, 1080, 1380, 40);
  ctx.fill();

  // Header background
  ctx.fillStyle = lightHeader ? "#F5F7F7" : brandHex;
  ctx.beginPath();
  ctx.roundRect(0, 0, 1080, 285, [40, 40, 0, 0]);
  ctx.fill();

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(0, 0, 1080, 16, [40, 40, 0, 0]);
  ctx.fill();

  // Header bottom border
  ctx.strokeStyle = "#E3E7E8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 285);
  ctx.lineTo(1080, 285);
  ctx.stroke();

  // Header micro label
  ctx.fillStyle = lightHeader ? "#0B7A72" : eyebrowHex;
  ctx.font = "700 20px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(categoryLabel.toUpperCase(), 540, 92);

  // Business name
  ctx.fillStyle = lightHeader ? "#0E1113" : "#ffffff";
  ctx.font = "800 44px -apple-system, BlinkMacSystemFont, sans-serif";
  const nameLines = wrapLines(businessName, 24);
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, 540, 162 + idx * 54);
  });

  // QR Frame
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#CDD3D5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(190, 360, 700, 700, 28);
  ctx.fill();
  ctx.stroke();

  // Draw QR Image
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrPngDataUrl;
  });
  ctx.drawImage(qrImg, 225, 395, 630, 630);

  // Instruction text
  ctx.fillStyle = "#0E1113";
  ctx.font = "700 32px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(scanText, 540, 1120);

  // Optional sub-label (e.g. vehicle number, never raw URL)
  if (publicUrl) {
    ctx.fillStyle = "#0E1113";
    ctx.font = "700 26px ui-monospace, SFMono-Regular, Menlo, monospace";
    const urlLines = wrapLines(publicUrl, 48);
    urlLines.forEach((line, idx) => {
      ctx.fillText(line, 540, 1172 + idx * 34);
    });
  }

  // Footer divider & attribution
  ctx.strokeStyle = "#E3E7E8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 1265);
  ctx.lineTo(960, 1265);
  ctx.stroke();

  ctx.fillStyle = "#0B7A72";
  ctx.font = "700 20px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("SYNCURA SOLUTIONS", 540, 1318);

  return canvas.toDataURL("image/png");
}

export function QrCodePanel({
  businessName,
  categoryLabel,
  tagline,
  brandHex,
  templateKey = "shop",
  vehicleNumber = "",
  slug,
  status,
  publicUrl,
  pngDataUrl,
  svgMarkup,
}: QrCodePanelProps) {
  const [copied, setCopied] = useState(false);
  const [cardMode, setCardMode] = useState<
    "standee" | "car_sticker" | "qr_only"
  >(templateKey === "parking" ? "car_sticker" : "standee");
  const [scanText, setScanText] = useState<string>(
    templateKey === "parking"
      ? "Scan to Contact Vehicle Owner"
      : CALLOUT_PRESETS[0]
  );
  const [downloadingPng, setDownloadingPng] = useState(false);

  const isCarSticker = cardMode === "car_sticker";
  const effectiveHex = isCarSticker ? "#0B7A72" : brandHex;
  const effectiveAccentHex = isCarSticker ? "#075F58" : brandHex;
  const effectiveEyebrowHex = isCarSticker ? "#E3F7F5" : "#e2e8f0";
  const effectiveTitle = isCarSticker ? "SYNCURA SOLUTIONS" : businessName;
  const effectiveCategory = isCarSticker ? "SMART VEHICLE QR" : categoryLabel;

  async function handleDownloadPng() {
    setDownloadingPng(true);
    try {
      const href =
        cardMode === "qr_only"
          ? pngDataUrl
          : isCarSticker
            ? await renderCarStickerPngDataUrl({
                vehicleNumber,
                scanText: scanText.trim() || "Scan to Contact Vehicle Owner",
                qrPngDataUrl: pngDataUrl,
              })
            : await renderBrandedPngDataUrl({
                businessName: effectiveTitle,
                categoryLabel: effectiveCategory,
                brandHex: effectiveHex,
                accentHex: effectiveAccentHex,
                eyebrowHex: effectiveEyebrowHex,
                lightHeader: false,
                publicUrl: "",
                scanText: scanText.trim() || CALLOUT_PRESETS[0],
                qrPngDataUrl: pngDataUrl,
              });
      const link = document.createElement("a");
      link.href = href;
      link.download =
        cardMode === "qr_only"
          ? `${slug}-qr-only.png`
          : isCarSticker
            ? `${slug}-syncura-sticker.png`
            : `${slug}-qr.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setDownloadingPng(false);
    }
  }

  async function handleDownloadSvg() {
    const svgContent =
      cardMode === "qr_only"
        ? svgMarkup
        : isCarSticker
          ? buildCarStickerSvg({
              vehicleNumber,
              scanText: scanText.trim() || "Scan to Contact Vehicle Owner",
              svgMarkup,
              logoDataUrl: await fetchLogoAsDataUrl(),
            })
          : buildBrandedSvg({
              businessName: effectiveTitle,
              categoryLabel: effectiveCategory,
              brandHex: effectiveHex,
              accentHex: effectiveAccentHex,
              eyebrowHex: effectiveEyebrowHex,
              lightHeader: false,
              publicUrl: "",
              scanText: scanText.trim() || CALLOUT_PRESETS[0],
              svgMarkup,
            });
    const blob = new Blob([svgContent], {
      type: "image/svg+xml;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download =
      cardMode === "qr_only"
        ? `${slug}-qr-only.svg`
        : isCarSticker
          ? `${slug}-syncura-sticker.svg`
          : `${slug}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  async function handleCopyUrl() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${businessName} – Digital Visiting Card`,
          text: `View ${businessName}'s digital visiting card`,
          url: publicUrl,
        });
        return;
      } catch {
        // Fall back to copying URL.
      }
    }
    await handleCopyUrl();
  }

  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {status === "draft" && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 print:hidden"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">Draft Card — Not Publicly Accessible</p>
            <p className="mt-0.5 text-xs text-amber-800">
              You can customize, download, and preview this QR standee now, but
              visitors scanning it will see Not Found until the card is
              published.
            </p>
          </div>
        </div>
      )}

      {status === "suspended" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 print:hidden"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <div>
            <p className="font-medium">
              Suspended Card — Publicly Unavailable
            </p>
            <p className="mt-0.5 text-xs text-red-800">
              This profile is currently suspended. Do not distribute or share
              this QR code until the card is published again.
            </p>
          </div>
        </div>
      )}

      {/* 2-Column QR Studio Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Live Printable QR Card Preview */}
        <div className="lg:col-span-6">
          {cardMode === "car_sticker" ? (
            <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border border-[#CDD3D5] bg-white shadow-sm print:shadow-none">
              {/* Top-right geometric brand corner */}
              <div className="pointer-events-none absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-[#0B0D0E] via-[#0B0D0E]/90 to-transparent opacity-90 [clip-path:polygon(100%_0,0_0,100%_100%)]" />

              <div className="px-6 pt-6 pb-4 text-center">
                {/* Official Syncura Solutions Logo + Lockup */}
                <div className="flex items-center justify-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/syncura-logo.png"
                    alt="Syncura Solutions"
                    width={42}
                    height={42}
                    className="h-10 w-10 rounded-xl shadow-xs"
                  />
                  <span className="h-8 w-px bg-[#CDD3D5]" />
                  <div className="text-left leading-none">
                    <p className="text-lg font-extrabold tracking-wide text-[#0E1113]">
                      SYNCURA
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold tracking-[0.28em] text-[#0B7A72]">
                      SOLUTIONS
                    </p>
                  </div>
                </div>

                {/* Smart Vehicle QR Pill */}
                <div className="mt-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[#E3E7E8]" />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0B7A72]/50 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#075F58]">
                    <Car className="h-3 w-3 text-[#0B7A72]" />
                    <span>Smart Vehicle QR</span>
                  </span>
                  <span className="h-px flex-1 bg-[#E3E7E8]" />
                </div>

                <h2 className="mt-4 text-lg font-extrabold tracking-tight text-[#0E1113]">
                  {scanText.trim() || "Scan to Contact Vehicle Owner"}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#3E474B]">
                  Wrong Parking? · Emergency? · Need Car Moved?
                </p>
              </div>

              <div className="px-6 pb-6 text-center">
                {/* Viewfinder brackets + QR frame */}
                <div className="relative mx-auto inline-block p-3">
                  <span className="pointer-events-none absolute top-0 left-0 h-4 w-4 rounded-tl-md border-t-2 border-l-2 border-[#3DD6C8]" />
                  <span className="pointer-events-none absolute top-0 right-0 h-4 w-4 rounded-tr-md border-t-2 border-r-2 border-[#3DD6C8]" />
                  <span className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#3DD6C8]" />
                  <span className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-[#3DD6C8]" />

                  <div className="rounded-2xl border-2 border-[#0B7A72] bg-white p-3 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pngDataUrl}
                      alt={`Syncura Smart Vehicle QR for ${businessName}`}
                      width={240}
                      height={240}
                      className="h-52 w-52 sm:h-60 sm:w-60"
                    />
                  </div>
                </div>

                {vehicleNumber && (
                  <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-[#CDD3D5] bg-[#E3F7F5] px-4 py-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#0B7A72]" />
                    <div className="text-left leading-tight">
                      <p className="text-[10px] font-semibold text-[#5F696D]">
                        Vehicle Owner ID
                      </p>
                      <p className="font-mono text-sm font-bold text-[#0E1113]">
                        {vehicleNumber}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Graphite Dark Footer */}
              <div className="border-t-2 border-[#0B7A72] bg-[#0B0D0E] px-6 py-4 text-center">
                <p className="text-xs font-extrabold tracking-widest text-white">
                  SYNCURA <span className="text-[#3DD6C8]">SOLUTIONS</span>
                </p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-[#CDD3D5]">
                  DIGITAL PARKING TAG
                </p>
              </div>
            </div>
          ) : cardMode === "standee" ? (
            <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:border-slate-300 print:shadow-none">
              <div
                style={{ backgroundColor: brandHex }}
                className="px-6 py-6 text-center text-white"
              >
                <p className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                  Syncura Digital Card · {categoryLabel}
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                  {businessName}
                </h2>
                {tagline && (
                  <p className="mt-1 line-clamp-1 text-xs text-white/80">
                    {tagline}
                  </p>
                )}
              </div>

              <div className="p-6 text-center sm:p-8">
                <div className="inline-block rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pngDataUrl}
                    alt={`QR code for ${businessName}`}
                    width={256}
                    height={256}
                    className="h-56 w-56 sm:h-64 sm:w-64"
                  />
                </div>

                <p className="mt-5 text-sm font-bold text-slate-900">
                  {scanText.trim() || CALLOUT_PRESETS[0]}
                </p>

                <div className="mt-6 border-t border-slate-100 pt-4 text-[11px] font-medium text-slate-400">
                  Powered by Syncura Solutions
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm print:border-slate-300 print:shadow-none">
              <div className="inline-block rounded-xl border border-slate-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pngDataUrl}
                  alt={`QR code for ${businessName}`}
                  width={256}
                  height={256}
                  className="h-56 w-56 sm:h-64 sm:w-64"
                />
              </div>
              <p className="mt-3 font-mono text-xs text-slate-400">
                QR Only ({slug}-qr-only)
              </p>
            </div>
          )}
        </div>

        {/* Right: Interactive Controls & Download Panel */}
        <div className="space-y-5 lg:col-span-6 print:hidden">
          {/* Card Mode & Customization */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Sparkles className="h-4 w-4 text-slate-500" />
                <span>QR Card Style</span>
              </h3>
              <span className="text-xs text-slate-400">Live preview</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setCardMode("standee")}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                  cardMode === "standee"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>Standee</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCardMode("car_sticker");
                  setScanText("Scan to Contact Vehicle Owner");
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                  cardMode === "car_sticker"
                    ? "bg-[#0B7A72] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Car className="h-3.5 w-3.5" />
                <span>Car Sticker</span>
              </button>
              <button
                type="button"
                onClick={() => setCardMode("qr_only")}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                  cardMode === "qr_only"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>QR Only</span>
              </button>
            </div>

            {cardMode !== "qr_only" && (
              <div className="mt-4 space-y-2.5">
                <label
                  htmlFor="qr-callout"
                  className="block text-xs font-medium text-slate-700"
                >
                  Card Instruction Text
                </label>
                <input
                  id="qr-callout"
                  type="text"
                  maxLength={48}
                  value={scanText}
                  onChange={(e) => setScanText(e.target.value)}
                  className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <div className="flex flex-wrap gap-1.5">
                  {CALLOUT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setScanText(preset)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        scanText === preset
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Download & Print Actions */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Download & Share
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {cardMode === "standee"
                ? "Downloads include business name, instruction text, and public URL."
                : "Downloads the raw high-contrast QR matrix only."}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={downloadingPng}
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>{downloadingPng ? "Preparing..." : "Download PNG"}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                <span>Download SVG</span>
              </button>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Copied URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                <span>Print Standee</span>
              </button>
            </div>

            {status === "published" && (
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share Link</span>
                </button>

                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open Live Card</span>
                </a>
              </div>
            )}
          </section>

          {/* Permanent URL Note */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              Dynamic QR URL Stability
            </p>
            <p className="mt-1 leading-relaxed">
              This QR encodes <span className="font-mono">/{slug}</span>.
              Updating phone numbers, menu items, prices, or photos later will
              not require reprinting this QR code.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
