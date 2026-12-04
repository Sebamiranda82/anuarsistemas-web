#!/usr/bin/env python3
# WEB_TEXTOS_20261031 - ejecutar dentro de ~/anuarsistemas-web
import os,shutil,json,sys
def edit(p,pairs):
    s=open(p,encoding='utf-8').read(); o=s
    for a,b in pairs:
        if a not in s and (b in s or not b): continue
        if s.count(a)!=1: sys.exit('NO ENCONTRADO en %s: %s'%(p,a[:50]))
        s=s.replace(a,b)
    if s!=o:
        shutil.copy(p,p+'.bak_textos'); open(p,'w',encoding='utf-8').write(s); print('OK',p)
    else: print('ya aplicado',p)
edit('index.html',[
 ('        <p class="tag-desc">Facturación electrónica SRI, presupuestos, control de productos y clientes en un solo lugar. En uso real hoy.</p>\n',''),
 ('Formación y prácticas, en Visual Basic 6.0 y analistas de Sistemas.','Formación  en Visual Basic 6.0 y analisis de Sistemas.')])
edit('datos-funciones-precios.json',[('"$100 / año"','"$99 / año"')])
json.load(open('datos-funciones-precios.json',encoding='utf-8'))
