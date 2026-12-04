import QRCode from "qrcode";
import { normalizeRoomCode } from "@/lib/domain/code";

function resolveBaseOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
  return `${proto}://${host}`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const code = normalizeRoomCode(rawCode);
  const origin = resolveBaseOrigin(request);
  const targetUrl = `${origin}/sala/${encodeURIComponent(code)}`;

  const svg = await QRCode.toString(targetUrl, {
    type: "svg",
    margin: 2,
    width: 320,
    errorCorrectionLevel: "M",
    color: {
      dark: "#133126",
      light: "#FAF6EE",
    },
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
