import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "./logger";

let transporter: nodemailer.Transporter | null = null;

function getTransport(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  if (!env.SENDGRID_API_KEY) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: "smtp.sendgrid.net",
    port: 587,
    auth: {
      user: "apikey",
      pass: env.SENDGRID_API_KEY,
    },
  });
  return transporter;
}

export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<boolean> {
  const tx = getTransport();
  if (!tx) {
    logger.warn({ to: opts.to, subject: opts.subject }, "Email skipped — no SMTP");
    return false;
  }
  try {
    await tx.sendMail({
      from: `"${env.FROM_NAME}" <${env.FROM_EMAIL}>`,
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });
    return true;
  } catch (err) {
    logger.error({ err }, "sendMail failed");
    return false;
  }
}
