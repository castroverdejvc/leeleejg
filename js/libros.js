/* © 2026 José Luis Valiño Castedo. Todos los derechos reservados. */
/* LeeLEEJG · LIBROS (8.9, 27/11/2026).
   Libros EPUB partidos en lecturas de 80–160 palabras. Cada lectura es una «lectura extra» (id c_lib_…): mismos premios
   (2 ⭐ y 10 min), oído, 6 preguntas de texto y marcapáginas. El niño ve «Mis libros» en la pestaña Leer;
   la familia los importa y aprueba en Familia › Libros. Un libro nuevo es BORRADOR: solo lo ve el perfil de pruebas.
   Los datos están en el ordenador (datos/libros); en la tablet aparecerán cuando se junten las copias (pendiente). */
'use strict';
const esLibro = id => /^c_lib_/.test(String(id||''));
/* el reto de sumas/restas de las lecturas de libro: sin datos propios (calculo.js lo inventa según su nivel) */
function conCalculoLibro(h){ return h && h.libro && !h.calculo ? {...h, calculo:{libro:true}} : h; }
/* ¿ha leído hoy un fragmento de libro? */
const libroLeidoHoy = (p=perfil()) => sesDe(p.id).some(s=>!s.incompleta && esLibro(s.historiaId) && claveDia(s.fecha)===claveDia(new Date()));
const librosVisibles = () => (CONT.libros||[]).filter(l=>l.aprobado || perfil().prueba);
const lecturasDeLibro = l => (l.capitulos||[]).flatMap(c=>c.lecturas||[]);
function progresoLibro(l, h){
  h = h || (typeof extrasDe==='function' ? extrasDe() : {});
  const ids = lecturasDeLibro(l), hechas = ids.filter(i=>h[i]).length;
  return {hechas, total:ids.length, sig: ids.find(i=>!h[i]) || null};
}
/* 27/11/2026 · terminar un libro = una caja de Pokémon (de verdad, la dan papá o mamá; se apunta como las cajas del cofre).
   Cuenta solo en libros aprobados y fuera del perfil de pruebas. Pendientes = libros terminados sin caja apuntada (cfg.cajasLibroLog). */
const libroTerminado = (l, h) => { const ids=lecturasDeLibro(l); return ids.length>0 && ids.every(i=>(h||extrasDe())[i]); };
function cajasLibroPend(p=perfil()){
  if(p.prueba) return []; const h=extrasDe(p), dadas=new Set((cfgDe(p).cajasLibroLog||[]).map(x=>x.libro));
  return (CONT.libros||[]).filter(l=>l.aprobado && libroTerminado(l, h) && !dadas.has(l.id));
}
function cajaLibroDar(p, id){ const cf=cfgDe(p); cf.cajasLibroLog=(cf.cajasLibroLog||[]).concat([{f:new Date().toISOString(), libro:id}]).slice(-200); guardarAj(); }
/* el libro que está leyendo: el de su última lectura de libro (si no, el primero) */
function libroActual(p=perfil()){
  const ls = librosVisibles(); if(!ls.length) return null;
  const ult = sesDe(p.id).filter(s=>!s.incompleta && /^c_lib_/.test(s.historiaId)).pop();
  const h = ult && historia(ult.historiaId);
  return ls.find(l=>h && l.id===h.libro) || ls[0];
}
/* tarjeta principal de «Hoy» (28/11/2026): la lectura del día es un libro que elige el niño */
function libroHoyHTML(){
  const ls = librosVisibles(); if(!ls.length) return '';
  const l = libroActual(), pr = progresoLibro(l), T = teleCfg(), hoy = libroLeidoHoy();
  return `<article class="card hoy libro-hoy"><div class="ft">${imgHTML(l.portada,true)}</div>
    <div class="tx"><span class="pill">📖 Tu lectura de hoy · Elige tu libro</span>
      <h1>${hoy?'¡Hoy ya has leído tu libro!':'¿Qué libro quieres leer hoy?'}</h1>
      <p>${ls.length>1?`Tienes ${ls.length} libros para elegir. `:''}Lees un trozo, contestas preguntas y haces un reto de sumas o restas. Te da +${minTxt(T.libro)} de tele y ⭐ por cada trozo.</p>
      ${hoy?'<span class="pill verde">'+ic('check')+' ¡Leído hoy!</span>':''}
      <button class="btn btn-p btn-xl" type="button" id="btnElegirLibro">${hoy?'Leer otro trozo':'Elegir mi libro'} ${ic('flecha')}</button></div></article>`;
}
function activarLibroHoy(raiz=document){ const b=raiz.querySelector('#btnElegirLibro'); if(b) b.onclick=()=>ir('libros'); }
/* ilustraciones del EPUB que van con este fragmento (se tocan para verlas grandes) */
function ilustracionesLibroHTML(h){
  const ks=(h.imagenes||[]).filter(k=>MIS[k]); if(!ks.length) return '';
  return `<div class="lib-ilus">${ks.map(k=>`<button type="button" class="lib-ilu" data-ilu="${esc(k)}" aria-label="Ver la ilustración grande"><img src="${fotoURL(k)}" alt="Ilustración del libro" loading="lazy"></button>`).join('')}</div>`;
}
document.addEventListener('click', e=>{ const b=e.target.closest('[data-ilu]'); if(!b) return;
  dialogo({titulo:'', cls:'dlg-ilu', html:`<img src="${fotoURL(b.dataset.ilu)}" alt="Ilustración del libro" style="max-width:100%;max-height:75vh;display:block;margin:0 auto;border-radius:12px">`, botones:[{t:'Cerrar'}]}); });
