'use strict';
/*
 * Demos privadas: cada visitante que entra en /demo tiene su propio estudio de prueba,
 * con el nombre que escribe y datos ficticios. Nadie más lo ve y se borra a las 24 h.
 * Es la misma idea que la demo de reservas de ANAX: «tu propia demo».
 */
const fs = require('fs');
const path = require('path');
const db = require('./db');
const util = require('./util');
const seed = require('../scripts/seed');

const HORAS = 24;
const MAX_SANDBOX = 150; // por encima, se borran las más antiguas

const TIPOS = {
  tatuaje: { servicios: ['tatuaje', 'piercing'], artistas: ['Marc Soler', 'Laia Ferrer', 'Àlex Mora'], color: '#111111' },
  piercing: { servicios: ['piercing'], artistas: ['Àlex Mora', 'Júlia Serra'], color: '#1e3a5f' },
  micropigmentacion: { servicios: ['micropigmentacion'], artistas: ['Elena Rius'], color: '#8c5a4a' },
  varios: { servicios: ['tatuaje', 'piercing', 'micropigmentacion'], artistas: ['Marc Soler', 'Laia Ferrer', 'Elena Rius'], color: '#1f4d3a' },
};

const limpiarNombre = (s) => String(s || '').replace(/[<>"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);

function slugNuevo() {
  let s;
  do { s = 'demo-' + util.id().slice(0, 6).toLowerCase(); } while (db.q.studioBySlug(s));
  return s;
}

/** Borra un estudio de prueba con todo lo suyo (clientes, consentimientos, correos y PDF). */
function borrar(studioId) {
  const st = db.get();
  for (const c of st.consents.filter((x) => x.studioId === studioId)) {
    for (const f of fs.readdirSync(db.PDF_DIR).filter((n) => n.startsWith(c.id))) {
      try { fs.unlinkSync(path.join(db.PDF_DIR, f)); } catch (_) { /* ya no estaba */ }
    }
  }
  st.consents = st.consents.filter((x) => x.studioId !== studioId);
  st.clients = st.clients.filter((x) => x.studioId !== studioId);
  st.outbox = st.outbox.filter((x) => x.studioId !== studioId);
  st.campaigns = (st.campaigns || []).filter((x) => x.studioId !== studioId);
  st.studios = st.studios.filter((x) => x.id !== studioId);
}

/** Quita las demos caducadas y, si hay demasiadas, las más antiguas. */
function limpiar() {
  const st = db.get();
  const ahora = Date.now();
  const sandboxes = st.studios.filter((s) => s.sandbox);
  let cambios = false;
  for (const s of sandboxes) {
    if (new Date(s.expiresAt).getTime() < ahora) { borrar(s.id); cambios = true; }
  }
  const vivas = st.studios.filter((s) => s.sandbox).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  while (vivas.length > MAX_SANDBOX) { borrar(vivas.shift().id); cambios = true; }
  if (cambios) db.save();
}

/**
 * Crea la demo de un visitante.
 * @param {{nombre:string, tipo:string, ejemplo:boolean}} opciones
 */
async function crear({ nombre, tipo, ejemplo }) {
  limpiar();
  const t = TIPOS[tipo] || TIPOS.tatuaje;
  const name = limpiarNombre(nombre) || 'Tinta Norte Studio';
  const studio = seed.studio({
    slug: slugNuevo(), name, color: t.color, services: t.servicios, artists: t.artistas,
    city: '08700 Igualada', address: 'Carrer de Prova, 1', cif: 'B00000000', phone: '600 000 000', email: 'hola@estudio.example',
  });
  studio.sandbox = true;
  studio.expiresAt = new Date(Date.now() + HORAS * 3600000).toISOString();
  db.get().studios.push(studio);
  db.save();
  if (ejemplo) {
    const gente = [...seed.PEOPLE_A, ...seed.PEOPLE_B].filter((p) => t.servicios.includes(p[6]))
      // Los artistas de los datos de ejemplo pasan a ser los de este estudio
      .map((p) => { const q = p.slice(); q[9] = t.artistas[(p[0].length) % t.artistas.length]; return q; });
    const tintas = tipo === 'micropigmentacion' ? seed.PMU_INK : seed.INK_BRANDS;
    await seed.addPeople(studio, gente.slice(0, 10), tintas, '192.168.1');
    db.save();
  }
  return studio;
}

module.exports = { crear, limpiar, borrar, TIPOS, HORAS };
