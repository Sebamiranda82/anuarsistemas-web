/* FUNCIONES Y PRECIOS — Anuar Sistemas (landing page)
   ÚNICA fuente de planes: el servidor de CFB (planes-catalogo.json).
   Esta página NO guarda precios ni límites. */
function escHtml(s){
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
async function cargarJson(url){
  const r = await fetch(url, { cache: 'no-cache' });
  if(!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
const URL_PLANES = 'https://ferreteria.anuarsistemas.com/planes-publicos';

async function renderFuncionesPrecios(){
  let datos, tabla;
  try{
    [datos, tabla] = await Promise.all([cargarJson('datos-funciones-precios.json'), cargarJson(URL_PLANES)]);
  }catch(e){
    console.warn('No se pudo cargar datos de planes', e);
    const cp = document.getElementById('lista-planes');
    if(cp) cp.innerHTML = '<p class="nota-precios">No pudimos cargar los planes ahora. Consulte por WhatsApp.</p>';
    return;
  }
  const contF = document.getElementById('lista-funciones');
  if(contF){
    contF.innerHTML = datos.funciones.map(f => `
      <div class="funcion-row">
        <div class="funcion-titulo">${escHtml(f.titulo)}</div>
        <div class="funcion-detalle">${escHtml(f.detalle)}</div>
      </div>
    `).join('');
  }
  const contP = document.getElementById('lista-planes');
  if(contP){
    const lista = (cls, arr) => `<ul class="${cls}">${arr.map(i => `<li>${escHtml(i)}</li>`).join('')}</ul>`;
    contP.innerHTML = (tabla.planes || []).map(p => {
      const imp = Number(p.precioAnual);
      const precio = '$' + (isFinite(imp) ? (Number.isInteger(imp) ? imp : imp.toFixed(2)) : escHtml(p.precioAnual));
      const us = Number(p.usuarios);
      const usuarios = isFinite(us) ? us + (us === 1 ? ' usuario' : ' usuarios') : '';
      const incluye = lista('plan-incluye', ['Funciones generales incluidas']);
      const ademas = Array.isArray(p.incluyeAdemas) && p.incluyeAdemas.length
        ? `<div class="plan-ademas-t">Incluye además:</div>${lista('plan-incluye plan-ademas', p.incluyeAdemas)}` : '';
      return `
      <div class="plan-card">
        <div class="plan-nombre">${escHtml(p.nombre)}</div>
        <div class="plan-precio">${precio}<span class="plan-mes">${imp === 0 ? '' : '/año'}</span></div>
        <div class="plan-detalle">${escHtml(p.limite)}</div>
        ${usuarios ? `<div class="plan-anual">${usuarios}</div>` : ''}
        ${incluye}
        ${ademas}
      </div>`;
    }).join('');
    if(!(tabla.planes || []).length) contP.innerHTML = '<p class="nota-precios">Consulte los planes por WhatsApp.</p>';
  }
}
document.addEventListener('DOMContentLoaded', renderFuncionesPrecios);