function librosHTML(){
  const ls = librosVisibles(); if(!ls.length) return '';
  const l = libroActual(), pr = progresoLibro(l), sig = pr.sig && historia(pr.sig);
  const T = typeof teleCfg==='function' ? teleCfg() : {extra:0};
  return `<button class="acceso extra-c" type="button" id="btnMisLibros"><span class="mini-fotos">${imgHTML(l.portada)}</span><span><b>📖 Mis libros${T.libro>0?` · +${minTxt(T.libro)} de tele cada lectura`:''}</b><span class="nota">${sig?`Sigue con «${esc(conNombre(l.titulo))}»: ${esc(conNombre(sig.titulo))}.`:`¡Has terminado «${esc(conNombre(l.titulo))}»!`} Llevas ${pr.hechas} de ${pr.total}.</span></span><span class="ir">${ic('dcha')}</span></button>`;
}
function activarLibros(raiz=document){ const b=raiz.querySelector('#btnMisLibros'); if(b) b.onclick=()=>ir('libros'); }

definir('libros', {nav:'historias', pintar(){
  const ls = librosVisibles(), h = extrasDe(), T = teleCfg();
  $('#s-libros').innerHTML = `<button class="volver" type="button" data-ir="leer">${ic('atras')} Leer</button>
    <div class="album-cab"><div><h1 class="tit">📖 Elige tu libro</h1><p class="sub">Lees un trozo, contestas preguntas y haces un reto de sumas o restas. Cada trozo te da hasta ${minTxt(T.libro)} de tele y ⭐, según tus fallos. ¡Despacito y con calma!</p></div></div>
    ${ls.length ? `<div class="extra-grid libros-grid">${ls.map(l=>{ const p=progresoLibro(l,h); return `<button type="button" class="extra-carta libro-carta${p.hechas===p.total?' hecha':''}" data-lb="${esc(l.id)}"><span class="ft">${imgHTML(l.portada, true)}</span><b>${esc(conNombre(l.titulo))}</b><span class="barra-lib"><i style="width:${p.total?Math.round(100*p.hechas/p.total):0}%"></i></span><span class="nota">${p.hechas===p.total?'✓ Terminado':`${p.hechas} de ${p.total} lecturas`}${l.aprobado?'':' · borrador (solo pruebas)'}</span></button>`; }).join('')}</div>`
      : '<p class="vacio">Todavía no hay libros. Papá o mamá pueden añadir uno en Familia y profesorado › Libros.</p>'}`;
  $$('#s-libros [data-lb]').forEach(b=>b.onclick=()=>ir('libro', b.dataset.lb));
}});

