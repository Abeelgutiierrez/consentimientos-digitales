'use strict';
/*
 * Identidad ANAX: el monograma ΛИΛ más la X, todo con el mismo trazo (52, puntas redondas).
 * La X es la marca de «firma aquí»: un trazo azul que cruza a uno blanco partido.
 * Geometría en la misma caja que el monograma original (alto 153, de y=174 a y=327).
 */

const LETRAS = 'M74 327 L148 174 L222 327 M284 327 L284 174 L432 327 L432 174 M494 327 L568 174 L642 327';
// X: trazo blanco partido (arriba-izquierda → abajo-derecha) y trazo azul entero por encima.
const X_BLANCA = 'M706 174 L756 236 M800 291 L852 327';
const X_AZUL = 'M706 327 L852 174';

/** Logotipo completo ΛИΛX. `tono` = color de las letras (currentColor por defecto). */
function logo({ clase = 'anax-logo', titulo = 'ANAX' } = {}) {
  return `<svg class="${clase}" viewBox="48 148 830 205" role="img" aria-label="${titulo}">
    <path d="${LETRAS} ${X_BLANCA}" fill="none" stroke="currentColor" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${X_AZUL}" fill="none" stroke="var(--x, #2e7bff)" stroke-width="52" stroke-linecap="round"/>
  </svg>`;
}

/** Icono de app (cuadrado negro con el logotipo), como el que se ve en la tienda. */
function icono({ clase = 'anax-icono' } = {}) {
  return `<span class="${clase}" aria-hidden="true">${logo({ clase: 'anax-icono-logo', titulo: '' })}</span>`;
}

/** Favicon en data URI: la X sola sobre negro, legible a 16 px. */
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='15' fill='#0b0b0d'/>"
  + "<path d='M19 19 L28.5 30.5 M35.5 39 L45 45' stroke='#fff' stroke-width='9' stroke-linecap='round'/>"
  + "<path d='M19 45 L45 19' stroke='#2e7bff' stroke-width='9' stroke-linecap='round'/></svg>",
);

/** Sello discreto para lo que ve el cliente final del estudio. */
function sello() {
  return `<a class="anax-sello" href="/" target="_top" rel="noopener">${logo({ clase: 'anax-sello-logo', titulo: 'ANAX' })}<span>Firma</span></a>`;
}

module.exports = { logo, icono, sello, FAVICON };
