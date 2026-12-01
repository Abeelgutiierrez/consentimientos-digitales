'use strict';
/*
 * Identidad ANAX: ΛИΛ más la X, todo con el mismo trazo de puntas redondas.
 * La X es la marca de «firma aquí»: un trazo azul que cruza a uno blanco partido.
 * Mismo dibujo que en ANAX Reservas (src/components/brand.tsx): así el logotipo mide
 * exactamente lo mismo en las dos webs.
 */

const LETRAS = 'M178 594 238 430l62 164 M365 430v164l105-164v164 M535 594 597 430l63 164';
// X: trazo blanco partido (arriba-izquierda → abajo-derecha) y trazo azul entero por encima.
const X_BLANCA = 'M722 430l38 50 M808 543l37 51';
const X_AZUL = 'M845 430 722 594';

/** Logotipo completo ΛИΛX en el color del texto, con la X azul. */
function logo({ clase = 'anax-logo', titulo = 'ANAX' } = {}) {
  const accesible = titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true"';
  return `<svg class="${clase}" viewBox="150 400 726 222" ${accesible}>
    <path d="${LETRAS} ${X_BLANCA}" fill="none" stroke="currentColor" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${X_AZUL}" fill="none" stroke="var(--x, #2e7bff)" stroke-width="44" stroke-linecap="round"/>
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
