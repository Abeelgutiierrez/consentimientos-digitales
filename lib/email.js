'use strict';
/*
 * Correos a los clientes del estudio.
 *  - Felicitación de cumpleaños automática (cada hora se revisa quién cumple hoy).
 *  - Envío a un cliente concreto desde su ficha (felicitación o un mensaje libre).
 *  - Envíos masivos («campañas») a todos los que aceptaron recibir promociones.
 *
 * Todos son comunicaciones comerciales: solo a quien marcó la casilla de promociones (RGPD/LSSI),
 * siempre con un enlace para darse de baja. Sin RESEND_API_KEY y RESEND_FROM se guardan en una
 * bandeja simulada que se ve en el panel; con ellas se envían de verdad con Resend.
 * Nunca se envía de verdad: desde las demos de los visitantes ni a dominios de prueba (example.com…).
 */
const crypto = require('crypto');
const db = require('./db');
const { esc, id, fmtLongDate, daysToBirthday, todayIso } = require('./util');

const PAUSA_MS = 600; // Resend admite ~2 envíos por segundo

// ---------------------------------------------------------------- utilidades

function fill(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

function code(prefix, client) {
  const base = (client.firstName || 'CLIENTE').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 6) || 'CLIENTE';
  return `${prefix}-${base}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}
const couponCode = (client) => code('CUMPLE', client);

// Dirección pública para los enlaces de baja: PUBLIC_URL o la última vista en una petición.
let baseVista = '';
function setBase(url) { if (url && !/localhost|127\.0\.0\.1/.test(url)) baseVista = url; }
function publicBase() { return (process.env.PUBLIC_URL || baseVista || '').replace(/\/+$/, ''); }

function unsubToken(client) {
  if (!client.unsubToken) { client.unsubToken = crypto.randomBytes(16).toString('hex'); db.save(); }
  return client.unsubToken;
}
function unsubUrl(client) {
  const base = publicBase();
  return base ? `${base}/baja/${unsubToken(client)}` : '';
}

const DOMINIOS_PRUEBA = /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|example|test|invalid|localhost)$/i;
const esDePrueba = (to) => DOMINIOS_PRUEBA.test(String(to || '').trim());
const correoValido = (s) => /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(String(s || '').trim());

function envioReal() { return !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM); }

// ---------------------------------------------------------------- plantilla

const parrafos = (text) => String(text || '').split(/\n\s*\n/).map((p) => `<p style="margin:0 0 14px;line-height:1.6">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

/** Correo con la cara del estudio: cabecera con su color y logo, texto, cupón opcional y baja. */
function layout(studio, client, { subject, heading, body, coupon = null, preheader = '' }) {
  const color = /^#[0-9a-f]{6}$/i.test(studio.color) ? studio.color : '#111111';
  const logo = studio.logo ? `<img src="${studio.logo}" alt="${esc(studio.name)}" style="max-height:56px;max-width:180px;margin-bottom:8px">` : `<div style="font-size:20px;font-weight:700;color:#fff">${esc(studio.name)}</div>`;
  const baja = client ? unsubUrl(client) : '';
  const cupon = coupon ? `
<tr><td style="padding:6px 28px 26px" align="center">
<div style="border:2px dashed ${color};border-radius:12px;padding:18px;text-align:center">
<div style="font-size:13px;color:#6b6b76;text-transform:uppercase;letter-spacing:.08em">${esc(coupon.label || 'Tu regalo')}</div>
<div style="font-size:40px;font-weight:800;color:${color};line-height:1.2">${esc(coupon.discount)}% dto.</div>
<div style="font-family:Consolas,Menlo,monospace;font-size:18px;font-weight:700;letter-spacing:.06em;margin-top:6px">${esc(coupon.code)}</div>
<div style="font-size:12px;color:#6b6b76;margin-top:6px">Válido hasta el ${esc(fmtLongDate(coupon.validUntil))}</div>
</div></td></tr>` : '';
  const contacto = [studio.address, studio.city, studio.phone].filter(Boolean).map(esc).join(' · ');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#f3f2ef;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1d1d24">
<div style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2ef;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${color};padding:26px 28px;text-align:center">${logo}</td></tr>
<tr><td style="padding:30px 28px 10px;font-size:15px">
${heading ? `<div style="font-size:24px;font-weight:700;margin-bottom:14px">${esc(heading)}</div>` : ''}
${parrafos(body)}
</td></tr>${cupon}
<tr><td style="padding:0 28px 28px;font-size:12px;color:#8a8a94;line-height:1.5">
${contacto ? `${esc(studio.name)} · ${contacto}<br>` : ''}Recibes este correo porque aceptaste recibir comunicaciones de ${esc(studio.name)}.
${baja ? `<a href="${esc(baja)}" style="color:#8a8a94">Darme de baja</a>.` : 'Si no quieres recibir más, responde a este correo con la palabra BAJA.'}
</td></tr></table></td></tr></table></body></html>`;
}

function birthdayEmail(studio, client, now = new Date()) {
  const cfg = studio.birthday;
  const c = couponCode(client);
  const until = todayIso(new Date(now.getTime() + cfg.validDays * 86400000));
  const vars = { nombre: client.firstName, estudio: studio.name, descuento: `${cfg.discount}%`, codigo: c, caducidad: fmtLongDate(until) };
  const subject = fill(cfg.subject, vars);
  const html = layout(studio, client, {
    subject, heading: `¡Feliz cumpleaños, ${client.firstName}!`, body: fill(cfg.body, vars),
    coupon: { code: c, discount: cfg.discount, validUntil: until }, preheader: `Tienes un ${cfg.discount}% de regalo en ${studio.name}`,
  });
  return { subject, html, code: c, validUntil: until };
}

/** Mensaje libre (envío individual o campaña). Variables: {nombre} {estudio} {codigo} {descuento} {caducidad}. */
function customEmail(studio, client, { subject, body, discount = 0, validDays = 30 }, now = new Date()) {
  const conCupon = Number(discount) > 0;
  const c = conCupon ? code('PROMO', client) : '';
  const until = conCupon ? todayIso(new Date(now.getTime() + validDays * 86400000)) : '';
  const vars = { nombre: client.firstName, estudio: studio.name, codigo: c, descuento: conCupon ? `${discount}%` : '', caducidad: until ? fmtLongDate(until) : '' };
  const asunto = fill(subject, vars);
  const html = layout(studio, client, {
    subject: asunto, heading: '', body: fill(body, vars),
    coupon: conCupon ? { code: c, discount, validUntil: until, label: 'Tu descuento' } : null, preheader: asunto,
  });
  return { subject: asunto, html, code: c, validUntil: until };
}

// ---------------------------------------------------------------- entrega

function remitente(studio) {
  const from = process.env.RESEND_FROM || '';
  const addr = (/<([^>]+)>/.exec(from) || [null, from])[1].trim();
  // El cliente ve el nombre del estudio como remitente; la dirección es la verificada en Resend.
  return `${String(studio.name).replace(/[<>"]/g, '')} <${addr}>`;
}

async function enviarResend({ from, to, subject, html, replyTo, unsubscribe }) {
  const headers = unsubscribe ? { 'List-Unsubscribe': `<${unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}), ...(headers ? { headers } : {}) }),
  });
  if (!res.ok) throw new Error((await res.text()).slice(0, 300));
}

async function deliver(msg) {
  const st = db.q.studioById(msg.studioId);
  const client = db.q.client(msg.clientId);
  if (!envioReal() || (st && st.sandbox) || esDePrueba(msg.to)) {
    msg.status = 'simulado';
    return msg;
  }
  try {
    await enviarResend({
      from: remitente(st), to: msg.to, subject: msg.subject, html: msg.html,
      replyTo: correoValido(st.email) ? st.email : undefined, unsubscribe: client ? unsubUrl(client) : '',
    });
    msg.status = 'enviado';
  } catch (err) {
    msg.status = 'error';
    msg.error = String(err.message || err);
  }
  return msg;
}

function permiso(client) {
  if (!client.marketing) return `${client.firstName} no ha aceptado recibir comunicaciones comerciales, así que no se le puede escribir (RGPD).`;
  if (!client.email) return `${client.firstName} no tiene correo electrónico.`;
  return null;
}

async function guardarYEnviar(msg) {
  await deliver(msg);
  db.get().outbox.push(msg);
  db.save();
  return msg;
}

// Felicitación (automática o forzada desde el panel). Devuelve { msg } o { error }.
async function sendBirthday(studio, client, { manual = false, now = new Date() } = {}) {
  const error = permiso(client);
  if (error) return { error };
  const mail = birthdayEmail(studio, client, now);
  const msg = await guardarYEnviar({
    id: id('em_'), studioId: studio.id, clientId: client.id, kind: 'cumpleaños', manual,
    to: client.email, subject: mail.subject, html: mail.html, code: mail.code, validUntil: mail.validUntil,
    createdAt: now.toISOString(), year: now.getFullYear(),
  });
  return { msg };
}

// Mensaje libre a un cliente concreto.
async function sendCustom(studio, client, contenido, { campaignId = null, now = new Date() } = {}) {
  const error = permiso(client);
  if (error) return { error };
  const mail = customEmail(studio, client, contenido, now);
  const msg = await guardarYEnviar({
    id: id('em_'), studioId: studio.id, clientId: client.id, kind: campaignId ? 'campaña' : 'mensaje', manual: true, campaignId,
    to: client.email, subject: mail.subject, html: mail.html, code: mail.code, validUntil: mail.validUntil,
    createdAt: now.toISOString(), year: now.getFullYear(),
  });
  return { msg };
}

// ---------------------------------------------------------------- campañas

const destinatarios = (studio) => db.q.clientsOf(studio.id).filter((c) => c.marketing && c.email);

function validarContenido(b) {
  const subject = String(b.subject || '').trim().slice(0, 150);
  const body = String(b.body || '').trim().slice(0, 4000);
  const discount = Math.min(100, Math.max(0, parseInt(b.discount, 10) || 0));
  const validDays = Math.min(365, Math.max(1, parseInt(b.validDays, 10) || 30));
  const errores = [];
  if (!subject) errores.push('Escribe el asunto.');
  if (!body) errores.push('Escribe el mensaje.');
  return { contenido: { subject, body, discount, validDays }, errores };
}

const enCurso = new Set();

/** Crea la campaña y la envía en segundo plano, uno a uno y con pausa. */
function createCampaign(studio, contenido) {
  const lista = destinatarios(studio);
  const camp = {
    id: id('cp_'), studioId: studio.id, ...contenido, createdAt: new Date().toISOString(),
    total: lista.length, sent: 0, simulated: 0, errors: 0, status: lista.length ? 'enviando' : 'sin destinatarios',
    recipients: lista.map((c) => c.id),
  };
  const st = db.get();
  st.campaigns = st.campaigns || [];
  st.campaigns.push(camp);
  db.save();
  if (lista.length) procesar(camp.id).catch((e) => console.error('Campaña', e));
  return camp;
}

async function procesar(campId) {
  if (enCurso.has(campId)) return;
  enCurso.add(campId);
  try {
    const camp = (db.get().campaigns || []).find((c) => c.id === campId);
    if (!camp) return;
    const studio = db.q.studioById(camp.studioId);
    const hechos = new Set(db.get().outbox.filter((m) => m.campaignId === camp.id).map((m) => m.clientId));
    for (const clientId of camp.recipients) {
      if (hechos.has(clientId)) continue;
      const client = db.q.client(clientId);
      // Si se dio de baja mientras tanto, ya no se le escribe
      if (!client || !client.marketing || !client.email) { camp.errors++; continue; }
      const r = await sendCustom(studio, client, camp, { campaignId: camp.id });
      if (r.msg && r.msg.status === 'enviado') camp.sent++;
      else if (r.msg && r.msg.status === 'simulado') camp.simulated++;
      else camp.errors++;
      db.save();
      if (envioReal() && r.msg && r.msg.status !== 'simulado') await new Promise((ok) => setTimeout(ok, PAUSA_MS));
    }
    camp.status = 'terminada';
    camp.finishedAt = new Date().toISOString();
    db.save();
  } finally {
    enCurso.delete(campId);
  }
}

/** Al arrancar: retoma las campañas que se quedaron a medias (p. ej., por un reinicio). */
function reanudarCampanas() {
  for (const c of db.get().campaigns || []) if (c.status === 'enviando') procesar(c.id).catch(console.error);
}

// ---------------------------------------------------------------- automático

// Revisión automática: felicita a quien cumpla hoy (una vez al año).
async function runBirthdayJob(now = new Date()) {
  const state = db.get();
  let sent = 0;
  for (const studio of state.studios) {
    if (!studio.birthday?.enabled) continue;
    for (const client of db.q.clientsOf(studio.id)) {
      if (!client.marketing || !client.email) continue;
      if (daysToBirthday(client.birthDate, now) !== 0) continue;
      const already = state.outbox.some((m) => m.clientId === client.id && m.kind === 'cumpleaños' && !m.manual && m.year === now.getFullYear());
      if (already) continue;
      const r = await sendBirthday(studio, client, { now });
      if (r.msg) sent++;
    }
  }
  return sent;
}

// ---------------------------------------------------------------- baja

function clientByUnsub(token) {
  return /^[0-9a-f]{32}$/.test(String(token || '')) ? db.get().clients.find((c) => c.unsubToken === token) : null;
}
function unsubscribe(client) {
  client.marketing = false;
  client.marketingRevokedAt = new Date().toISOString();
  db.save();
}

// ---------------------------------------------------------------- demo: «envíamelo a mi correo»

/** Envía una copia de un correo de la demo a la dirección del visitante (no se guarda). */
async function sendDemoCopy(mail, to) {
  if (!envioReal()) return { error: 'El envío real de correos todavía no está activado en esta demo.' };
  if (!correoValido(to) || esDePrueba(to)) return { error: 'Escribe un correo válido.' };
  try {
    const st = db.q.studioById(mail.studioId);
    await enviarResend({ from: remitente(st), to: String(to).trim(), subject: `[Demo] ${mail.subject}`, html: mail.html });
    return { ok: true };
  } catch (err) {
    return { error: 'No se ha podido enviar ahora. Inténtalo en un momento.' };
  }
}

module.exports = {
  birthdayEmail, customEmail, sendBirthday, sendCustom, runBirthdayJob, createCampaign, reanudarCampanas,
  destinatarios, validarContenido, clientByUnsub, unsubscribe, sendDemoCopy, setBase, envioReal, correoValido,
};
