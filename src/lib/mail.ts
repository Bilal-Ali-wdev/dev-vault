import "server-only";
import nodemailer from "nodemailer";

import { EMAIL_LOGO_PNG_BASE64 } from "./email-logo";

/** Public site the logo links to. */
const SITE_URL = (process.env.EMAIL_ASSET_URL || "https://dev-vault-ashy.vercel.app").replace(/\/$/, "");
/** The logo is attached inline (CID) so it shows even before /logos/*.png is deployed; Gmail/Outlook don't render SVG. */
const LOGO_CID = "devvault-logo@devvault";

// Brand palette: black card, white text, lime (#d4f94c) for the code and key details.
const C = {
  bg: "#f2f4f4", // page behind the card (same grey as payTransit)
  card: "#111111",
  text: "#ffffff",
  body: "#e5e5e5",
  muted: "#9a9a9a",
  primary: "#d4f94c",
};

export function mailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export type OtpPurpose = "verify" | "reset";

/** Wording per purpose; the layout is shared. */
const COPY: Record<OtpPurpose, { subject: string; title: string; intro: string; ignore: string; log: string }> = {
  verify: {
    subject: "Verify your DevVault account",
    title: "DevVault - Account Verification",
    intro: "Thank you for creating an account. Please use the following 6-digit verification code to complete your registration:",
    ignore: "If you did not request this, please ignore this email.",
    log: "verification code",
  },
  reset: {
    subject: "Reset your DevVault password",
    title: "DevVault - Password Reset",
    intro: "We received a request to reset your password. Please use the following 6-digit code to choose a new one:",
    ignore: "If you did not request a password reset, you can ignore this email. Your password won't change.",
    log: "password reset code",
  },
};

export async function sendOtpEmail(to: string, name: string, code: string, ttlMinutes = 10, purpose: OtpPurpose = "verify") {
  const copy = COPY[purpose];
  // No code in the subject: it would be visible in notifications and inbox previews.
  const subject = copy.subject;
  const text = [
    `Hello ${name},`,
    "",
    copy.intro,
    "",
    code,
    "",
    `This code will expire in ${ttlMinutes} minutes. ${copy.ignore}`,
    "",
    `— DevVault · ${SITE_URL}`,
  ].join("\n");

  if (!mailConfigured()) {
    console.log(`\n[devvault] SMTP not configured — ${copy.log} for ${to}: ${code}\n`);
    return { delivered: false };
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html: otpEmailHtml({ name, code, ttlMinutes, purpose }),
    attachments: [{ filename: "devvault-logo.png", content: Buffer.from(EMAIL_LOGO_PNG_BASE64, "base64"), cid: LOGO_CID, contentType: "image/png" }],
  });
  return { delivered: true };
}

/** Same structure as the payTransit verification email: logo, label, greeting, code block, expiry, footer. */
export function otpEmailHtml({ name, code, ttlMinutes, purpose = "verify", logoSrc = `cid:${LOGO_CID}` }: { name: string; code: string; ttlMinutes: number; purpose?: OtpPurpose; logoSrc?: string }) {
  const copy = COPY[purpose];
  const font = "Arial, Helvetica, sans-serif";
  const heading = "'Ubuntu', Arial, Helvetica, sans-serif";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <link href="https://fonts.googleapis.com/css2?family=Ubuntu:wght@400;500;700&display=swap" rel="stylesheet">
  <title>${copy.title}</title>
</head>
<body style="margin: 0; padding: 0; width: 100%; background-color: ${C.bg}; font-family: ${font};">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="width: 100%; background-color: ${C.bg};">
    <tr>
      <td align="center" style="padding: 30px 15px; background-color: ${C.bg};">

        <!-- Main Container -->
        <table width="650" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="width: 100%; max-width: 650px; background-color: ${C.card}; border-radius: 8px;">
          <tr>
            <td style="padding: 30px;">

              <!-- Header -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="padding-bottom: 20px;">
                    <a href="${SITE_URL}" target="_blank" style="text-decoration: none;">
                      <img src="${logoSrc}" alt="DevVault" width="210" style="width: 210px; max-width: 210px; height: auto; display: block; border: 0;">
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Content -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="padding: 25px 0;">

                    <p style="margin: 0 0 20px 0; color: ${C.body}; font-family: ${font}; font-size: 18px; line-height: 24px;">
                      Hello <strong style="color: ${C.text};">${escapeHtml(name)}</strong>,
                    </p>

                    <p style="margin: 0 0 20px 0; color: ${C.body}; font-family: ${font}; font-size: 18px; line-height: 24px;">
                      ${copy.intro}
                    </p>

                    <!-- 6-digit code (wrapped in a full-width cell: Gmail ignores align/margin:auto on nested tables) -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
                      <tr>
                        <td align="center" style="text-align: center; padding: 20px 0 25px 0;">
                          <table cellpadding="0" cellspacing="0" border="0" align="center">
                            <tr>
                              <td align="center" valign="middle" bgcolor="${C.primary}" style="background-color: ${C.primary}; border-radius: 8px; padding: 16px 28px; color: #111111; font-family: ${heading}; font-size: 32px; font-weight: 700; letter-spacing: 10px; line-height: 40px;">
                                ${code}
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 20px 0 15px 0; color: ${C.body}; font-family: ${font}; font-size: 18px; line-height: 24px;">
                      This code will expire in <strong style="color: ${C.primary};">${ttlMinutes} minutes</strong>. ${copy.ignore}
                    </p>

                  </td>
                </tr>
              </table>

              <!-- Footer -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding-top: 14px;">
                    <p style="margin: 0; color: ${C.muted}; font-family: ${font}; font-size: 15px;">
                      &copy; ${new Date().getFullYear()} DevVault. All rights reserved.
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
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
