export interface ChristmasEmailParams {
  eventTitle: string;
  giverName: string;
  receiverName: string;
  budget: string | null;
  eventDate: string | null;
  notes: string | null;
  revealUrl: string | null;
  bannerCid?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildChristmasEmail(params: ChristmasEmailParams): {
  subject: string;
  text: string;
  html: string;
} {
  const safeTitle = escapeHtml(params.eventTitle);
  const safeGiver = escapeHtml(params.giverName);
  const safeReceiver = escapeHtml(params.receiverName);
  const safeBudget = params.budget ? escapeHtml(params.budget) : null;
  const safeDate = params.eventDate ? escapeHtml(params.eventDate) : null;
  const safeNotes = params.notes ? escapeHtml(params.notes) : null;
  const safeRevealUrl = params.revealUrl ? escapeHtml(params.revealUrl) : null;

  const subject = `Amigo Invisible de Navidad — ${params.eventTitle}`;

  const detailLines: string[] = [];
  if (params.budget) detailLines.push(`Presupuesto sugerido: ${params.budget}`);
  if (params.eventDate)
    detailLines.push(`Fecha de encuentro: ${params.eventDate}`);
  if (params.notes) detailLines.push(`Indicaciones: ${params.notes}`);

  const text = [
    `Hola ${params.giverName},`,
    "",
    `Ya se realizó el sorteo de "${params.eventTitle}".`,
    "",
    "La persona a la que debes sorprender con un regalo en esta Navidad es:",
    `>>> ${params.receiverName.toUpperCase()} <<<`,
    "",
    ...detailLines,
    "",
    "Guarda este secreto hasta el momento de la revelación en Navidad.",
    params.revealUrl ? `Sala de revelación: ${params.revealUrl}` : "",
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const fontStack =
    "'Trebuchet MS', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const detailRowsHtml = [
    safeDate
      ? `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #D3E4DC;color:#1D5340;font-family:${fontStack};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Fecha</td>
          <td style="padding:10px 0;border-bottom:1px solid #D3E4DC;color:#133B2D;font-family:${fontStack};font-size:14px;font-weight:700;text-align:right;">${safeDate}</td>
        </tr>`
      : "",
    safeBudget
      ? `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #D3E4DC;color:#1D5340;font-family:${fontStack};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Presupuesto</td>
          <td style="padding:10px 0;border-bottom:1px solid #D3E4DC;color:#133B2D;font-family:${fontStack};font-size:14px;font-weight:700;text-align:right;">${safeBudget}</td>
        </tr>`
      : "",
    safeNotes
      ? `<tr>
          <td colspan="2" style="padding:12px 0 4px 0;color:#1C1915;font-family:${fontStack};font-size:13px;line-height:1.55;">
            <strong style="color:#C4253B;text-transform:uppercase;letter-spacing:0.08em;font-size:11px;display:block;margin-bottom:4px;">Nota especial</strong>
            ${safeNotes}
          </td>
        </tr>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const bannerBlockHtml = params.bannerCid
    ? `<tr>
        <td style="padding:0;background-color:#133B2D;line-height:0;font-size:0;">
          <img src="cid:${params.bannerCid}" alt="Ilustración navideña de Amigo Invisible" width="580" style="display:block;width:100%;max-width:580px;height:auto;border:0;outline:none;text-decoration:none;" />
        </td>
      </tr>`
    : `<tr>
        <td style="background-color:#133B2D;padding:28px 28px 24px 28px;text-align:center;border-bottom:4px solid #C4253B;">
          <span style="display:inline-block;background-color:#C4253B;color:#FFFDF8;font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:7px 18px;border-radius:999px;">
            Navidad · Amigo Invisible
          </span>
        </td>
      </tr>`;

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:28px 12px;background-color:#133B2D;font-family:${fontStack};color:#1C1915;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#133B2D;">
      <tr>
        <td align="center">
          <table role="presentation" width="580" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;width:100%;background-color:#FFFDF8;border:2px solid #DFA938;border-radius:28px;overflow:hidden;">
            ${bannerBlockHtml}

            <!-- Main Content Card -->
            <tr>
              <td style="background-color:#FFFDF8;padding:12px 32px 32px 32px;text-align:center;">
                <!-- Festive Pill Badge -->
                <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                  <tr>
                    <td style="background-color:#C4253B;border-radius:999px;padding:7px 18px;">
                      <span style="font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#FFFDF8;">
                        Invitación Confidencial de Navidad
                      </span>
                    </td>
                  </tr>
                </table>

                <h1 style="margin:0 0 12px 0;font-family:${fontStack};font-size:30px;font-weight:800;color:#133B2D;line-height:1.2;letter-spacing:-0.01em;">
                  ${safeTitle}
                </h1>

                <p style="margin:0 0 8px 0;font-family:${fontStack};font-size:16px;color:#1C1915;font-weight:700;">
                  ¡Hola ${safeGiver}!
                </p>
                <p style="margin:0 0 26px 0;font-family:${fontStack};font-size:15px;line-height:1.6;color:#5C5347;">
                  El sorteo del Amigo Invisible ya se realizó. En esta Nochebuena, la persona especial a la que debes sorprender con un regalo es:
                </p>

                <!-- Warm Champagne-Gold Rounded Reveal Ticket -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 26px 0;background-color:#FBF2D9;border:2px dashed #DFA938;border-radius:22px;">
                  <tr>
                    <td style="padding:26px 20px 28px 20px;text-align:center;">
                      <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                        <tr>
                          <td style="background-color:#133B2D;border-radius:999px;padding:5px 15px;">
                            <span style="font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#F4D483;">
                              Tu Amigo Invisible es
                            </span>
                          </td>
                        </tr>
                      </table>
                      <div style="font-family:${fontStack};font-size:36px;font-weight:800;color:#C4253B;line-height:1.15;letter-spacing:-0.01em;">
                        ${safeReceiver}
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Rounded Event Details Box -->
                ${
                  detailRowsHtml
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#E5F0EB;border-radius:18px;text-align:left;">
                        <tr>
                          <td style="padding:14px 22px 16px 22px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                              ${detailRowsHtml}
                            </table>
                          </td>
                        </tr>
                      </table>`
                    : ""
                }

                <p style="margin:0 0 22px 0;font-family:${fontStack};font-size:14px;line-height:1.6;color:#5C5347;">
                  Guarda este secreto con mucho cuidado hasta la noche de la gran revelación.
                </p>

                ${
                  safeRevealUrl
                    ? `<table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;">
                        <tr>
                          <td style="background-color:#133B2D;border:2px solid #DFA938;border-radius:999px;">
                            <a href="${safeRevealUrl}" target="_blank" style="display:inline-block;padding:13px 28px;font-family:${fontStack};font-size:13px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#F4D483;text-decoration:none;">
                              Ver Sala de Revelación
                            </a>
                          </td>
                        </tr>
                      </table>`
                    : ""
                }
              </td>
            </tr>

            <!-- Cozy Festive Footer -->
            <tr>
              <td style="background-color:#F7F1E5;padding:18px 24px;text-align:center;border-top:1px solid #EDE3D0;">
                <p style="margin:0 0 4px 0;font-family:${fontStack};font-size:14px;font-weight:800;color:#C4253B;">
                  ¡Felices Fiestas!
                </p>
                <p style="margin:0;font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#1D5340;">
                  Nochebuena · Amigo Invisible Navideño
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
