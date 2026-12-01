/*
 * Demo interactiva de ANAX Firma: el móvil del cliente y el panel del estudio, a la vez.
 * 1. El cliente «escanea» el QR del mostrador (la cámara simulada da paso al formulario).
 * 2. Rellena y firma en el iframe del móvil.
 * 3. El estudio lo recibe en directo (pregunta cada 3 s a /demo/ultimo) y abre el consentimiento.
 *    Si estás en «Solo cliente», te ofrecemos verlo del lado del estudio.
 * 4. Su felicitación de cumpleaños: el correo llega al móvil del cliente y a «Correos enviados».
 */
(function () {
  'use strict';
  var D = window.DEMO || {};
  var form = document.getElementById('dm-form');
  var panel = document.getElementById('dm-panel');
  var camara = document.getElementById('dm-camara');
  var escanear = document.getElementById('dm-escanear');
  var reiniciar = document.getElementById('dm-reiniciar');
  var guia = document.getElementById('dm-guia');
  var aviso = document.getElementById('dm-aviso');
  var siguiente = document.getElementById('dm-siguiente');
  var pasos = document.querySelectorAll('#dm-pasos li');
  var raiz = document.querySelector('.dm');
  var ultimoId = D.ultimo && D.ultimo.id;
  var firmado = null; // id del consentimiento que acaba de firmar el visitante
  var ultimoCorreo = null; // último correo de la demo (para «envíamelo a mi correo»)
  var GUIA_INICIO = '<b>Firma como si fueras tu cliente.</b> Pulsa «Escanear el QR» en el móvil, rellena (o usa los datos de ejemplo) y firma con el ratón. Lo verás llegar aquí.';
  var ICONO_CORREO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>';

  function vista() { return raiz.getAttribute('data-vista'); }
  function estrecha() { return window.matchMedia('(max-width: 980px)').matches; }
  function seVeEstudio() { return vista() === 'estudio' || (vista() === 'doble' && !estrecha()); }

  function paso(n) {
    Array.prototype.forEach.call(pasos, function (li) {
      var k = Number(li.getAttribute('data-paso'));
      li.className = k < n ? 'ok' : k === n ? 'on' : '';
    });
  }

  function textoGuia(html, listo) {
    guia.innerHTML = html;
    guia.classList.toggle('listo', !!listo);
  }

  function cambiarVista(v) {
    raiz.setAttribute('data-vista', v);
    Array.prototype.forEach.call(document.querySelectorAll('.dm-vista'), function (x) {
      x.setAttribute('aria-selected', String(x.getAttribute('data-v') === v));
    });
    try { history.replaceState(null, '', '?vista=' + v); } catch (err) { /* sin historial */ }
    if (v !== 'cliente') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── 1. Escanear el QR ─────────────────────────────────────
  function abrirFormulario() {
    if (form.getAttribute('src') === 'about:blank') form.src = form.getAttribute('data-src');
    camara.classList.add('fuera');
    paso(2);
    textoGuia('<b>Ahora eres tu cliente.</b> Rellena el formulario del móvil (o pulsa «Rellenar con datos de ejemplo») y firma con el ratón. En cuanto firmes, lo verás llegar a este panel.');
  }
  escanear.addEventListener('click', abrirFormulario);

  // ── 2. ¿Ha firmado? (el iframe del móvil llega a /gracias/…) ──
  form.addEventListener('load', function () {
    var ruta = '';
    try { ruta = form.contentWindow.location.pathname; } catch (e) { return; }
    var m = /\/gracias\/(\w+)$/.exec(ruta);
    if (m) llegada(m[1], true);
  });

  // ── 3. Llega al estudio ───────────────────────────────────
  function nombreCorto(n) { return String(n || '').split(' ').slice(0, 2).join(' '); }
  function abrirEnPanel(id) { panel.src = '/panel/consentimientos/' + encodeURIComponent(id) + '?nuevo=1'; }

  function llegada(id, desdeAqui) {
    if (firmado === id) return;
    firmado = id;
    ultimoId = id;
    paso(4);
    abrirEnPanel(id);
    if (!desdeAqui) camara.classList.add('fuera');
    fetch('/demo/ultimo', { credentials: 'same-origin' }).then(function (r) { return r.json(); })
      .then(mostrarAviso).catch(function () { mostrarAviso({ id: id }); });
    textoGuia('<b>¡Ha llegado al momento!</b> Este es el consentimiento que acabas de firmar, con su PDF y su huella. Prueba <b>Ver PDF</b>, <b>Verificar integridad</b> o anota las <b>tintas</b>. Y mira lo que le llega a tu cliente:'
      + '<span class="dm-acciones"><button type="button" data-ir="correo">' + ICONO_CORREO + ' Enviar su felicitación de cumpleaños</button></span>', true);
    siguiente.hidden = false;
    // En «Solo cliente» (o en el móvil) no se ve el panel: te lo enseñamos tras un momento.
    if (!seVeEstudio()) {
      clearTimeout(llegada.t);
      llegada.t = setTimeout(function () { if (!seVeEstudio() && firmado === id) verEstudio(); }, 2600);
    }
  }

  function mostrarAviso(u) {
    if (!seVeEstudio()) return;
    aviso.innerHTML = '<div><b>Nuevo consentimiento firmado</b><small>' + (u.nombre ? nombreCorto(u.nombre) + ' · ' + (u.servicio || '') + ' · ' : '') + 'hace un momento</small></div><button type="button">Abrir</button>';
    aviso.hidden = false;
    aviso.querySelector('button').addEventListener('click', function () { abrirEnPanel(u.id || ultimoId); aviso.hidden = true; });
    clearTimeout(mostrarAviso.t);
    mostrarAviso.t = setTimeout(function () { aviso.hidden = true; }, 9000);
  }

  function verEstudio() {
    clearTimeout(llegada.t);
    if (!seVeEstudio()) cambiarVista('estudio');
    if (firmado && !/\/consentimientos\//.test(panelRuta())) abrirEnPanel(firmado);
    if (firmado) mostrarAviso({ id: firmado, nombre: '', servicio: '' });
  }
  function panelRuta() { try { return panel.contentWindow.location.pathname; } catch (e) { return ''; } }

  // ── 4. Su correo de cumpleaños ────────────────────────────
  function enviarCorreo(boton) {
    clearTimeout(llegada.t);
    var botones = document.querySelectorAll('[data-ir="correo"]');
    Array.prototype.forEach.call(botones, function (b) { b.disabled = true; });
    var cuerpo = new URLSearchParams({ consent: firmado || ultimoId || '' });
    fetch('/demo/cumple', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: cuerpo.toString() })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        Array.prototype.forEach.call(botones, function (b) { b.disabled = false; });
        if (!res.ok) { textoGuia('<b>No se le puede escribir.</b> ' + escapar(res.error), false); if (!seVeEstudio()) cambiarVista('estudio'); return; }
        paso(5);
        camara.classList.add('fuera');
        form.src = '/demo/correo/' + encodeURIComponent(res.id);
        panel.src = '/panel/correos/' + encodeURIComponent(res.id);
        textoGuia('<b>Felicitación enviada a ' + escapar(res.nombre) + '.</b> En el móvil ves cómo le llega a su correo, con su código <b>' + escapar(res.codigo) + '</b>; aquí la tienes en «Correos». '
          + 'Sale sola el día de su cumpleaños y solo a quien aceptó recibir promociones.'
          + (res.nota ? '<span class="dm-nota">' + escapar(res.nota) + '</span>' : ''), true);
        siguiente.querySelector('b').textContent = '¡Le ha llegado su regalo! ¿Qué quieres ver?';
        ultimoCorreo = res.id;
        ponerFormularioMiCorreo();
        // El correo se ve en el móvil: en pantallas estrechas, primero el móvil; en anchas, los dos lados.
        if (estrecha() && vista() !== 'cliente') cambiarVista('cliente');
        else if (!estrecha() && vista() === 'estudio') cambiarVista('doble');
      })
      .catch(function () {
        Array.prototype.forEach.call(botones, function (b) { b.disabled = false; });
        textoGuia('<b>No se ha podido enviar.</b> Vuelve a intentarlo en un momento.', false);
      });
  }
  // «Envíamelo a mi correo»: el visitante recibe una copia real en su bandeja (si el envío real está activo).
  var FORM_MI_CORREO = '<form class="dm-mi-correo" novalidate><label><span>¿Lo quieres ver en tu propio correo?</span>'
    + '<input type="email" name="para" placeholder="tu@correo.com" autocomplete="email" required></label>'
    + '<button type="submit">' + ICONO_CORREO + ' Envíamelo</button><small role="status"></small></form>';
  function ponerFormularioMiCorreo() {
    Array.prototype.forEach.call([guia, siguiente], function (zona) {
      if (zona && !zona.querySelector('.dm-mi-correo')) zona.insertAdjacentHTML('beforeend', FORM_MI_CORREO);
    });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('.dm-mi-correo');
    if (!f) return;
    e.preventDefault();
    var aviso = f.querySelector('small');
    var para = f.querySelector('input').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(para)) { aviso.textContent = 'Escribe un correo válido.'; return; }
    var b = f.querySelector('button');
    b.disabled = true;
    aviso.textContent = 'Enviando…';
    fetch('/demo/a-mi-correo', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ correo: ultimoCorreo || '', para: para }).toString() })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        b.disabled = false;
        aviso.textContent = res.ok ? '¡Enviado! Míralo en tu bandeja de entrada (y en promociones o spam, por si acaso).' : res.error;
      })
      .catch(function () { b.disabled = false; aviso.textContent = 'No se ha podido enviar. Inténtalo en un momento.'; });
  });

  function escapar(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Botones «Cómo le llega al estudio» / «Su correo de cumpleaños» (en la tarjeta y en la guía)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ir]');
    if (!b) return;
    if (b.getAttribute('data-ir') === 'estudio') verEstudio();
    if (b.getAttribute('data-ir') === 'correo') enviarCorreo(b);
  });

  // ── En directo: también si firmas desde tu propio móvil ───
  function sondear() {
    fetch('/demo/ultimo', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (u) {
      if (u && u.id && u.id !== ultimoId) llegada(u.id, false);
    }).catch(function () {}).then(function () { setTimeout(sondear, document.hidden ? 8000 : 3000); });
  }
  setTimeout(sondear, 3000);

  // ── Empezar de nuevo ──────────────────────────────────────
  reiniciar.addEventListener('click', function () {
    clearTimeout(llegada.t);
    form.src = 'about:blank';
    panel.src = '/panel';
    camara.classList.remove('fuera');
    siguiente.hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('.dm-mi-correo'), function (f) { f.remove(); });
    firmado = null;
    ultimoCorreo = null;
    paso(1);
    textoGuia(GUIA_INICIO);
  });

  // ── Cambiar de vista sin recargar ─────────────────────────
  Array.prototype.forEach.call(document.querySelectorAll('.dm-vista'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      clearTimeout(llegada.t);
      cambiarVista(a.getAttribute('data-v'));
    });
  });

  // En pantallas estrechas «A la vez» no cabe: se empieza por el cliente.
  if (estrecha() && vista() === 'doble') cambiarVista('cliente');
})();
