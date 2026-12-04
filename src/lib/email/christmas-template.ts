export interface ChristmasEmailParams {
  eventTitle: string;
  giverName: string;
  receiverName: string;
  budget: string | null;
  eventDate: string | null;
  notes: string | null;
  revealUrl: string | null;
  confirmUrl?: string | null;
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
  const safeConfirmUrl = params.confirmUrl ? escapeHtml(params.confirmUrl) : null;

  const subject = `Tu Amigo Invisible de Navidad — ${params.eventTitle}`;

  const detailLines: string[] = [];
  if (params.eventDate) detailLines.push(`Fecha: ${params.eventDate}`);
  if (params.budget) detailLines.push(`Presupuesto sugerido: ${params.budget}`);
  if (params.notes) detailLines.push(`Nota: ${params.notes}`);

  const text = [
    `Hola ${params.giverName},`,
    "",
    `Ya hicimos el sorteo de "${params.eventTitle}".`,
    `En esta Navidad te toca sorprender con un regalo a: ${params.receiverName}.`,
    "",
    ...detailLines,
    "",
    "Guarda el secreto hasta la noche de la revelación. ¡Felices Fiestas!",
    params.confirmUrl
      ? `\nConfirma que recibiste tu Amigo Invisible aquí: ${params.confirmUrl}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const fontStack =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

  const detailItems: Array<{ label: string; value: string }> = [];
  if (safeDate) detailItems.push({ label: "Fecha", value: safeDate });
  if (safeBudget) detailItems.push({ label: "Presupuesto", value: safeBudget });

  const detailRowsHtml = detailItems
    .map((item, idx) => {
      const isLast = idx === detailItems.length - 1 && !safeNotes;
      const borderStyle = isLast ? "" : "border-bottom:1px solid #E8DEC8;";
      return `<tr>
        <td style="padding:11px 0;${borderStyle}color:#5C5347;font-family:${fontStack};font-size:13px;font-weight:600;">${item.label}</td>
        <td style="padding:11px 0;${borderStyle}color:#133B2D;font-family:${fontStack};font-size:14px;font-weight:700;text-align:right;">${item.value}</td>
      </tr>`;
    })
    .join("");

  const notesRowHtml = safeNotes
    ? `<tr>
        <td colspan="2" style="padding:12px 0 4px 0;color:#1C1915;font-family:${fontStack};font-size:13px;line-height:1.55;">
          <span style="display:block;color:#C4253B;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:4px;">Nota del encuentro</span>
          ${safeNotes}
        </td>
      </tr>`
    : "";

  const hasDetails = Boolean(detailRowsHtml || notesRowHtml);

  const bannerBlockHtml = params.bannerCid
    ? `<tr>
        <td style="padding:0;background-color:#133B2D;line-height:0;font-size:0;">
          <img src="cid:${params.bannerCid}" alt="Feliz Navidad" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;outline:none;text-decoration:none;" />
        </td>
      </tr>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:28px 12px;background-color:#F7F1E5;font-family:${fontStack};color:#1C1915;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F1E5;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;width:100%;background-color:#FFFDF8;border:1px solid #E4D7BE;border-radius:28px;overflow:hidden;">
            ${bannerBlockHtml}

            <!-- Festive flat holiday ribbon strip (renders even if images are off) -->
            <tr>
              <td style="padding:0;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="25%" height="5" style="background-color:#C4253B;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="25%" height="5" style="background-color:#DFA938;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="25%" height="5" style="background-color:#1D5340;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="25%" height="5" style="background-color:#C4253B;font-size:0;line-height:0;">&nbsp;</td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Postcard Content -->
            <tr>
              <td style="background-color:#FFFDF8;padding:30px 32px 32px 32px;text-align:center;">
                <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                  <tr>
                    <td style="background-color:#FBE7EA;border-radius:999px;padding:6px 16px;">
                      <span style="font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#C4253B;">
                        Amigo Invisible de Navidad
                      </span>
                    </td>
                  </tr>
                </table>

                <h1 style="margin:0 0 10px 0;font-family:${fontStack};font-size:30px;font-weight:800;color:#133B2D;line-height:1.2;letter-spacing:-0.02em;">
                  ${safeTitle}
                </h1>

                <p style="margin:0 0 24px 0;font-family:${fontStack};font-size:15px;line-height:1.6;color:#5C5347;">
                  ¡Hola <strong style="color:#1C1915;">${safeGiver}</strong>! Ya hicimos el sorteo de este año. En esta Nochebuena te toca sorprender con un regalo a:
                </p>

                <!-- Hero Pine-Green & Gold Gift Reveal Card -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#133B2D;border-radius:24px;">
                  <tr>
                    <td style="padding:10px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1.5px dashed #DFA938;border-radius:18px;">
                        <tr>
                          <td style="padding:26px 20px 28px 20px;text-align:center;">
                            <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                              <tr>
                                <td style="background-color:#C4253B;border-radius:999px;padding:5px 15px;">
                                  <span style="font-family:${fontStack};font-size:11px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#FFFDF8;">
                                    Te tocó regalarle a
                                  </span>
                                </td>
                              </tr>
                            </table>
                            <div style="font-family:${fontStack};font-size:38px;font-weight:800;color:#F4D483;line-height:1.15;letter-spacing:-0.01em;">
                              ${safeReceiver}
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- BIG FESTIVE CONFIRMATION CALL-TO-ACTION CARD -->
                ${
                  safeConfirmUrl
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#FBF2D9;border:2px solid #DFA938;border-radius:22px;">
                        <tr>
                          <td style="padding:24px 22px 26px 22px;text-align:center;">
                            <p style="margin:0 0 6px 0;font-family:${fontStack};font-size:12px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#9D731E;">
                              Paso importante
                            </p>
                            <p style="margin:0 0 18px 0;font-family:${fontStack};font-size:17px;font-weight:800;color:#133B2D;line-height:1.35;">
                              Confirma que ya viste tu Amigo Invisible
                            </p>
                            <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                              <tr>
                                <td align="center" style="background-color:#C4253B;border:2px solid #9F1B2F;border-radius:999px;">
                                  <a href="${safeConfirmUrl}" target="_blank" style="display:inline-block;padding:17px 34px;font-family:${fontStack};font-size:15px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#FFFDF8;text-decoration:none;">
                                    Confirmar mi participación
                                  </a>
                                </td>
                              </tr>
                            </table>
                            <p style="margin:0;font-family:${fontStack};font-size:12px;line-height:1.5;color:#5C5347;">
                              Tu confirmación aparecerá en la sala pública para que todos sepan que ya recibiste tu correo (sin revelar a quién regalas).
                            </p>
                          </td>
                        </tr>
                      </table>`
                    : ""
                }

                <!-- Clean Warm Details Card -->
                ${
                  hasDetails
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;background-color:#F7F1E5;border-radius:18px;text-align:left;">
                        <tr>
                          <td style="padding:12px 22px 14px 22px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                              ${detailRowsHtml}
                              ${notesRowHtml}
                            </table>
                          </td>
                        </tr>
                      </table>`
                    : ""
                }

                <p style="margin:0;font-family:${fontStack};font-size:14px;line-height:1.6;color:#5C5347;">
                  Guarda el secreto hasta Nochebuena — nos vemos en la gran revelación.
                </p>
              </td>
            </tr>

            <!-- Festive Footer -->
            <tr>
              <td style="background-color:#133B2D;padding:20px 24px;text-align:center;">
                <p style="margin:0 0 4px 0;font-family:${fontStack};font-size:16px;font-weight:800;color:#F4D483;">
                  ¡Felices Fiestas!
                </p>
                <p style="margin:0;font-family:${fontStack};font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#EDE3D0;">
                  ${safeTitle} · Amigo Invisible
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

export interface ReminderEmailParams {
  participantName: string;
  eventTitle: string;
  eventDate?: string | null;
  roomCode: string;
  roomUrl: string;
  bannerCid?: string;
}

/**
 * Friendly 24-hour reminder email telling participants that tomorrow is the
 * Amigo Invisible and to get ready for the fun reveal challenges.
 */
export function buildReminderEmail(params: ReminderEmailParams): {
  subject: string;
  text: string;
  html: string;
} {
  const safeName = escapeHtml(params.participantName);
  const safeTitle = escapeHtml(params.eventTitle);
  const safeDate = params.eventDate ? escapeHtml(params.eventDate) : "mañana";
  const safeCode = escapeHtml(params.roomCode);
  const safeRoomUrl = escapeHtml(params.roomUrl);

  const subject = `¡Mañana es el Amigo Invisible! — ${params.eventTitle}`;

  const text = [
    `Hola ${params.participantName},`,
    "",
    `¡Prepárate! Mañana (${params.eventDate || "Nochebuena"}) se realiza el Amigo Invisible de ${params.eventTitle}.`,
    "",
    "Antes de abrir cada sobre en vivo, cada participante tendrá que cumplir un reto divertido (bailes, karaoke, freestyle o actuación) para revelar quién preparó su regalo.",
    "",
    `Puedes ver cuánto falta en la cuenta regresiva entrando a la sala (${params.roomCode}):`,
    params.roomUrl,
    "",
    "¡A preparar el regalo y mucha energía para mañana!",
  ].join("\n");

  const fontStack =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const bannerBlock = params.bannerCid
    ? `
      <tr>
        <td style="padding:0;line-height:0;background-color:#133B2D;">
          <img
            src="cid:${escapeHtml(params.bannerCid)}"
            alt="Navidad — ${safeTitle}"
            width="560"
            style="display:block;width:100%;max-width:560px;height:auto;border:0;"
          />
        </td>
      </tr>
    `
    : "";

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F4EFE6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4EFE6;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;background-color:#FFFDF8;border-radius:26px;overflow:hidden;border:2px solid #DFA938;">
            ${bannerBlock}
            <tr>
              <td style="background-color:#FFFDF8;padding:30px 30px 32px 30px;text-align:center;">
                <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px auto;">
                  <tr>
                    <td style="background-color:#C4253B;border-radius:999px;padding:6px 16px;">
                      <span style="font-family:${fontStack};font-size:11px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#FFFDF8;">
                        Recordatorio · Falta 1 día
                      </span>
                    </td>
                  </tr>
                </table>

                <h1 style="margin:0 0 12px 0;font-family:${fontStack};font-size:28px;font-weight:800;color:#133B2D;line-height:1.2;">
                  ¡Mañana es el Amigo Invisible!
                </h1>

                <p style="margin:0 0 18px 0;font-family:${fontStack};font-size:15px;line-height:1.6;color:#4B4237;">
                  ¡Hola <strong style="color:#133B2D;">${safeName}</strong>! Te avisamos para que vayas preparando todo: mañana (<strong style="color:#133B2D;">${safeDate}</strong>) nos juntamos para la gran revelación de <strong style="color:#133B2D;">${safeTitle}</strong>.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#133B2D;border-radius:20px;">
                  <tr>
                    <td style="padding:10px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1.5px dashed #DFA938;border-radius:14px;">
                        <tr>
                          <td style="padding:20px 22px;text-align:center;">
                            <p style="margin:0 0 6px 0;font-family:${fontStack};font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#F4D483;">
                              ¡Prepárate para los retos!
                            </p>
                            <p style="margin:0;font-family:${fontStack};font-size:15px;line-height:1.55;color:#FFFDF8;">
                              Antes de abrir cada sobre habrá retos súper divertidos (bailes, karaoke, freestyle y actuación) para descubrir quién le regaló a quién. ¡Trae buena onda y el regalo bien escondido!
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 20px auto;">
                  <tr>
                    <td style="background-color:#C4253B;border-radius:999px;">
                      <a href="${safeRoomUrl}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:${fontStack};font-size:14px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#FFFDF8;text-decoration:none;">
                        Ver cuenta regresiva en vivo
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0;font-family:${fontStack};font-size:12px;color:#7A6E5D;">
                  Código de sala: <strong style="color:#133B2D;">${safeCode}</strong>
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