definir('libro', {nav:'historias', pintar(id){
  const l = (CONT.libros||[]).find(x=>x.id===id); if(!l){ ir('libros'); return; }
  const h = extrasDe(), pr = progresoLibro(l, h), T = teleCfg(), sig = pr.sig && historia(pr.sig), favs = new Set(cfgDe(perfil()).favLib||[]);
  const abierto = (l.capitulos||[]).findIndex(c=>(c.lecturas||[]).includes(pr.sig));
  $('#s-libro').innerHTML = `<button class="volver" type="button" data-ir="libros">${ic('atras')} Mis libros</button>
    <div class="album-cab"><div><h1 class="tit">${esc(conNombre(l.titulo))}</h1><p class="sub">${esc(l.autor||'')} · ${pr.hechas} de ${pr.total} lecturas hechas</p></div><div class="contador">📖<div><b>${pr.hechas} de ${pr.total}</b><br><span>leídas</span></div></div></div>
    ${(()=>{ const fl = lecturasDeLibro(l).filter(i=>favs.has(i)); return fl.length ? `<div class="card"><h3>♥ Mis favoritos</h3><div class="extra-grid">${fl.map(i=>{ const x=historia(i); return x ? `<button type="button" class="extra-carta" data-lec="${esc(i)}"><b>${esc(conNombre(x.titulo))}</b><span class="nota">Leer otra vez</span></button>` : ''; }).join('')}</div></div>` : ''; })()}
    ${l.resumen ? `<p class="nota libro-resumen">${esc(conNombre(l.resumen))}</p>` : ''}
    ${sig ? `<button class="btn btn-p btn-g btn-bloque" type="button" id="btnSigLibro">${ic('dcha')} ${pr.hechas?'Seguir leyendo':'Empezar a leer'}: ${esc(conNombre(sig.titulo))}</button>` : '<p class="nota">¡Has leído todas las lecturas! Puedes volver a leer las que quieras.</p>'}
    ${(l.capitulos||[]).map((c,ci)=>{ const ids=c.lecturas||[], hc=ids.filter(i=>h[i]).length;
      return `<details class="card libro-cap"${ci===abierto || (abierto<0 && ci===0) ? ' open':''}><summary><b>${esc(conNombre(c.titulo))}</b> <span class="nota">${hc} de ${ids.length}${hc===ids.length&&ids.length?' ✓':''}</span></summary>
        ${c.resumen && ids.length && hc===ids.length ? `<p class="nota libro-resumen">📝 ${esc(conNombre(c.resumen))}</p>` : ''}<div class="extra-grid">${ids.map((i,k)=>{ const x=historia(i); if(!x) return ''; return `<button type="button" class="extra-carta${h[i]?' hecha':''}" data-lec="${esc(i)}"><b>${ids.length>1?'Parte '+(k+1):esc(conNombre(x.titulo))}</b><span class="fav-lib${favs.has(i)?' on':''}" data-fav="${esc(i)}" title="Favorito">${favs.has(i)?'♥':'♡'}</span><span class="nota">${h[i]?`✓ Leída · otra vez +${minTxt(T.relee)}`:`+${minTxt(T.libro)} de tele`}</span></button>`; }).join('')}</div></details>`; }).join('')}`;
  const b=$('#btnSigLibro'); if(b) b.onclick=()=>{ const x=historia(pr.sig); if(x) empezarHistoria(x); };
  $$('#s-libro [data-lec]').forEach(b=>b.onclick=()=>{ const x=historia(b.dataset.lec); if(x) empezarHistoria(x); });
  $$('#s-libro [data-fav]').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); const cf=cfgDe(perfil()), a=new Set(cf.favLib||[]); a.has(b.dataset.fav)?a.delete(b.dataset.fav):a.add(b.dataset.fav); cf.favLib=[...a]; guardarAj(); ir('libro', id); });
}});

/* ================= FAMILIA › LIBROS ================= */
const SEMAFORO_TXT = {verde:'🟢 fácil', amarillo:'🟡 media', rojo:'🔴 difícil'};
/* 27/11/2026 · informe para la familia: cómo va cada niño con sus libros (por libro: avance, días, comprensión, fluidez, cálculo, palabras difíciles) */
function informeLibrosHTML(lista){
  const pct = (a,b) => b ? Math.round(100*a/b)+'%' : '–';
  const bloques = (aj.perfiles||[]).map(p=>{
    const ses = sesDe(p.id).filter(s=>!s.incompleta && esLibro(s.historiaId)); if(!ses.length) return '';
    const h = extrasDe(p);
    const filas = lista.map(l=>{
      const ids = new Set((CONT.libros||[]).find(x=>x.id===l.id) ? lecturasDeLibro((CONT.libros||[]).find(x=>x.id===l.id)) : []);
      const ss = ses.filter(s=>ids.has(s.historiaId)); if(!ss.length) return '';
      const hechas = [...ids].filter(i=>h[i]).length, dias = new Set(ss.map(s=>String(s.fecha).slice(0,10))).size;
      const pr = ss.reduce((n,s)=>n+preguntasHechas(s),0), ac = ss.reduce((n,s)=>n+(s.aciertos||0),0);
      const ppm = media(ss.map(s=>s.ppm||null)), cs = ss.filter(s=>s.calculo && s.calculo.nivel), cok = cs.filter(s=>s.calculo.ok).length;
      const duras = typeof palabrasDificiles==='function' ? palabrasDificiles(ss).slice(0,6).map(x=>x.p) : [];
      const ult = ss.map(s=>s.fecha).sort().pop();
      return `<tr><td><b>${esc(l.titulo)}</b><br><span class="nota">última: ${esc(fechaCorta(ult))}</span></td><td>${hechas} de ${ids.size}${hechas===ids.size?' ✓':''}</td><td>${dias}</td><td>${pct(ac,pr)}</td><td>${ppm?Math.round(ppm):'–'}</td><td>${cs.length?pct(cok,cs.length):'–'}</td><td>${duras.length?esc(duras.join(', ')):'–'}</td></tr>`;
    }).join('');
    return filas ? `<div class="card ajuste" style="margin-bottom:14px"><h3>📊 ${esc(p.nombre)}: informe de lectura de libros</h3><div style="overflow-x:auto"><table class="tabla-informe"><thead><tr><th>Libro</th><th>Lecturas</th><th>Días</th><th>Comprensión</th><th>Palabras/min</th><th>Sumas y restas bien a la primera</th><th>Palabras que le cuestan</th></tr></thead><tbody>${filas}</tbody></table></div></div>` : '';
  }).join('');
  return bloques || '<p class="nota">Cuando un niño lea trozos de un libro, aquí verás su informe: avance, comprensión, fluidez, cálculo y palabras difíciles.</p>';
}

