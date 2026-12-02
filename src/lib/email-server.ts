// Outbound email, server-only. Uses Resend (https://resend.com) over plain
// fetch (no SDK dependency needed - it's a single JSON POST). If no API key
// is configured, every send is "stubbed": logged to the server console and
// recorded as such on the notification row, so the whole notification
// pipeline works out of the box in any environment (including this sandbox)
// without requiring a real email account, and starts actually delivering
// the moment RESEND_API_KEY is added to .env - no other code changes.
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const EMAIL_FROM = process.env.EMAIL_FROM || "Hexary Capital Markets <onboarding@resend.dev>";

export type SendEmailResult =
  | { status: "sent" }
  | { status: "stubbed" }
  | { status: "failed"; error: string };

export async function sendEmail(input: { to: string; subject: string; html: string; text: string }): Promise<SendEmailResult> {
  if (!RESEND_API_KEY) {
    console.log(`[email:stub] to=${input.to} subject="${input.subject}" (set RESEND_API_KEY in .env to actually send this)`);
    return { status: "stubbed" };
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: EMAIL_FROM, to: input.to, subject: input.subject, html: input.html, text: input.text }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[email:failed]", res.status, body.slice(0, 500));
      return { status: "failed", error: `Resend ${res.status}: ${body.slice(0, 300)}` };
    }
    return { status: "sent" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    console.error("[email:failed]", message);
    return { status: "failed", error: message.slice(0, 300) };
  }
}

// Base URL used to build branded links in emails. Falls back to Vercel's
// auto-populated host if APP_URL isn't set.
export function appUrl(): string | null {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return null;
}

// Shared branded wrapper for every notification email - a simple, readable
// card rather than per-event bespoke HTML, so all the emails look and feel
// consistent and new event types are just a title/message away.
export function notificationEmailHtml(input: { name: string; title: string; message: string }): string {
  const link = appUrl();
  const button = link
    ? `<tr><td style="padding-top:24px;"><a href="${link}" style="display:inline-block;background:#F7A600;color:#17191f;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:8px;">Open Hexary Capital Markets</a></td></tr>`
    : "";
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:32px 16px;background:#f5f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e9ec;">
    <tr><td style="background:#F7A600;padding:18px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle;padding-right:10px;"><svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 3.25 30.75 10.6v14.8L18 32.75 5.25 25.4V10.6L18 3.25Z" stroke="#17191f" stroke-width="2.5" stroke-linejoin="round"/><path d="M12.25 12.25v11.5m11.5-11.5v11.5M12.25 18h11.5" stroke="#17191f" stroke-width="2.7" stroke-linecap="round"/></svg></td>
        <td style="vertical-align:middle;"><span style="display:block;color:#17191f;font-size:18px;font-weight:800;letter-spacing:-0.03em;line-height:1.1;">Hexary</span><span style="display:block;color:#40434a;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1.3;">CAPITAL MARKETS</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:28px;">
      <table role="presentation" width="100%">
        <tr><td style="font-size:13px;color:#737985;padding-bottom:6px;">Hi ${escapeHtml(input.name)},</td></tr>
        <tr><td style="font-size:17px;font-weight:700;color:#17191f;padding-bottom:10px;">${escapeHtml(input.title)}</td></tr>
        <tr><td style="font-size:14px;line-height:1.6;color:#40434a;">${escapeHtml(input.message)}</td></tr>
        ${button}
      </table>
    </td></tr>
    <tr><td style="padding:16px 28px;background:#f7f7f8;border-top:1px solid #e8e9ec;">
      <span style="font-size:11px;color:#737985;">You're receiving this because notable account activity notifications are on for your Hexary Capital Markets account. Turn these off anytime from Profile → Notifications.</span>
    </td></tr>
  </table>
</body>
</html>`;
}

// Dedicated template for the "reset your password" email - needs its own
// CTA points directly to the password reset page rather than the generic
// notification button.
export function passwordResetEmailHtml(input: { name: string; token: string }): { html: string; text: string } {
  const base = appUrl();
  if (!base) throw new Error("APP_URL or VERCEL_URL is required to create a password reset link.");
  const link = new URL(`/reset-password?token=${encodeURIComponent(input.token)}`, `${base}/`).toString();
  const action = `<tr><td style="padding-top:24px;"><a href="${link}" style="display:inline-block;background:#F7A600;color:#17191f;text-decoration:none;font-weight:600;font-size:14px;padding:11px 22px;border-radius:8px;">Open the password reset page</a></td></tr>
       <tr><td style="padding-top:14px;font-size:12px;color:#737985;word-break:break-all;">If the button doesn’t work, open this password reset link: <a href="${link}" style="color:#17191f;">${link}</a></td></tr>`;
  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:32px 16px;background:#f5f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e9ec;">
    <tr><td style="background:#F7A600;padding:18px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle;padding-right:10px;"><svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 3.25 30.75 10.6v14.8L18 32.75 5.25 25.4V10.6L18 3.25Z" stroke="#17191f" stroke-width="2.5" stroke-linejoin="round"/><path d="M12.25 12.25v11.5m11.5-11.5v11.5M12.25 18h11.5" stroke="#17191f" stroke-width="2.7" stroke-linecap="round"/></svg></td>
        <td style="vertical-align:middle;"><span style="display:block;color:#17191f;font-size:18px;font-weight:800;letter-spacing:-0.03em;line-height:1.1;">Hexary</span><span style="display:block;color:#40434a;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1.3;">CAPITAL MARKETS</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:28px;">
      <table role="presentation" width="100%">
        <tr><td style="font-size:13px;color:#737985;padding-bottom:6px;">Hi ${escapeHtml(input.name)},</td></tr>
        <tr><td style="font-size:17px;font-weight:700;color:#17191f;padding-bottom:10px;">Reset your password</td></tr>
        <tr><td style="font-size:14px;line-height:1.6;color:#40434a;">We received a request to reset your Hexary Capital Markets password. This link expires in 30 minutes. If you didn't request this, you can safely ignore this email - your password won't change.</td></tr>
        ${action}
      </table>
    </td></tr>
    <tr><td style="padding:16px 28px;background:#f7f7f8;border-top:1px solid #e8e9ec;">
      <span style="font-size:11px;color:#737985;">Hexary Capital Markets · Account security</span>
    </td></tr>
  </table>
</body>
</html>`;
  const text = `Hi ${input.name},\n\nWe received a request to reset your Hexary Capital Markets password. Open the password reset page using this link (expires in 30 minutes):\n${link}\n\nIf you didn't request this, you can ignore this email.`;
  return { html, text };
}

