#!/usr/bin/env python3
# TABLA_PLANES_V1 - ejecutar dentro de ~/anuarsistemas-web
import os,sys,json,shutil
for f in ('datos-funciones-precios.json','funciones-precios.js'):
    if not os.path.exists(f): sys.exit('Falta '+f+' (estas en ~/anuarsistemas-web?)')
if os.path.exists('tabla-planes.json') and 'TABLA_PLANES_V1' in open('funciones-precios.js',encoding='utf-8').read():
    sys.exit('Ya aplicado.')

TABLA = '''{
  "_ayuda": "TABLA DE PLANES. Edita SOLO esta tabla para cambiar precios. importe = precio ANUAL en dolares (numero, sin $). usuarios = cantidad. descripcion = texto corto bajo el nombre. No dejes comas de mas. Cada fila es un plan; el id enlaza con la lista de funciones en datos-funciones-precios.json (extrasPlanes).",
  "planes": [
    { "id": 1, "importe": 0,  "nombre": "Gratis",        "descripcion": "30 facturas/mes",     "usuarios": 2 },
    { "id": 2, "importe": 24, "nombre": "Plan Simple",   "descripcion": "120 facturas/mes",    "usuarios": 2 },
    { "id": 3, "importe": 50, "nombre": "Plan Estándar", "descripcion": "600 facturas/mes",    "usuarios": 3 },
    { "id": 4, "importe": 90, "nombre": "Plan Full",     "descripcion": "Facturas ilimitadas", "usuarios": 3 }
  ]
}
'''

# 1) datos: planes viejos -> extrasPlanes por id (solo listas de funciones)
shutil.copy('datos-funciones-precios.json','datos-funciones-precios.json.bak_tabla')
d=json.load(open('datos-funciones-precios.json',encoding='utf-8'))
full=[p for p in d.get('planes',[]) if p.get('nombre')=='FULL']
ademas=(full[0].get('incluyeAdemas') if full else None) or [
 "Factura de compra","Facturación Offline (sin Internet)","Registro de actividad",
 "Control Inventario completo (Resultado de compras, ventas y ajustes manuales)"]
g=["Funciones generales incluidas"]
d.pop('planes',None)
d['extrasPlanes']={"1":{"incluye":g},"2":{"incluye":g},"3":{"incluye":g},"4":{"incluye":g,"incluyeAdemas":ademas}}
json.dump(d,open('datos-funciones-precios.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
open('datos-funciones-precios.json','a').write('\n')

# 2) tabla
json.loads(TABLA)
open('tabla-planes.json','w',encoding='utf-8').write(TABLA)

# 3) JS
shutil.copy('funciones-precios.js','funciones-precios.js.bak_tabla')
JS = r'''/* ══════════════════════════════
   FUNCIONES Y PRECIOS — Anuar Sistemas (landing page)
   TABLA_PLANES_V1 (3 nov 2026)
   - Precios/planes: tabla-planes.json (id, importe, nombre, descripcion,
     usuarios). ES LA UNICA TABLA QUE SE EDITA PARA CAMBIAR PRECIOS.
   - Funciones generales y lista de incluye/incluyeAdemas por plan (clave =
     id): datos-funciones-precios.json
══════════════════════════════ */
function escHtml(s){
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
async function cargarJson(url){
  const r = await fetch(url, { cache: 'no-cache' });
  if(!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}

async function renderFuncionesPrecios(){
  let datos, tabla;
  try{
    [datos, tabla] = await Promise.all([cargarJson('datos-funciones-precios.json'), cargarJson('tabla-planes.json')]);
  }catch(e){
    console.warn('No se pudo cargar datos de planes', e);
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
    const extras = datos.extrasPlanes || {};
    const lista = (cls, arr) => `<ul class="${cls}">${arr.map(i => `<li>${escHtml(i)}</li>`).join('')}</ul>`;
    contP.innerHTML = (tabla.planes || []).map(p => {
      const ex = extras[String(p.id)] || {};
      const imp = Number(p.importe);
      const precio = '$' + (isFinite(imp) ? (Number.isInteger(imp) ? imp : imp.toFixed(2)) : escHtml(p.importe));
      const us = Number(p.usuarios);
      const usuarios = isFinite(us) ? us + (us === 1 ? ' usuario' : ' usuarios') : '';
      const incluye = Array.isArray(ex.incluye) && ex.incluye.length ? lista('plan-incluye', ex.incluye) : '';
      const ademas = Array.isArray(ex.incluyeAdemas) && ex.incluyeAdemas.length
        ? `<div class="plan-ademas-t">Incluye además:</div>${lista('plan-incluye plan-ademas', ex.incluyeAdemas)}` : '';
      const noIncluye = Array.isArray(ex.noIncluye) && ex.noIncluye.length
        ? `<div class="plan-noincluye-t">No incluye</div>${lista('plan-noincluye', ex.noIncluye)}` : '';
      return `
      <div class="plan-card">
        <div class="plan-nombre">${escHtml(p.nombre)}</div>
        <div class="plan-precio">${precio}<span class="plan-mes">${imp === 0 ? '' : '/año'}</span></div>
        <div class="plan-detalle">${escHtml(p.descripcion)}</div>
        ${usuarios ? `<div class="plan-anual">${usuarios}</div>` : ''}
        ${incluye}
        ${ademas}
        ${noIncluye}
      </div>`;
    }).join('');
  }
}

document.addEventListener('DOMContentLoaded', renderFuncionesPrecios);
'''
open('funciones-precios.js','w',encoding='utf-8').write(JS)
print('OK: tabla-planes.json creada, datos-funciones-precios.json y funciones-precios.js actualizados')
