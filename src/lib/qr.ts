import QRCode from "qrcode";

export interface QrBaseUrlResult {
  baseUrl: string | null;
  error: string | null;
}

export function getQrBaseUrl(): QrBaseUrlResult {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (!raw) {
    if (isProduction) {
      return {
        baseUrl: null,
        error:
          "NEXT_PUBLIC_APP_URL is not configured for production. Set your production domain before generating QR codes.",
      };
    }
    return { baseUrl: "http://localhost:3000", error: null };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      baseUrl: null,
      error: "NEXT_PUBLIC_APP_URL is not a valid URL.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      baseUrl: null,
      error: "NEXT_PUBLIC_APP_URL must use http:// or https://.",
    };
  }

  const isLocalHost =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "::1";

  if (isProduction && isLocalHost) {
    return {
      baseUrl: null,
      error:
        "NEXT_PUBLIC_APP_URL cannot point to localhost in production. Configure your live domain to generate valid QR codes.",
    };
  }

  return {
    baseUrl: parsed.toString().replace(/\/+$/, ""),
    error: null,
  };
}

export function buildCardPublicUrl(slug: string): {
  url: string | null;
  error: string | null;
} {
  const { baseUrl, error } = getQrBaseUrl();
  if (!baseUrl || error) {
    return { url: null, error };
  }
  const cleanSlug = slug.replace(/^\/+/, "");
  return { url: `${baseUrl}/${cleanSlug}`, error: null };
}

export function buildTagPublicUrl(tagCode: string): {
  url: string | null;
  error: string | null;
} {
  const { baseUrl, error } = getQrBaseUrl();
  if (!baseUrl || error) {
    return { url: null, error };
  }
  const cleanCode = tagCode.trim().toUpperCase();
  return { url: `${baseUrl}/t/${encodeURIComponent(cleanCode)}`, error: null };
}

export interface GeneratedQrAssets {
  pngDataUrl: string;
  svgMarkup: string;
}

export async function generateQrAssets(
  targetUrl: string
): Promise<GeneratedQrAssets> {
  const commonOptions = {
    errorCorrectionLevel: "H" as const,
    margin: 4,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  };

  const [pngDataUrl, svgMarkup] = await Promise.all([
    QRCode.toDataURL(targetUrl, {
      ...commonOptions,
      width: 1024,
      type: "image/png",
    }),
    QRCode.toString(targetUrl, {
      ...commonOptions,
      type: "svg",
    }),
  ]);

  return { pngDataUrl, svgMarkup };
}