definir('libroscfg', {zona:'adulto', async pintar(){
  const s=$('#s-libroscfg'); s.innerHTML='<p class="vacio">Cargando…</p>';
  let lista=[], error=''; try{ lista = await api('/api/libros'); }catch(e){ error = enLocal() ? 'Los libros se importan en el ordenador. Aquí aparecerán cuando se junten las copias.' : e.message; }
  if(actual!=='libroscfg') return;
  const fila = l=>`<div class="card ajuste libro-adulto" style="margin-bottom:14px" data-id="${esc(l.id)}">
      <div class="libro-adulto-cab"><b>${esc(l.titulo)}</b> <span class="nota">${esc(l.autor||'')}</span>
        <span class="chip ${l.aprobado?'chip-ok':'chip-borrador'}">${l.aprobado?'✅ Aprobado: lo ve Jesús':'📝 Borrador: solo el perfil de pruebas'}</span></div>
      <p class="nota">${l.lecturas} lecturas de 80–160 palabras · ${l.capitulos} ${l.capitulos==1?"capítulo":"capítulos"} · ${l.palabras} palabras · ${l.pal_por_frase} palabras por frase · ${l.largas_pct} % de palabras largas.<br>
        Nivel de las lecturas: ${['verde','amarillo','rojo'].map(k=>`${SEMAFORO_TXT[k]} ${l.semaforo[k]||0}`).join(' · ')}</p>
      <details><summary>Cómo ha quedado (primeras lecturas y páginas que se han saltado)</summary>
        ${(l.primeras||[]).map(x=>`<div class="libro-prev"><b>${esc(x.titulo)}</b> <span class="nota">${SEMAFORO_TXT[x.semaforo]||''}</span><p>${x.lineas.map(esc).join('<br>')}</p></div>`).join('')}
        <p class="nota"><b>No se leen:</b> ${(l.omitidas||[]).length ? l.omitidas.map(o=>`${esc(o.titulo)} (${esc(o.motivo)})`).join('; ') : 'nada'}.</p></details>
      <div class="botones"><button class="btn ${l.aprobado?'':'btn-p'}" type="button" data-ap="${esc(l.id)}" data-val="${l.aprobado?0:1}">${l.aprobado?'Volver a borrador':'Aprobar para Jesús'}</button>
        <button class="btn" type="button" data-qt="${esc(l.id)}">Quitar</button></div></div>`;
  s.innerHTML = `<div class="pag-cab"><div><h1>Libros</h1><p class="sub">Importa un libro EPUB sin protección (DRM): el programa lo parte en lecturas cortas. Entra como borrador; cuando lo hayas probado con el perfil de pruebas, apruébalo.</p></div></div>
    ${error ? `<p class="nota">${esc(error)}</p>` : enLocal() ? `<div class="card ajuste"><h3>Añadir un libro</h3><p class="nota">Los libros se añaden desde el ordenador (en «Iniciar LeeLEEJG»). Cuando los apruebas allí, llegan solos a este aparato con las copias automáticas. Aquí no hace falta importar nada.</p></div>
      ${informeLibrosHTML(lista)}
      ${lista.length ? lista.map(fila).join('') : '<p class="vacio">Todavía no ha llegado ningún libro del ordenador.</p>'}` : `<div class="card ajuste"><h3>Añadir un libro</h3><p class="nota">Elige un archivo .epub. Tarda unos segundos. Los libros son para uso familiar.</p>
      <input type="file" id="libroArchivo" accept=".epub,application/epub+zip" hidden><div class="botones"><button class="btn" type="button" id="btnLibrosCarpeta">📚 Importar los de la carpeta «libros-epub»</button><button class="btn btn-p btn-g" type="button" id="btnLibroNuevo">Elegir un libro (.epub)</button></div><p class="nota" id="libroEstado"></p></div>
      ${!enLocal() && lista.some(l=>!l.aprobado)?'<div class="botones" style="margin-bottom:14px"><button class="btn btn-p btn-g" type="button" id="btnAprobarTodos">✅ Aprobar todos los libros para Jesús ('+lista.filter(l=>!l.aprobado).length+')</button></div>':''}
      ${informeLibrosHTML(lista)}
      ${lista.length ? lista.map(fila).join('') : '<p class="vacio">Todavía no has importado ningún libro.</p>'}`}`;
  const bc=$('#btnLibrosCarpeta'); if(bc) bc.onclick=async()=>{ const est=$('#libroEstado'); bc.disabled=true; let nuevos=0, ya=0, mal=[];
    try{ const nombres = await api('/api/libros/epub-carpeta'); if(!nombres.length){ est.textContent='La carpeta libros-epub está vacía o no existe.'; bc.disabled=false; return; }
      for(let i=0;i<nombres.length;i++){ est.textContent='Importando '+(i+1)+' de '+nombres.length+': '+nombres[i]+' … (puede tardar un minuto en los libros grandes)';
        try{ const r=await fetch('/api/libros/importar-carpeta?nombre='+encodeURIComponent(nombres[i]), {method:'POST'}); const d=await r.json().catch(()=>({}));
          if(r.ok) nuevos++; else if(/Ya tienes/.test(d.error||'')) ya++; else mal.push(nombres[i].slice(0,30)+': '+(d.error||r.status)); }catch(e){ mal.push(nombres[i].slice(0,30)+': '+e.message); } }
      try{ MIS = await api('/api/misimagenes'); }catch(e){}
      await recargarContenido(); aviso(nuevos+' libros importados'); ir('libroscfg');
      setTimeout(()=>{ const e2=$('#libroEstado'); if(e2) e2.textContent = nuevos+' nuevos, '+ya+' ya estaban'+(mal.length?'. No se pudieron: '+mal.join(' · '):'')+'.'; }, 400);
    }catch(e){ est.textContent='No se pudo: '+e.message; bc.disabled=false; } };
  const f=$('#libroArchivo')||document.createElement('input'); const bn=$('#btnLibroNuevo');
  if(bn) bn.onclick=()=>f.click();
  f.onchange=async()=>{ const a=f.files[0]; if(!a) return; const est=$('#libroEstado'); est.textContent='Importando «'+a.name+'»… un momento.';
    try{ const r=await fetch('/api/libros/importar?nombre='+encodeURIComponent(a.name), {method:'POST', body:a}); const d=await r.json().catch(()=>({}));
      if(!r.ok){ est.textContent='No se pudo importar: '+(d.error||r.status); return; }
      try{ MIS = await api('/api/misimagenes'); }catch(e){}
      await recargarContenido(); aviso('Libro importado: '+d.titulo); ir('libroscfg');
    }catch(e){ est.textContent='No se pudo importar: '+e.message; } };
  const bat=$('#btnAprobarTodos'); if(bat) bat.onclick=async()=>{ bat.disabled=true; for(const l of lista.filter(x=>!x.aprobado)){ try{ await postJSON('/api/libros/'+l.id+'/aprobar',{aprobado:true}); }catch(e){} } await recargarContenido(); aviso('Libros aprobados'); ir('libroscfg'); };
  $$('#s-libroscfg [data-ap]').forEach(b=>b.onclick=async()=>{ await postJSON('/api/libros/'+b.dataset.ap+'/aprobar',{aprobado:b.dataset.val==='1'}); await recargarContenido(); ir('libroscfg'); });
  $$('#s-libroscfg [data-qt]').forEach(b=>b.onclick=()=>dialogo({titulo:'Quitar el libro', html:'<p class="nota">Se mueve a la papelera del programa. Las lecturas que ya hizo Jesús se quedan guardadas.</p>', botones:[{t:'Quitar el libro',cls:'btn-p', fn:async()=>{ await borrar('/api/libros/'+b.dataset.qt); await recargarContenido(); ir('libroscfg'); }},{t:'Cancelar'}]}));
}});
