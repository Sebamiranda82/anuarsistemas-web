#!/usr/bin/env python3
# TABLA_AJUSTE_20261116 - ejecutar dentro de ~/anuarsistemas-web
import re,sys,shutil,json
p='tabla-planes.json'
try: s=open(p,encoding='utf-8').read()
except FileNotFoundError: sys.exit('Falta tabla-planes.json (estas en ~/anuarsistemas-web?)')
o=s
cambios={1:(None,1),2:(None,1),3:(None,2),4:(90,3)}   # id: (importe, usuarios)
for i,(imp,us) in cambios.items():
    pat=re.compile(r'(\{\s*"id":\s*%d,\s*"importe":\s*)(\d+)(,.*?"usuarios":\s*)(\d+)(\s*\})'%i)
    if not pat.search(s): sys.exit('No encontre la fila id %d'%i)
    s=pat.sub(lambda m:m.group(1)+(str(imp) if imp is not None else m.group(2))+m.group(3)+str(us)+m.group(5),s,count=1)
json.loads(s)
if s==o: print('ya aplicado')
else:
    shutil.copy(p,p+'.bak_ajuste'); open(p,'w',encoding='utf-8').write(s); print('OK: Demo 1 usuario, Simple 1 usuario, Estandar 2 usuarios, Full 3 usuarios y $90')