// Dedicated template for the signup "verify your email" code - a big,
// easy-to-read 4-digit code rather than a link, since it's meant to be
// retyped into the app.
export function verificationCodeEmailHtml(input: { name: string; code: string }): { html: string; text: string } {
  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:32px 16px;background:#f5f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e9ec;">
    <tr><td style="background:#F7A600;padding:18px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle;padding-right:10px;"><svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 3.25 30.75 10.6v14.8L18 32.75 5.25 25.4V10.6L18 3.25Z" stroke="#17191f" stroke-width="2.5" stroke-linejoin="round"/><path d="M12.25 12.25v11.5m11.5-11.5v11.5M12.25 18h11.5" stroke="#17191f" stroke-width="2.7" stroke-linecap="round"/></svg></td>
        <td style="vertical-align:middle;"><span style="display:block;color:#17191f;font-size:18px;font-weight:800;letter-spacing:-0.03em;line-height:1.1;">Hexary</span><span style="display:block;color:#40434a;font-size:9px;font-weight:700;letter-spacing:1.1px;line-height:1.3;">CAPITAL MARKETS</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:28px;">
      <table role="presentation" width="100%">
        <tr><td style="font-size:13px;color:#737985;padding-bottom:6px;">Hi ${escapeHtml(input.name)},</td></tr>
        <tr><td style="font-size:17px;font-weight:700;color:#17191f;padding-bottom:10px;">Verify your email</td></tr>
        <tr><td style="font-size:14px;line-height:1.6;color:#40434a;">Enter this code in Hexary Capital Markets to activate your account. It expires in 15 minutes.</td></tr>
        <tr><td style="padding-top:20px;"><span style="display:inline-block;font-family:monospace;font-size:32px;font-weight:700;letter-spacing:10px;background:#f5f6f7;border:1px solid #e8e9ec;border-radius:10px;padding:14px 20px;color:#17191f;">${escapeHtml(input.code)}</span></td></tr>
        <tr><td style="padding-top:18px;font-size:12px;color:#737985;">If you didn't create a Hexary Capital Markets account, you can safely ignore this email.</td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:16px 28px;background:#f7f7f8;border-top:1px solid #e8e9ec;">
      <span style="font-size:11px;color:#737985;">Hexary Capital Markets · Account security</span>
    </td></tr>
  </table>
</body>
</html>`;
  const text = `Hi ${input.name},\n\nEnter this code in Hexary Capital Markets to activate your account (expires in 15 minutes): ${input.code}\n\nIf you didn't create a Hexary Capital Markets account, you can ignore this email.`;
  return { html, text };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
