'use strict';
/*
 * ANAX · Firma: portada (/), inicio de la demo (/demo) y espacio de demo (/demo/estudio).
 * Misma marca y misma forma de enseñar que la demo de Reservas de ANAX: el visitante pone
 * el nombre de su estudio y ve a la vez el móvil de su cliente y su panel, en directo.
 */
const { esc } = require('../util');
const { page } = require('./layout');
const brand = require('./brand');

const RESERVAS_URL = 'https://anly-landing-reservas.xclcwq.easypanel.host/';

const svg = (d, size = 22, extra = '') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const I = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  chat: svg('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>', 18),
  needle: svg('<path d="M4 20l7-7"/><path d="M9.5 11.5l6-6a2.1 2.1 0 0 1 3 3l-6 6z"/><path d="M14 7l3 3"/>', 22),
  ring: svg('<circle cx="12" cy="13" r="6.5"/><circle cx="12" cy="6" r="1.6"/>', 22),
  brow: svg('<path d="M3 13c3.5-4.5 9.5-6 18-3"/><path d="M5 17c2.5-1.6 5-2.2 8-2"/>', 22),
  mix: svg('<path d="M5 5h5v5H5zM14 14h5v5h-5z"/><path d="M14 5l5 5M19 5l-5 5"/>', 22),
  phone: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M11 18.5h2"/>', 18),
  panel: svg('<rect x="2.5" y="4" width="19" height="14" rx="2"/><path d="M8.5 4v14"/>', 18),
  split: svg('<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M12 4v16"/>', 18),
  reload: svg('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>', 16),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>', 18),
  scan: svg('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>', 20),
};

function contactHref(contact) {
  if (contact.whatsapp) return { href: contact.whatsapp, ext: true };
  if (contact.email) return { href: `mailto:${contact.email}?subject=${encodeURIComponent('Quiero ANAX Firma en mi estudio')}`, ext: false };
  return { href: '/#contacto', ext: false };
}

function nav(contact) {
  const c = contactHref(contact);
  return `
  <header class="ax-nav">
    <a class="ax-marca" href="/" aria-label="ANAX Firma, inicio">${brand.logo()}<span class="ax-producto">Firma</span></a>
    <nav aria-label="Secciones">
      <a href="/#como-funciona" class="ax-solo-ancho">Cómo funciona</a>
      <a href="/#incluye" class="ax-solo-ancho">Qué incluye</a>
      <a href="/#preguntas" class="ax-solo-ancho">Preguntas</a>
      <a class="ax-pill ax-pill-claro" href="${esc(c.href)}" ${c.ext ? 'target="_blank" rel="noopener"' : ''}>${I.chat}<span>Contactar</span></a>
    </nav>
  </header>`;
}

// Firma manuscrita de muestra (trazado propio, no es de nadie).
const FIRMA = 'M8 58 C 22 20, 34 14, 36 30 S 28 70, 44 56 S 66 18, 74 30 S 70 62, 86 50 C 96 42, 102 30, 110 36 S 112 58, 126 50 S 150 28, 160 40 S 170 56, 186 46 C 200 38, 214 40, 232 34';

// La hoja firmada del hero: lo que de verdad recibe el estudio.
const hojaHero = `
  <figure class="ax-hoja" aria-label="Ejemplo de consentimiento firmado, con datos ficticios">
    <div class="ax-hoja-cab"><b>Tinta Norte Studio</b><span>Consentimiento informado · Tatuaje</span></div>
    <dl class="ax-hoja-datos">
      <div><dt>Cliente</dt><dd>Laia Puig Ferrer</dd></div>
      <div><dt>Zona</dt><dd>Antebrazo izquierdo</dd></div>
      <div><dt>Salud</dt><dd>Sin incidencias</dd></div>
      <div><dt>Tinta</dt><dd>Eternal Ink · Triple Black · L24-1037</dd></div>
    </dl>
    <div class="ax-hoja-firma">
      <svg viewBox="0 0 240 80" aria-hidden="true"><path class="ax-trazo" d="${FIRMA}"/></svg>
      <span>Firmado con el dedo · 1 dic 2026, 11:42:07</span>
    </div>
    <figcaption class="ax-hoja-pie">
      <span class="ax-sello-ok">Íntegro</span>
      <code>SHA-256 9f2c 41d0 77ab … e41a</code>
    </figcaption>
  </figure>`;

