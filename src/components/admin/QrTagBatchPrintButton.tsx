"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import QRCode from "qrcode";
import {
  buildCarStickerSvg,
  CAR_STICKER_DEFAULT_TEXT,
  CAR_STICKER_HEIGHT,
  CAR_STICKER_WIDTH,
} from "@/components/admin/carStickerSvg";

interface PrintableTagItem {
  tagCode: string;
  publicUrl: string;
}

interface QrTagBatchPrintButtonProps {
  tags: PrintableTagItem[];
}

type SheetLayout = "12x18_12" | "12x18_20" | "a4";

const SHEET_CONFIGS: Record<
  SheetLayout,
  {
    label: string;
    pageSize: string;
    margin: string;
    columns: number;
    perPage: number;
    stickerWidth: string;
    gap: string;
  }
> = {
  "12x18_12": {
    label: '12×18" (12 / sheet)',
    pageSize: "12in 18in",
    margin: "0.4in",
    columns: 3,
    perPage: 12,
    stickerWidth: "2.95in",
    gap: "0.28in",
  },
  "12x18_20": {
    label: '12×18" (20 / sheet)',
    pageSize: "12in 18in",
    margin: "0.35in",
    columns: 4,
    perPage: 20,
    stickerWidth: "2.35in",
    gap: "0.22in",
  },
  a4: {
    label: "A4 (4 / sheet)",
    pageSize: "A4",
    margin: "10mm",
    columns: 2,
    perPage: 4,
    stickerWidth: "82mm",
    gap: "10mm",
  },
};

async function getLogoDataUrl(): Promise<string | null> {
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

export function QrTagBatchPrintButton({ tags }: QrTagBatchPrintButtonProps) {
  const [preparing, setPreparing] = useState(false);
  const [sheetLayout, setSheetLayout] = useState<SheetLayout>("12x18_12");

  async function handlePrintBatch() {
    if (tags.length === 0) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.alert("Please allow pop-ups in your browser to open the print sheet.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(
      "<!doctype html><html><body style='font-family:sans-serif;padding:24px;color:#0E1113;'>Preparing 12×18 QR sticker sheet...</body></html>"
    );
    printWindow.document.close();

    setPreparing(true);
    try {
      const config = SHEET_CONFIGS[sheetLayout];
      const logoDataUrl = await getLogoDataUrl();
      const svgs = await Promise.all(
        tags.slice(0, 250).map(async (item) => {
          const qrSvg = await QRCode.toString(item.publicUrl, {
            errorCorrectionLevel: "H",
            margin: 4,
            type: "svg",
            color: { dark: "#000000", light: "#ffffff" },
          });
          return {
            tagCode: item.tagCode,
            svg: buildCarStickerSvg({
              vehicleNumber: item.tagCode,
              badgeLabel: "Tag ID",
              scanText: CAR_STICKER_DEFAULT_TEXT,
              svgMarkup: qrSvg,
              logoDataUrl,
            }),
          };
        })
      );

      const totalSheets = Math.ceil(svgs.length / config.perPage);
      const pagesHtml: string[] = [];
      for (let i = 0; i < svgs.length; i += config.perPage) {
        const sheetIndex = Math.floor(i / config.perPage) + 1;
        const chunk = svgs.slice(i, i + config.perPage);
        const cardsHtml = chunk
          .map(
            (item) => `
          <div class="sticker">
            <img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.svg)}" width="${CAR_STICKER_WIDTH}" height="${CAR_STICKER_HEIGHT}" alt="${item.tagCode}" />
          </div>`
          )
          .join("");
        pagesHtml.push(`
          <div class="sheet-wrapper">
            <div class="sheet-label">Sheet ${sheetIndex} of ${totalSheets} &middot; ${chunk.length} stickers (${config.label})</div>
            <div class="sheet">${cardsHtml}</div>
          </div>
        `);
      }

      printWindow.document.open();
      printWindow.document.write(`<!doctype html>
<html>
<head>
  <title>Syncura QR Tags - ${config.label}</title>
  <style>
    @page { size: ${config.pageSize}; margin: ${config.margin}; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #e2e8f0;
      color: #0e1113;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #0e1113;
      color: #ffffff;
      padding: 12px 20px;
      border-bottom: 2px solid #0b7a72;
    }
    .toolbar-info h1 { margin: 0; font-size: 15px; font-weight: 700; }
    .toolbar-info p { margin: 2px 0 0; font-size: 12px; color: #cbd5e1; }
    .toolbar-actions { display: flex; align-items: center; gap: 10px; }
    .btn-primary {
      background: #0b7a72;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary:hover { background: #075f58; }
    .btn-secondary {
      background: #262c2f;
      color: #fff;
      border: 1px solid #3e474b;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .pages-container {
      padding: 24px 16px 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 28px;
    }
    .sheet-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .sheet-label {
      font-size: 12px;
      font-weight: 700;
      color: #334155;
      background: #ffffff;
      padding: 4px 12px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
    }
    .sheet {
      display: grid;
      grid-template-columns: repeat(${config.columns}, 1fr);
      gap: ${config.gap};
      align-content: start;
      justify-items: center;
      background: #ffffff;
      padding: ${config.margin};
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
    }
    .sticker {
      break-inside: avoid;
      display: flex;
      justify-content: center;
      border: 0.5pt dashed #cbd5e1;
      padding: 1.5mm;
      border-radius: 4px;
    }
    .sticker img { width: ${config.stickerWidth}; height: auto; display: block; }
    @media print {
      body { background: #ffffff; }
      .toolbar, .sheet-label { display: none !important; }
      .pages-container { padding: 0; gap: 0; display: block; }
      .sheet-wrapper {
        display: block;
        break-after: page;
        page-break-after: always;
      }
      .sheet-wrapper:last-child {
        break-after: auto;
        page-break-after: auto;
      }
      .sheet {
        padding: 0;
        border: none;
        border-radius: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-info">
      <h1>Syncura QR Stickers &mdash; ${svgs.length} Stickers (${totalSheets} ${totalSheets === 1 ? "Sheet" : "Sheets"})</h1>
      <p>Click <strong>Save as PDF / Print</strong>, then choose <strong>Save as PDF</strong> in Destination.</p>
    </div>
    <div class="toolbar-actions">
      <button type="button" class="btn-primary" onclick="window.print()">Save as PDF / Print</button>
      <button type="button" class="btn-secondary" onclick="window.close()">Close</button>
    </div>
  </div>
  <div class="pages-container">
    ${pagesHtml.join("")}
  </div>
</body>
</html>`);
      printWindow.document.close();
    } catch {
      printWindow.close();
    } finally {
      setPreparing(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Print sheet size"
        value={sheetLayout}
        onChange={(e) => setSheetLayout(e.target.value as SheetLayout)}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
      >
        {(Object.keys(SHEET_CONFIGS) as SheetLayout[]).map((key) => (
          <option key={key} value={key}>
            {SHEET_CONFIGS[key].label}
          </option>
        ))}
      </select>

      <button
        type="button"
        disabled={preparing || tags.length === 0}
        onClick={handlePrintBatch}
        className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
      >
        <Printer className="h-4 w-4" />
        <span>
          {preparing
            ? "Preparing PDF..."
            : `Print / Save PDF (${Math.min(tags.length, 250)})`}
        </span>
      </button>
    </div>
  );
}
