/* HERRAJES EL SIRIO — planes en la página principal  [HERRAJES_WEB_V1]
   Dibuja las tarjetas de planes en #herrajes-planes a partir de datos-herrajes.json.
   Los importes mensuales equivalentes y el % de descuento anual se CALCULAN desde mensual y anual (no se escriben a mano).
   Estilo: reutiliza las clases de funciones-precios.css (.plan-card, .plan-nombre, …) y las de landing.css. */
(function () {
  var WA = (document.body.getAttribute('data-wa') || ''), APP = 'https://herrajes.anuarsistemas.com';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ars(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }
  function lista(cls, arr) { return '<ul class="' + cls + '">' + arr.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }

  function dibujar(d) {
    var cont = document.getElementById('herrajes-planes'); if (!cont) return;
    cont.innerHTML = (d.planes || []).map(function (p, i) {
      var mensualAnual = p.precioAnual / 12, desc = Math.round((1 - p.precioAnual / (p.precioMensual * 12)) * 100);
      var msg = encodeURIComponent('Hola, quiero consultar por el sistema para casa de herrajes, ' + p.nombre + '.');
      return '<div class="plan-card hz-plan' + (i === d.planes.length - 1 ? ' destacado' : '') + '">'
        + '<div class="plan-nombre">' + esc(p.nombre) + '</div>'
        + '<div class="plan-precio">' + ars(p.precioMensual) + '<span class="plan-mes">/mes ' + esc(d.ivaTexto || '') + '</span></div>'
        + '<div class="plan-detalle">' + esc(p.comprobantes) + '</div>'
        + '<div class="plan-anual">' + esc(p.usuarios) + '</div>'
        + '<div class="hz-anual">Pago anual: <b>' + ars(p.precioAnual) + '</b> ' + esc(d.ivaTexto || '') + '<br><span>equivale a ' + ars(mensualAnual) + ' por mes · ' + desc + '% menos</span></div>'
        + lista('plan-incluye', p.incluye || [])
        + ((p.noIncluye && p.noIncluye.length) ? '<div class="plan-ademas-t">No incluye:</div>' + lista('plan-incluye hz-no', p.noIncluye) : '')
        + '<div class="plan-cta"><a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + msg + '">Consultar este plan</a></div>'
        + '</div>';
    }).join('');
    var pr = d.prueba, el = document.getElementById('herrajes-prueba');
    if (pr && el) el.innerHTML = '<b>Prueba gratuita de ' + esc(pr.dias) + ' días:</b> hasta ' + esc(pr.comprobantesMes) + ' comprobantes por mes y ' + esc(pr.usuarios) + ' usuarios, ' + esc(pr.nota) + '. <a href="' + APP + '" target="_blank" rel="noopener">Empezar la prueba</a>';
  }
  function error() { var c = document.getElementById('herrajes-planes'); if (c) c.innerHTML = '<p class="nota-precios">No pudimos cargar los planes ahora. Consulte por WhatsApp.</p>'; }
  document.addEventListener('DOMContentLoaded', function () {
    fetch('datos-herrajes.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(dibujar).catch(error);
  });
})();