function home(studios, contact) {
  const c = contactHref(contact);
  const body = `
  <div class="ax-oscuro">
    ${nav(contact)}
    <section class="ax-hero">
      <div class="ax-hero-texto">
        <h1>Consentimientos sin <span class="ax-tachado">papel<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path d="M6 40 C 70 30, 150 22, 294 14"/></svg></span>.</h1>
        <p class="ax-lead">Tu cliente escanea un QR en el mostrador, rellena sus datos y firma con el dedo. Tú recibes el PDF firmado al momento, con su ficha y las tintas que usaste.</p>
        <div class="ax-cta">
          <a class="ax-pill ax-pill-blanco ax-pill-grande" href="/demo">Pruébalo ahora · sin registro ${I.arrow}</a>
          <p>Haz de cliente y de estudio a la vez. Tarda 3 minutos.</p>
        </div>
      </div>
      ${hojaHero}
    </section>
    <section class="ax-problema" aria-labelledby="problema-t">
      <h2 id="problema-t">Un consentimiento que no encuentras no te protege.</h2>
      <ul>
        <li><b>Letra ilegible y casillas en blanco.</b> En papel nadie te avisa de que falta la firma del tutor.</li>
        <li><b>Archivadores que nadie abre.</b> Hasta el día de la inspección o de la reclamación.</li>
        <li><b>¿Qué lote de tinta usaste?</b> Si hay una alerta sanitaria, tienes que saberlo en minutos.</li>
      </ul>
    </section>
  </div>

  <main class="ax-claro">
    <section class="ax-seccion" id="como-funciona" aria-labelledby="como-t">
      <h2 id="como-t">Del mostrador a tu panel en dos minutos</h2>
      <p class="ax-intro">Tu cliente no instala nada y tú tampoco. Funciona en cualquier móvil o en una tablet del estudio.</p>
      <ol class="ax-linea">
        <li><time>00:00</time><b>Escanea el QR</b><p>Lo dejas en el mostrador. Se abre con la cámara del móvil.</p></li>
        <li><time>00:40</time><b>Rellena sus datos</b><p>Servicio, cuestionario de salud e información del procedimiento. Si es menor, pide al tutor.</p></li>
        <li><time>01:50</time><b>Firma con el dedo</b><p>El formulario no deja enviar nada incompleto.</p></li>
        <li><time>01:51</time><b>Lo tienes en tu panel</b><p>Con el PDF, su ficha de cliente y una huella que demuestra que nadie lo ha tocado.</p></li>
      </ol>
    </section>

    <section class="ax-seccion" id="incluye" aria-labelledby="incluye-t">
      <h2 id="incluye-t">Lo que tu estudio tiene que tener a mano</h2>
      <div class="ax-muestras">
        <article>
          <div class="ax-muestra"><span class="ax-tinta"><i style="--t:#16161a"></i>Eternal Ink · Triple Black</span><code>Lote L24-1037 · cad. 06/2027 · AEMPS 7811-TAT</code></div>
          <h3>Tintas y lotes en cada trabajo</h3>
          <p>Marca, color, lote, caducidad y registro AEMPS. Se añaden al PDF como anexo, sin tocar lo que firmó el cliente.</p>
        </article>
        <article>
          <div class="ax-muestra"><span class="ax-chip ax-chip-ambar">Menor · 16 años</span><span class="ax-chip">Tutor: Montse Vila · firmado</span></div>
          <h3>Menores, sin despistes</h3>
          <p>Calcula la edad sola. Pide los datos y la firma del tutor y, por debajo de 16, el certificado de madurez.</p>
        </article>
        <article>
          <div class="ax-muestra"><span class="ax-ficha"><b>Jordi Vidal Roca</b><small>4 trabajos · último hace 5 días · alergia al látex</small></span></div>
          <h3>La ficha de cada cliente</h3>
          <p>Historial de trabajos y consentimientos. Lo encuentras por nombre o DNI en segundos.</p>
        </article>
        <article>
          <div class="ax-muestra"><span class="ax-chip">Cartel A5 con tu QR</span><span class="ax-chip">Listo para imprimir</span></div>
          <h3>El QR de tu mostrador</h3>
          <p>Un cartel con tu nombre y tu QR. Lo imprimes, lo dejas en el mostrador y tus clientes firman solos.</p>
        </article>
        <article>
          <div class="ax-muestra"><span class="ax-colores"><i style="--t:#111"></i><i style="--t:#7a1f2b"></i><i style="--t:#1f4d3a"></i><i style="--t:#1e3a5f"></i><i style="--t:#8c5a4a"></i></span></div>
          <h3>Con la cara de tu estudio</h3>
          <p>Tu logo y tu color en el formulario, el PDF y los correos. Tus clientes ven tu estudio, no una app.</p>
        </article>
        <article>
          <div class="ax-muestra"><span class="ax-sello-ok">Íntegro</span><code>pdf v2 · 3b71 c09e … 55d2</code></div>
          <h3>Evidencias de cada firma</h3>
          <p>Fecha, hora, dispositivo y una huella SHA-256 de todo lo firmado. Si alguien modifica el PDF, se nota.</p>
        </article>
      </div>
    </section>

    <section class="ax-seccion ax-correo" aria-labelledby="correo-t">
      <div class="ax-correo-texto">
        <h2 id="correo-t">Y el día de su cumpleaños, le llega esto al correo</h2>
        <p class="ax-intro">Sin que tú escribas nada. Cada cliente que aceptó recibir promociones recibe un regalo de tu estudio con un código único. Es la excusa perfecta para que vuelva.</p>
        <ul class="ax-correo-puntos">
          <li><b>Sale solo</b><span>El mismo día de su cumpleaños, una vez al año.</span></li>
          <li><b>Con un código único</b><span>Descuento y caducidad los decides tú. Lo ves en su ficha.</span></li>
          <li><b>Con tu logo y tu color</b><span>Le escribe tu estudio, no una aplicación.</span></li>
          <li><b>Solo a quien lo aceptó</b><span>La casilla nunca viene marcada. Si no la marcó, no se le escribe.</span></li>
        </ul>
        <a class="ax-pill ax-pill-negro" href="/demo">Míralo en la demo ${I.arrow}</a>
      </div>
      <div class="ax-bandeja" aria-label="Ejemplo del correo de cumpleaños, con datos ficticios">
        <div class="ax-bandeja-fila ax-bandeja-nuevo">
          <span class="ax-bandeja-av" aria-hidden="true">T</span>
          <div><b>Tinta Norte Studio</b><span>¡Feliz cumpleaños, Laia! Tienes un 10 % de regalo 🎁</span></div>
          <time>9:00</time>
        </div>
        <div class="ax-bandeja-fila"><span class="ax-bandeja-av gris" aria-hidden="true"></span><div><i></i><i></i></div><time>ayer</time></div>
        <div class="ax-bandeja-fila"><span class="ax-bandeja-av gris" aria-hidden="true"></span><div><i></i><i></i></div><time>lun</time></div>
        <article class="ax-mail">
          <header><b>Tinta Norte Studio</b><small>para Laia</small></header>
          <h3>¡Feliz cumpleaños, Laia!</h3>
          <p>Hoy es tu día y en Tinta Norte Studio queremos celebrarlo contigo. Te regalamos un 10 % de descuento en tu próxima sesión.</p>
          <div class="ax-mail-codigo"><small>Tu código</small><b>CUMPLE-LAIA-7K2F</b><small>Válido hasta el 1 de diciembre de 2027</small></div>
        </article>
      </div>
    </section>

    <section class="ax-seccion ax-norma" aria-labelledby="norma-t">
      <h2 id="norma-t">Hecho para la normativa catalana</h2>
      <dl>
        <div><dt>Decret 90/2008</dt><dd>Documento informativo, consentimiento, menores con tutor y certificado de madurez para menores de 16 años.</dd></div>
        <div><dt>RGPD y datos de salud</dt><dd>Casillas separadas para datos, promociones y fotos. Las opcionales nunca vienen marcadas. Solo tu estudio ve los datos.</dd></div>
        <div><dt>Firma con evidencias</dt><dd>Firma electrónica simple con fecha, hora, dispositivo y huella del documento. Los textos los revisa un asesor antes de usarlos con clientes reales.</dd></div>
      </dl>
    </section>

    <section class="ax-seccion ax-demo-cta" aria-labelledby="demo-t">
      <div>
        <h2 id="demo-t">Ponte a los dos lados del mostrador</h2>
        <p>Escribe el nombre de tu estudio y te montamos una demo para ti. A la izquierda, el móvil de tu cliente. A la derecha, tu panel. Firmas, lo ves llegar al estudio y le envías su felicitación de cumpleaños.</p>
        <a class="ax-pill ax-pill-negro ax-pill-grande" href="/demo">Crear mi demo ${I.arrow}</a>
      </div>
      <div class="ax-dos-lados" aria-hidden="true">
        <div class="ax-lado-movil"><span></span><span></span><span class="ax-lado-firma"><svg viewBox="0 0 240 80"><path d="${FIRMA}"/></svg></span></div>
        <div class="ax-lado-flecha">${I.arrow}</div>
        <div class="ax-lado-panel"><span class="ax-lado-nuevo">Nuevo · Laia Puig · Tatuaje</span><span></span><span></span><span></span></div>
      </div>
    </section>

    <section class="ax-seccion" id="preguntas" aria-labelledby="faq-t">
      <h2 id="faq-t">Preguntas que nos hacen los estudios</h2>
      <div class="ax-faq">
        <details><summary>¿Mis clientes tienen que instalar una app?</summary><p>No. Escanean el QR con la cámara y se abre una página web. Funciona en cualquier móvil.</p></details>
        <details><summary>¿Y si un cliente no tiene móvil o no quiere usarlo?</summary><p>Dejas una tablet del estudio con el formulario abierto. Al terminar, queda listo para el siguiente.</p></details>
        <details><summary>¿Tiene validez la firma con el dedo?</summary><p>Es una firma electrónica simple con evidencias: fecha y hora, dispositivo, versión del texto y una huella que demuestra que el documento no se ha modificado.</p></details>
        <details><summary>¿Qué pasa con los datos de salud?</summary><p>Son datos especialmente protegidos: se piden solo los necesarios, no se comparten y solo tu estudio puede verlos, con su contraseña.</p></details>
        <details><summary>¿Puedo seguir con papel mientras me adapto?</summary><p>Claro. Puedes empezar con un artista o un servicio y pasar el resto cuando te sientas cómodo.</p></details>
      </div>
    </section>
  </main>

  <footer class="ax-oscuro ax-final" id="contacto">
    <h2>¿Lo vemos en tu estudio?</h2>
    <p>Te lo dejamos listo con tu logo, tus artistas y tus servicios.</p>
    <div class="ax-final-botones">
      <a class="ax-pill ax-pill-blanco ax-pill-grande" href="/demo">Pruébalo ahora ${I.arrow}</a>
      ${contact.whatsapp || contact.email ? `<a class="ax-pill ax-pill-claro ax-pill-grande" href="${esc(c.href)}" ${c.ext ? 'target="_blank" rel="noopener"' : ''}>${I.chat} Escríbenos</a>` : ''}
    </div>
    <div class="ax-pie">
      ${brand.logo({ clase: 'anax-logo ax-pie-logo' })}
      <span>Firma · consentimientos digitales para estudios de tatuaje, piercing y micropigmentación</span>
      <span>También hacemos <a href="${RESERVAS_URL}" target="_blank" rel="noopener">Reservas por WhatsApp</a> · <a href="/panel/login">Acceso de estudios</a></span>
    </div>
  </footer>`;

  return page({
    title: 'Consentimientos digitales para estudios de tatuaje y piercing | ANAX Firma',
    body,
    bodyClass: 'ax-body',
    theme: '#000000',
    head: '<link rel="stylesheet" href="/static/anax.css"><meta name="description" content="Tu cliente escanea un QR, rellena sus datos y firma con el dedo. Tu estudio recibe el PDF firmado al momento. Prueba la demo, sin registro.">',
  });
}

