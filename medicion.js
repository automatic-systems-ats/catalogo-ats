/* Medición ATS: aviso de cookies + Google Analytics 4 + Pixel de Meta.
   MISMO archivo en las dos webs (catalogo-ats-web y ats-automatizacion-web): si cambias uno, copia el otro.
   Reglas:
   - Sin «Aceptar» no se carga nada de Google ni de Meta.
   - Nunca enviar enlaces de WhatsApp, nombres, teléfonos, distrito ni el token del panel.
   - No incluir este archivo en /panel/.
   - Fuera del dominio real (localhost) no envía nada: solo anota en ATSMedicion.registro. */
(() => {
  const GA = 'G-F84BYS5913', PIXEL = '1538497184763202';
  const POLITICA = 'https://automaticsystemsats.com/privacidad/';
  const DOMINIO = 'automaticsystemsats.com';
  const CLAVE = 'ats_cookies', DIAS = 180;
  const real = location.hostname === DOMINIO || location.hostname.endsWith('.' + DOMINIO);
  const registro = [];
  let activo = false;

  // Nombre propio → [evento de Google, evento de Meta, ¿es estándar en Meta?]
  const EVENTOS = {
    elegir_uso:        ['elegir_uso', 'ElegirUso', false],
    ver_camara:        ['view_item', 'ViewContent', true],
    agregar:           ['add_to_cart', 'AddToCart', true],
    ver_cotizacion:    ['view_cart', 'VerCotizacion', false],
    elegir_entrega:    ['elegir_entrega', 'ElegirEntrega', false],
    pedir_cotizacion:  ['generate_lead', 'Lead', true],
    pedir_plan:        ['generate_lead', 'Lead', true],
    whatsapp:          ['contact_whatsapp', 'Contact', true],
    ver_planes:        ['ver_planes', 'VerPlanes', false],
    ver_demo:          ['ver_demo', 'VerDemo', false],
    demo_mitad:        ['demo_mitad', 'DemoMitad', false],
    registro_completo: ['sign_up', 'CompleteRegistration', true]
  };

  /* --- Decisión del visitante: una sola para las dos webs --- */
  const leer = () => (document.cookie.match(new RegExp('(?:^|; )' + CLAVE + '=(si|no)')) || [])[1] || '';
  const guardar = v => {
    document.cookie = `${CLAVE}=${v}; path=/; max-age=${DIAS * 86400}; SameSite=Lax` + (real ? `; domain=.${DOMINIO}; Secure` : '');
  };
  function borrarCookies() {
    for (const c of document.cookie.split('; ')) {
      const n = c.split('=')[0];
      if (!/^(_ga|_fbp|_fbc)/.test(n)) continue;
      for (const d of ['', `; domain=${location.hostname}`, `; domain=.${DOMINIO}`]) document.cookie = `${n}=; path=/; max-age=0${d}`;
    }
  }

  /* --- Dirección limpia: solo la ruta y de qué campaña vino --- */
  function direccion() {
    const q = new URLSearchParams();
    for (const [k, v] of new URLSearchParams(location.search)) if (/^(utm_\w+|gclid|fbclid)$/.test(k)) q.set(k, v);
    const h = location.hash.slice(1);
    const seccion = /^(hogar|negocio)(-[a-z]+)?$/.test(h) ? h.replace('-', '/') : '';
    return location.origin + location.pathname + seccion + (q.size ? '?' + q : '');
  }

  function cargar(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  function encender() {
    if (activo) return;
    activo = true;
    if (real) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', GA, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      cargar('https://www.googletagmanager.com/gtag/js?id=' + GA);
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      f.disablePushState = true;                    // las vistas las avisamos nosotros
      fbq('set', 'autoConfig', false, PIXEL);       // sin recolección automática de botones ni de la página
      fbq('init', PIXEL);
      cargar('https://connect.facebook.net/en_US/fbevents.js');
    }
    vista();
  }
  function vista() {
    if (!activo) return;
    const page_location = direccion();
    registro.push(['vista', page_location]);
    if (!real) return;
    gtag('set', { page_location });
    gtag('event', 'page_view', { page_location, page_title: document.title });
    fbq('track', 'PageView');
  }
  /* datos: { id, nombre, valor, cantidad, lugar, plan, modo, uso }. Nada personal. */
  function medir(nombre, datos = {}) {
    const ev = EVENTOS[nombre];
    if (!ev || !activo) return false;
    registro.push([nombre, datos]);
    if (!real) return true;
    const { id, nombre: item, valor, ...extra } = datos;
    const g = { ...extra }, m = { ...extra };
    if (valor != null) { g.value = m.value = valor; g.currency = m.currency = 'PEN'; }
    if (id) { g.items = [{ item_id: id, item_name: item, price: valor }]; m.content_ids = [id]; m.content_name = item; m.content_type = 'product'; }
    gtag('event', ev[0], { ...g, transport_type: 'beacon' });
    fbq(ev[2] ? 'track' : 'trackCustom', ev[1], m);
    return true;
  }

  /* --- Aviso --- */
  const CSS = `
.ats-ck{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;width:min(430px,calc(100vw - 32px));box-sizing:border-box;padding:14px 16px 16px;border-radius:18px;background:#18181c;color:#f2f2f2;border:1px solid #3a3a42;box-shadow:0 18px 44px -12px rgb(0 0 0/.6);font-size:15px;line-height:1.45;animation:ats-ck-entra .45s cubic-bezier(.16,1,.3,1) both}
:root[data-theme="light"] .ats-ck{background:#fff;color:#1c1c1f;border-color:#d4d4d8;box-shadow:0 18px 44px -14px rgb(0 0 0/.3)}
.ats-ck-t{display:flex;gap:12px;align-items:flex-start;margin:0 0 12px}
.ats-ck-t img{width:36px;height:36px;border-radius:9px;background:#fff;object-fit:contain;flex:none}
.ats-ck p{margin:0;color:inherit}
.ats-ck a{color:inherit;text-underline-offset:3px}
.ats-ck-b{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ats-ck-b button{min-height:44px;border-radius:12px;font:inherit;font-weight:600;cursor:pointer;border:1px solid #ce010e;background:#ce010e;color:#fff}
.ats-ck-b button.no{background:transparent;color:inherit;border-color:currentColor}
.ats-ck button:focus-visible,.ats-ck a:focus-visible,[data-cookies]:focus-visible{outline:3px solid #ff5a64;outline-offset:2px}
[data-cookies]{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
@keyframes ats-ck-entra{from{opacity:0;transform:translateY(16px)}}
@media (max-width:700px){.ats-ck{left:12px;width:calc(100vw - 24px);bottom:calc(12px + env(safe-area-inset-bottom,0px));font-size:14px;padding:12px 14px 14px}}
/* No tapar la barra de cotización (cámaras) ni la de WhatsApp en celular (agente) */
body:has(#quote:not([hidden])) .ats-ck{bottom:calc(100px + env(safe-area-inset-bottom,0px))}
@media (max-width:860px){body:has(.sticky:not(.off)) .ats-ck{bottom:calc(100px + env(safe-area-inset-bottom,0px))}}
@media (prefers-reduced-motion:reduce){.ats-ck{animation:none}}`;
  const raiz = new URL('.', document.currentScript.src).href;
  let caja = null;
  function cerrar() { if (caja) { caja.remove(); caja = null; } }
  function decidir(v) {
    const antes = leer();
    guardar(v); cerrar();
    if (v === 'si') return encender();
    window['ga-disable-' + GA] = true;
    borrarCookies();
    if (antes === 'si' || activo) location.reload();   // apaga lo que ya estaba cargado
  }
  function mostrar(enfocar) {
    if (caja) return;
    caja = document.createElement('section');
    caja.className = 'ats-ck';
    caja.setAttribute('aria-label', 'Aviso de cookies');
    caja.innerHTML = `<div class="ats-ck-t"><img src="${raiz}img/logo.png" alt=""><p>Usamos cookies de Google y Meta para mejorar esta página y nuestros anuncios. <a href="${POLITICA}" target="_blank" rel="noopener">Más información</a></p></div><div class="ats-ck-b"><button type="button" class="no">No, gracias</button><button type="button" class="si">Aceptar</button></div>`;
    caja.querySelector('.si').onclick = () => decidir('si');
    caja.querySelector('.no').onclick = () => decidir('no');
    document.body.appendChild(caja);
    if (enfocar) caja.querySelector('.no').focus();
  }

  function iniciar() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    document.addEventListener('click', e => {
      if (e.target.closest('[data-cookies]')) { mostrar(true); return; }
      // Cualquier botón de WhatsApp sin medición propia. Solo se avisa DÓNDE estaba, nunca el enlace.
      const a = e.target.closest('a[href*="wa.me/"]');
      if (a && !a.matches('[data-sin-medir]')) {
        if (a.dataset.plan) medir('pedir_plan', { plan: a.dataset.plan });
        else medir('whatsapp', { lugar: a.dataset.lugar || 'otro' });
      }
    }, true);
    addEventListener('hashchange', () => { if (/^#(hogar|negocio|$)/.test(location.hash || '#')) vista(); });
    const v = leer();
    if (v === 'si') encender(); else if (!v) mostrar(false);
  }
  window.ATSMedicion = { medir, registro, preferencias: () => mostrar(true) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
