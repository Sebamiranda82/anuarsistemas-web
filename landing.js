/* ══════════════════════════════
   LANDING — comportamiento (Anuar Sistemas)
   - menú móvil, aparición al hacer scroll
   - secciones de confianza: se muestran SOLO si datos-landing.json tiene datos
   - planes: marca el plan más completo y agrega botón de WhatsApp a cada uno
   - formulario: arma el mensaje y abre WhatsApp o correo (sin servidor)
   1 dic 2026
══════════════════════════════ */
(function(){
  var WA=(document.body.getAttribute('data-wa')||''), MAIL='contacto@anuarsistemas.com';
  var $=function(s,r){return (r||document).querySelector(s);};
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

  /* botón flotante de WhatsApp: toma el número de la página (<body data-wa>); sin número, se oculta */
  var wf=$('.wa-flotante'); if(wf){ if(WA) wf.href='https://wa.me/'+WA; else wf.style.display='none'; }
  document.querySelectorAll('[data-wa-link]').forEach(function(x){ if(WA) x.href='https://wa.me/'+WA; else x.style.display='none'; });

  /* menú móvil */
  var btn=$('#btnMenu'), menu=$('#menu');
  if(btn&&menu){
    btn.addEventListener('click',function(){var a=menu.classList.toggle('abierto');btn.setAttribute('aria-expanded',a);btn.textContent=a?'✕':'☰';});
    menu.addEventListener('click',function(e){if(e.target.closest('a')){menu.classList.remove('abierto');btn.setAttribute('aria-expanded','false');btn.textContent='☰';}});
  }
  var an=$('#anio'); if(an) an.textContent=new Date().getFullYear();

  /* aparición */
  var io=null;
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target);}});},{threshold:.12});
  }
  function observar(){document.querySelectorAll('.rv:not(.vis)').forEach(function(el){if(io)io.observe(el);else el.classList.add('vis');});}
  observar();

  /* confianza opcional */
  fetch('datos-landing.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(d){
    function mostrar(id,cont,html){var arr=d[cont];if(!Array.isArray(arr)||!arr.length)return;
      $('#'+id+'-lista').innerHTML=arr.map(html).join('');$('#'+id).hidden=false;}
    mostrar('cifras','cifras',function(c){return '<div class="cifra"><b>'+esc(c.valor)+'</b><span>'+esc(c.texto)+'</span></div>';});
    mostrar('clientes','clientes',function(c){return '<img src="'+esc(c.logo)+'" alt="'+esc(c.nombre)+'" loading="lazy">';});
    mostrar('testimonios','testimonios',function(t){return '<figure class="testi"><blockquote>“'+esc(t.texto)+'”</blockquote><cite>'+esc(t.autor)+(t.negocio?' · '+esc(t.negocio):'')+'</cite></figure>';});
    observar();
  }).catch(function(){});

  /* planes: destacar el último y botón de WhatsApp */
  var lp=$('#lista-planes');
  function decorarPlanes(){
    var cards=lp?lp.querySelectorAll('.plan-card'):[];
    if(!cards.length) return;
    cards.forEach(function(c,i){
      c.classList.toggle('destacado',i===cards.length-1&&cards.length>1);
      if(c.querySelector('.plan-cta')) return;
      var nombre=(c.querySelector('.plan-nombre')||{}).textContent||'';
      var gratis=/gratis/i.test(nombre);
      var div=document.createElement('div');div.className='plan-cta';
      var a=document.createElement('a');a.target='_blank';a.rel='noopener';
      if(gratis){a.className='btn btn-primary';a.textContent='Probar gratis';a.href='https://ferreteria.anuarsistemas.com/?demo=1';}
      else{a.className='btn btn-ghost';a.textContent='Consultar este plan';a.href='https://wa.me/'+WA+'?text='+encodeURIComponent('Hola, quiero consultar por el '+nombre.trim()+' del sistema para ferretería.');}
      div.appendChild(a);c.appendChild(div);
    });
    observar();
  }
  if(lp){
    new MutationObserver(function(){decorarPlanes();}).observe(lp,{childList:true});
    decorarPlanes();
  }

  /* formulario */
  var f=$('#formContacto');
  if(f){
    var via='wa';
    f.querySelectorAll('button[type=submit]').forEach(function(b){b.addEventListener('click',function(){via=b.getAttribute('data-via');});});
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if($('#fTrampa').value) return;
      var n=$('#fNombre').value.trim(), c=$('#fContacto').value.trim(), i=$('#fInteres').value, m=$('#fMensaje').value.trim(), av=$('#fAviso');
      if(!n||!c){av.textContent='Complete su nombre y un teléfono o correo para que podamos responderle.';av.style.color='var(--rust)';$(!n?'#fNombre':'#fContacto').focus();return;}
      av.style.color='';av.textContent='El mensaje se abre listo para enviar en WhatsApp o en su correo.';
      var txt='Hola, soy '+n+'.\nMe interesa: '+i+'.\n'+(m?m+'\n':'')+'Contacto: '+c;
      if(via==='mail') location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Consulta desde la web — '+i)+'&body='+encodeURIComponent(txt);
      else if(WA) window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(txt),'_blank','noopener');
    });
  }
})();
