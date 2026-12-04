export interface ChristmasEmailParams {
  eventTitle: string;
  giverName: string;
  receiverName: string;
  budget: string | null;
  eventDate: string | null;
  notes: string | null;
  revealUrl: string | null;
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

  const subject = `Amigo Invisible de Navidad — ${params.eventTitle}`;

  const detailLines: string[] = [];
  if (params.budget) detailLines.push(`Presupuesto sugerido: ${params.budget}`);
  if (params.eventDate) detailLines.push(`Fecha de encuentro: ${params.eventDate}`);
  if (params.notes) detailLines.push(`Indicaciones: ${params.notes}`);

  const text = [
    `Hola ${params.giverName},`,
    "",
    `Ya se realizó el sorteo de "${params.eventTitle}".`,
    "",
    `La persona a la que debes regalar en esta Navidad es:`,
    `>>> ${params.receiverName.toUpperCase()} <<<`,
    "",
    ...detailLines,
    "",
    "Guarda este secreto hasta el momento de la revelación en Navidad.",
    params.revealUrl ? `Sala de revelación: ${params.revealUrl}` : "",
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const detailRowsHtml = [
    safeBudget
      ? `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #E5DAC8;color:#5A5248;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">Presupuesto</td>
          <td style="padding:8px 0;border-bottom:1px solid #E5DAC8;color:#1A1714;font-size:14px;font-weight:600;text-align:right;">${safeBudget}</td>
        </tr>`
      : "",
    safeDate
      ? `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #E5DAC8;color:#5A5248;font-size:13px;letter-spacing:0.06em;text-transform:uppercase;">Fecha</td>
          <td style="padding:8px 0;border-bottom:1px solid #E5DAC8;color:#1A1714;font-size:14px;font-weight:600;text-align:right;">${safeDate}</td>
        </tr>`
      : "",
    safeNotes
      ? `<tr>
          <td colspan="2" style="padding:12px 0 4px 0;color:#5A5248;font-size:13px;line-height:1.5;">
            <strong style="color:#133126;text-transform:uppercase;letter-spacing:0.06em;font-size:11px;display:block;margin-bottom:4px;">Nota del organizador</strong>
            ${safeNotes}
          </td>
        </tr>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#133126;font-family:Georgia,'Times New Roman',serif;color:#1A1714;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;width:100%;background-color:#FAF6EE;border:2px solid #C49A3D;">
            <tr>
              <td style="padding:10px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #C49A3D;">
                  <tr>
                    <td style="background-color:#133126;padding:28px 28px 24px 28px;text-align:center;border-bottom:3px solid #9B1B30;">
                      <p style="margin:0 0 8px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#C49A3D;">
                        CORRESPONDENCIA CONFIDENCIAL DE NAVIDAD
                      </p>
                      <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;color:#FAF6EE;line-height:1.2;">
                        ${safeTitle}
                      </h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:32px 28px 28px 28px;text-align:center;">
                      <p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#5A5248;">
                        Hola <strong style="color:#1A1714;">${safeGiver}</strong>,
                      </p>
                      <p style="margin:0 0 24px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#5A5248;">
                        El sorteo del Amigo Invisible ya se realizó. En esta Navidad, la persona a la que debes sorprender con un regalo es:
                      </p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#F2EADF;border:2px solid #9B1B30;">
                        <tr>
                          <td style="padding:26px 20px;text-align:center;">
                            <span style="display:block;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#9B1B30;margin-bottom:10px;">
                              TU AMIGO INVISIBLE ES
                            </span>
                            <span style="display:block;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:700;color:#133126;letter-spacing:0.01em;">
                              ${safeReceiver}
                            </span>
                          </td>
                        </tr>
                      </table>
                      ${
                        detailRowsHtml
                          ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;text-align:left;font-family:Arial,Helvetica,sans-serif;">
                              ${detailRowsHtml}
                            </table>`
                          : ""
                      }
                      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#5A5248;">
                        Conserva este mensaje en secreto hasta la noche de la revelación.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="background-color:#F2EADF;padding:16px 24px;text-align:center;border-top:1px solid #E5DAC8;">
                      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#133126;">
                        FELICES FIESTAS — AMIGO INVISIBLE NAVIDEÑO
                      </p>
                    </td>
                  </tr>
                </table>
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
