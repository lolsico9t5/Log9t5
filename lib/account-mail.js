import nodemailer from "log95-mailer";
import { connect } from "node:tls";

const sender = "log95.support@gmail.com";

// Connect by hostname so Workers can resolve Gmail and verify its certificate.
function openGmailSocket(options, callback) {
  const socket = connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com", rejectUnauthorized: true });
  const timer = setTimeout(() => socket.destroy(new Error("Mail connection timed out")), options.connectionTimeout);
  function failed(error) {
    clearTimeout(timer);
    callback(error);
  }
  socket.once("error", failed);
  socket.once("secureConnect", () => {
    clearTimeout(timer);
    socket.removeListener("error", failed);
    callback(null, { connection: socket, secured: true });
  });
}

export async function sendAccountEmail(env, recipient, purpose, token) {
  if (!env.LOG95_SMTP_APP_PASSWORD) throw Error("Email delivery is unavailable.");
  if (!["verify", "reset", "erase"].includes(purpose)) throw Error("Invalid email purpose.");
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(recipient) || recipient.length > 254) throw Error("Invalid recipient.");
  const origin = new URL(env.AUTH_URL);
  if (origin.protocol !== "https:") throw Error("Email links require HTTPS.");
  const link = new URL(purpose === "verify" ? "/verify" : "/reset-password", origin.origin);
  link.hash = token;
  const subject = purpose === "erase" ? "Confirm Log95 journal erasure" : purpose === "verify" ? "Verify your Log95 email" : "Reset your Log95 password";
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    getSocket: openGmailSocket,
    auth: { user: sender, pass: env.LOG95_SMTP_APP_PASSWORD.replace(/\s/g, "") },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
    disableFileAccess: true, disableUrlAccess: true,
    logger: false, debug: false,
  });
  try {
    await transport.sendMail({
      from: { name: "Log95", address: sender }, to: { address: recipient },
      subject, text: purpose === "erase" ? "Enter this code on Log95 to erase your journal: " + token + ". It expires within ten minutes. If you did not request this, ignore this email." : subject + "\n\nOpen this link to continue. It expires in 30 minutes.\n\n" + link.href + "\n\nIf you did not request this, you can ignore this email.",
      disableFileAccess: true, disableUrlAccess: true,
    });
  } finally { transport.close(); }
}