// ── /demo: «¿Cómo se llama tu estudio?» ─────────────────────────────────────
function demoStart(contact) {
  const tipos = [
    ['tatuaje', 'Tatuaje', I.needle, true],
    ['piercing', 'Piercing', I.ring],
    ['micropigmentacion', 'Micropigmentación', I.brow],
    ['varios', 'De todo un poco', I.mix],
  ];
  const body = `
  <div class="ax-oscuro ax-pantalla">
    <header class="ax-nav">
      <a class="ax-marca" href="/" aria-label="ANAX Firma, inicio">${brand.logo()}<span class="ax-producto">Firma</span></a>
      <span class="ax-etiqueta-demo">Demo interactiva</span>
    </header>
    <main class="ax-arranque">
      <p class="ax-mono">Demo interactiva · 3 minutos</p>
      <h1>¿Cómo se llama tu estudio?</h1>
      <p class="ax-lead">Montamos la demo con tu nombre, para que veas lo que vivirían tus clientes en el mostrador y lo que verías tú en el panel.</p>
      <form method="post" action="/demo" class="ax-form-demo" id="form-demo">
        <label class="ax-campo"><span>Nombre del estudio</span><input name="nombre" type="text" maxlength="40" autocomplete="organization" placeholder="Por ejemplo: Tinta Norte Studio"></label>
        <fieldset class="ax-opciones ax-opciones-4">
          <legend>¿Qué hacéis?</legend>
          ${tipos.map(([v, t, ico, on]) => `<label class="ax-opcion"><input type="radio" name="tipo" value="${v}" ${on ? 'checked' : ''}><span>${ico}<b>${t}</b></span></label>`).join('')}
        </fieldset>
        <fieldset class="ax-opciones ax-opciones-2">
          <legend>¿Cómo quieres empezar?</legend>
          <label class="ax-opcion ax-opcion-larga"><input type="radio" name="inicio" value="ejemplo" checked><span><b>Con clientes de ejemplo</b><small>Ves el panel lleno desde el primer minuto: fichas, tintas, cumpleaños.</small></span></label>
          <label class="ax-opcion ax-opcion-larga"><input type="radio" name="inicio" value="vacio"><span><b>Con el panel vacío</b><small>Como el primer día: el primer consentimiento lo firmas tú.</small></span></label>
        </fieldset>
        <button class="ax-pill ax-pill-blanco ax-pill-grande ax-ancho" type="submit">Crear mi demo ${I.arrow}</button>
        <button class="ax-enlace" type="submit" formnovalidate>Prefiero ver un estudio de prueba</button>
        <p class="ax-nota">El nombre solo se usa en tu demo. Todo es ficticio y se borra en 24 horas.</p>
      </form>
    </main>
  </div>
  <script>
    // El nombre vacío vale: se usa «Tinta Norte Studio». Evita el doble envío.
    document.getElementById('form-demo').addEventListener('submit', function (e) {
      var b = e.submitter; if (b) { b.disabled = true; b.textContent = 'Montando tu demo…'; }
      var h = document.createElement('input'); h.type = 'hidden'; h.name = 'nombre';
      if (b && b.classList.contains('ax-enlace')) { h.value = ''; this.querySelector('[name=nombre]').disabled = true; this.appendChild(h); }
    });
  </script>`;
  return page({ title: 'Demo · ANAX Firma', body, bodyClass: 'ax-body', theme: '#000000', head: '<link rel="stylesheet" href="/static/anax.css">' });
}

