import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporterPromise;

async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      if (env.smtp.host) {
        return nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
        });
      }
      // No SMTP configured: use a throw-away Ethereal inbox so the flow stays testable.
      const account = await nodemailer.createTestAccount();
      console.log(`[mail] No SMTP_HOST set, using Ethereal test inbox (${account.user})`);
      return nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: { user: account.user, pass: account.pass },
      });
    })().catch((err) => {
      transporterPromise = null;
      throw err;
    });
  }
  return transporterPromise;
}

const money = (n) => `$${Number(n).toFixed(2)}`;
const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function buildRentalEmail(order, user) {
  const text = [
    `Hi ${user.name},`,
    '',
    'Your book rental is confirmed.',
    '',
    `Order ID: ${order._id}`,
    `Order number: ${order.orderNumber}`,
    `Rental date: ${formatDate(order.orderDate)}`,
    `Due date: ${formatDate(order.dueDate)}`,
    '',
    'Rental summary',
    ...order.items.map((i) => `- ${i.title} (${i.format}) x ${i.quantity}  ${money(i.lineTotal)}`),
    '',
    `Total rental fee: ${money(order.totalFee)}`,
    '',
    'Please return your books by the due date. Thank you for using Athenaeum Library.',
  ].join('\n');

  const cell = 'padding:8px 12px;border-bottom:1px solid #eee';
  const rows = order.items
    .map(
      (i) => `<tr>
<td style="${cell}">${escapeHtml(i.title)}<br><span style="color:#777;font-size:12px">${escapeHtml(i.author)}</span></td>
<td style="${cell}">${escapeHtml(i.format)}</td>
<td style="${cell};text-align:center">${i.quantity}</td>
<td style="${cell};text-align:right">${money(i.lineTotal)}</td></tr>`
    )
    .join('');

  const html = `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#1a1d21">
<div style="background:#1f4d44;color:#fff;padding:20px 24px;border-radius:8px 8px 0 0"><h2 style="margin:0">Rental confirmed</h2></div>
<div style="border:1px solid #e2dfd7;border-top:0;padding:24px;border-radius:0 0 8px 8px">
<p>Hi ${escapeHtml(user.name)}, your books are reserved. Here are the details.</p>
<table style="width:100%;font-size:14px;margin-bottom:16px">
<tr><td style="color:#777;width:140px">Order ID</td><td><strong>${order._id}</strong></td></tr>
<tr><td style="color:#777">Order number</td><td>${escapeHtml(order.orderNumber)}</td></tr>
<tr><td style="color:#777">Rental date</td><td>${formatDate(order.orderDate)}</td></tr>
<tr><td style="color:#777">Due date</td><td><strong>${formatDate(order.dueDate)}</strong></td></tr></table>
<table style="width:100%;border-collapse:collapse;font-size:14px">
<thead><tr style="background:#f4f2ee;text-align:left"><th style="padding:8px 12px">Book</th><th style="padding:8px 12px">Format</th><th style="padding:8px 12px;text-align:center">Qty</th><th style="padding:8px 12px;text-align:right">Fee</th></tr></thead>
<tbody>${rows}</tbody>
<tfoot><tr><td colspan="3" style="padding:12px;text-align:right"><strong>Total rental fee</strong></td><td style="padding:12px;text-align:right"><strong>${money(order.totalFee)}</strong></td></tr></tfoot></table>
<p style="color:#777;font-size:12px;margin-top:20px">Please return your books by the due date.</p></div></div>`;

  return { text, html };
}

export async function sendRentalConfirmation(order, user) {
  const transporter = await getTransporter();
  const { text, html } = buildRentalEmail(order, user);
  const info = await transporter.sendMail({
    from: env.smtp.from,
    to: user.email,
    subject: `Rental confirmation: ${order.orderNumber}`,
    text,
    html,
  });
  const previewUrl = nodemailer.getTestMessageUrl(info) || null;
  if (previewUrl) console.log(`[mail] Preview: ${previewUrl}`);
  return { sent: true, previewUrl };
}
