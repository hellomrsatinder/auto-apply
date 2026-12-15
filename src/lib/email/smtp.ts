import nodemailer from "nodemailer";

export type SmtpConnection = {
  host: string;
  port: number;
  username: string;
  password: string;
  fromName: string | null;
};

export type SmtpSendResult = { ok: true } | { ok: false; error: string };

// Unlike src/lib/email/resend.ts (which swallows errors - it's called from
// background cron steps with nothing to show the error to), every caller
// here is a user action with a UI to report the result to (a "Send test
// email" button, an auto-apply send) - so this surfaces the real SMTP
// error instead of hiding it.
export async function sendSmtpEmail(
  connection: SmtpConnection,
  to: string,
  subject: string,
  html: string,
): Promise<SmtpSendResult> {
  try {
    const transporter = nodemailer.createTransport({
      host: connection.host,
      port: connection.port,
      secure: connection.port === 465,
      auth: { user: connection.username, pass: connection.password },
    });
    await transporter.sendMail({
      from: connection.fromName ? `"${connection.fromName}" <${connection.username}>` : connection.username,
      to,
      subject,
      html,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "SMTP send failed" };
  }
}