// ── /demo/estudio: el móvil del cliente y el panel, a la vez ───────────────
function demoWorkspace(studio, { vista, phoneUrl, qr, lan, ultimo }, contact) {
  const c = contactHref(contact);
  const formSrc = `/s/${encodeURIComponent(studio.slug)}?demo=1`;
  const hoy = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
  const caduca = new Date(studio.expiresAt).toLocaleString('es-ES', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
  const vistas = [
    ['doble', 'A la vez', 'Cliente y estudio', I.split],
    ['cliente', 'Solo cliente', 'Así firma tu cliente', I.phone],
    ['estudio', 'Solo estudio', 'Así lo recibes tú', I.panel],
  ];
  const body = `
  <div class="dm" data-vista="${esc(vista)}">
    <header class="dm-barra">
      <a class="dm-marca" href="/" aria-label="ANAX Firma, inicio">${brand.icono()}<span><b>Demo interactiva</b><small>${esc(studio.name)} · demo</small></span></a>
      <div class="dm-vistas" role="tablist" aria-label="Qué quieres ver">
        ${vistas.map(([v, t, s, ico]) => `<a role="tab" href="?vista=${v}" data-v="${v}" aria-selected="${v === vista}" class="dm-vista">${ico}<span><b>${t}</b><small>${s}</small></span></a>`).join('')}
      </div>
      <a class="ax-pill ax-pill-borde" href="${esc(c.href)}" ${c.ext ? 'target="_blank" rel="noopener"' : ''}>${I.chat}<span>Lo quiero</span></a>
    </header>
    <div class="dm-tira">
      <span>Hoy, ${esc(hoy)}</span>
      <span>Tu propia demo: nadie más ve tus cambios · datos ficticios · se borra el ${esc(caduca)} · <a href="/demo?nueva=1">empezar otra</a></span>
    </div>

    <main class="dm-cuerpo">
      <section class="dm-cliente" aria-label="Tu cliente, en el mostrador">
        <p class="dm-rotulo">${I.phone} Tu cliente, en el mostrador</p>
        <ol class="dm-pasos" id="dm-pasos">
          <li data-paso="1" class="on"><i></i>Escanea el QR</li>
          <li data-paso="2"><i></i>Rellena y firma</li>
          <li data-paso="3"><i></i>Llega a tu estudio</li>
          <li data-paso="4"><i></i>Su regalo por correo</li>
        </ol>
        <div class="dm-siguiente" id="dm-siguiente" hidden>
          <b>¡Firmado! ¿Qué quieres ver ahora?</b>
          <div>
            <button type="button" class="ax-pill ax-pill-negro" data-ir="estudio">${I.panel} Cómo le llega al estudio</button>
            <button type="button" class="ax-pill ax-pill-borde" data-ir="correo">${I.mail} Su correo de cumpleaños</button>
          </div>
        </div>
        <div class="dm-movil">
          <div class="dm-estado" aria-hidden="true"><span>11:42</span><i></i></div>
          <div class="dm-isla"></div>
          <iframe id="dm-form" title="Formulario del cliente de ${esc(studio.name)}" src="about:blank" data-src="${esc(formSrc)}"></iframe>
          <div class="dm-camara" id="dm-camara">
            <div class="dm-visor">
              <div class="dm-cartel">
                <b>${esc(studio.name)}</b>
                <span>Escanea y firma tu consentimiento</span>
                <div class="dm-cartel-qr">${qr}</div>
              </div>
              <i class="dm-esquina a"></i><i class="dm-esquina b"></i><i class="dm-esquina c"></i><i class="dm-esquina d"></i>
              <i class="dm-laser"></i>
            </div>
            <button type="button" class="dm-escanear" id="dm-escanear">${I.scan} Escanear el QR</button>
            <small>Así lo ve tu cliente al apuntar con la cámara</small>
          </div>
        </div>
        <div class="dm-herramientas">
          <button type="button" class="ax-enlace" id="dm-reiniciar">${I.reload} Empezar de nuevo</button>
          <details class="dm-qr-real">
            <summary>Probarlo en tu móvil</summary>
            <div><div class="dm-qr-img">${qr}</div><p>Escanéalo con tu cámara: es lo que verían tus clientes.${lan ? ' Tu móvil tiene que estar en la misma wifi.' : ''}</p></div>
          </details>
        </div>
      </section>

      <section class="dm-estudio" aria-label="Tu panel, en directo">
        <p class="dm-rotulo">${I.panel} Tu panel, en directo <span class="dm-vivo" id="dm-vivo">En directo</span></p>
        <div class="dm-guia" id="dm-guia" role="status">
          <b>Firma como si fueras tu cliente.</b> Pulsa «Escanear el QR» en el móvil, rellena (o usa los datos de ejemplo) y firma con el ratón. Lo verás llegar aquí.
        </div>
        <div class="dm-marco">
          <iframe id="dm-panel" title="Panel de ${esc(studio.name)}" src="/panel"></iframe>
          <div class="dm-aviso" id="dm-aviso" hidden></div>
        </div>
      </section>
    </main>
  </div>`;
  const cfg = JSON.stringify({ ultimo, formSrc, vista }).replace(/</g, '\\u003c');
  return page({
    title: `Demo · ${studio.name} · ANAX Firma`,
    body,
    bodyClass: 'ax-body dm-body',
    theme: '#ffffff',
    head: '<link rel="stylesheet" href="/static/anax.css">',
    scripts: `<script>window.DEMO = ${cfg};</script><script src="/static/demo.js"></script>`,
  });
}

// ── /demo/correo/:id: el correo de cumpleaños como lo vería tu cliente en su móvil ──
function demoCorreo(studio, mail, client) {
  const hora = new Date(mail.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
  const inicial = esc((studio.name || '?').trim().charAt(0).toUpperCase());
  const body = `
  <div class="correo">
    <header class="correo-barra"><span>‹ Recibidos</span><span class="correo-iconos" aria-hidden="true">☆ ⋯</span></header>
    <h1 class="correo-asunto">${esc(mail.subject)}</h1>
    <div class="correo-de">
      <span class="correo-avatar" style="--c:${esc(studio.color || '#111')}">${inicial}</span>
      <div><b>${esc(studio.name)}</b><small>para ${esc(client ? client.firstName : 'ti')} · ${esc(hora)}</small></div>
    </div>
    <iframe class="correo-cuerpo" sandbox="" srcdoc="${esc(mail.html)}" title="Correo de ${esc(studio.name)}"></iframe>
  </div>`;
  return page({ title: mail.subject, body, bodyClass: 'ax-body correo-body', theme: '#ffffff', head: '<link rel="stylesheet" href="/static/anax.css">' });
}

module.exports = { home, demoStart, demoWorkspace, demoCorreo };
