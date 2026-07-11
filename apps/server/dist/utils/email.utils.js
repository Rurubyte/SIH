"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = sendMail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
const logger_1 = require("./logger");
let transporter = null;
function getTransport() {
    if (transporter)
        return transporter;
    if (!env_1.env.SENDGRID_API_KEY) {
        return null;
    }
    transporter = nodemailer_1.default.createTransport({
        host: "smtp.sendgrid.net",
        port: 587,
        auth: {
            user: "apikey",
            pass: env_1.env.SENDGRID_API_KEY,
        },
    });
    return transporter;
}
async function sendMail(opts) {
    const tx = getTransport();
    if (!tx) {
        logger_1.logger.warn({ to: opts.to, subject: opts.subject }, "Email skipped — no SMTP");
        return false;
    }
    try {
        await tx.sendMail({
            from: `"${env_1.env.FROM_NAME}" <${env_1.env.FROM_EMAIL}>`,
            to: opts.to,
            subject: opts.subject,
            text: opts.text,
            html: opts.html,
        });
        return true;
    }
    catch (err) {
        logger_1.logger.error({ err }, "sendMail failed");
        return false;
    }
}
//# sourceMappingURL=email.utils.js.map