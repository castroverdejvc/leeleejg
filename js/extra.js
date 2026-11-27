/* © 2026 José Luis Valiño Castedo. Todos los derechos reservados. */
/* LeeLEEJG · lecturas complementarias («lecturas extra»): un poco más largas, con 4 preguntas.
   Dan minutos de tele, ⭐⭐ (estrellas.js), su cromo en el álbum «Cromos de extras» y cuentan para el sobre del día. */
'use strict';
const COMPS = () => (CONT.complementarias || []).filter(x=>!x.efemeride && !x.libro);   // las «lecturas del día» (diahoy.js) solo se proponen su día; las de libros (libros.js) van en «Mis libros»
/* su nivel de lectura; si las 3 últimas extra de ese nivel las ha hecho con 3 de 4 preguntas bien o más, sube uno */
function nivelExtra(p=perfil()){
  let n=Math.max(1, Math.min(5, nivelActualDe(p)));
  for(let k=0;k<4 && n<5;k++){ const ult=sesDe(p.id).filter(s=>!s.incompleta && esComp(s.historiaId) && !(historia(s.historiaId)||{}).efemeride && !(historia(s.historiaId)||{}).libro && (historia(s.historiaId)||{}).nivel===n).slice(-3);
    if(ult.length===3 && ult.every(s=>(s.aciertos||0)>=3)) n++; else break; }
  return n;
}
function extrasDe(p=perfil()){
  const hechas={}; sesDe(p.id).forEach(s=>{ if(!s.incompleta && esComp(s.historiaId)) hechas[s.historiaId]=(hechas[s.historiaId]||0)+1; });
  return hechas;
}
/* la siguiente que le toca: la primera sin leer de su nivel (y si no quedan, del siguiente) */
function siguienteExtra(p=perfil()){
  const n=nivelExtra(p), h=extrasDe(p);
  return COMPS().find(x=>x.nivel===n && !h[x.id]) || COMPS().find(x=>x.nivel===n+1 && !h[x.id]) || COMPS().find(x=>x.nivel<=n && !h[x.id]) || null;
}
function extraHTML(){
  const p=perfil(); if(p.prueba && !COMPS().length) return ''; if(!COMPS().length) return '';
  const T=teleCfg(); const s=siguienteExtra(p); const nHoy=sesDe(p.id).filter(x=>!x.incompleta && esComp(x.historiaId) && claveDia(x.fecha)===claveDia(new Date())).length;
  return `<button class="acceso extra-c" type="button" data-ir="extra"><span class="mini-fotos">${s?imgHTML(s.portada):'📚'}</span><span><b>📚 Lecturas extra${T.extra>0?` · +${minTxt(T.extra)} de tele`:''}</b><span class="nota">${s?`Siguiente: «${esc(conNombre(s.titulo))}». Son un poco más largas y tienen ${typeof p6Activo==='function'&&p6Activo()?6:4} preguntas.`:'¡Las has leído todas! Puedes volver a leerlas.'}${nHoy?` Hoy llevas ${nHoy}.`:''}</span></span><span class="ir">${ic('dcha')}</span></button>`;
}
definir('extra', {nav:'historias', pintar(){
  const p=perfil(), n=nivelExtra(p), h=extrasDe(p), T=teleCfg();
  const niveles=[...new Set(COMPS().map(x=>x.nivel))].filter(x=>x<=n+1).sort((a,b)=>(a===n?-1:b===n?1:a-b));
  const carta=x=>`<button type="button" class="extra-carta${h[x.id]?' hecha':''}" data-x="${esc(x.id)}"><span class="ft">${imgHTML(x.portada)}</span><b>${esc(conNombre(x.titulo))}</b><span class="nota">${h[x.id]?`✓ Leída · otra vez +${minTxt(T.relee)}`:`+${minTxt(T.extra)} de tele`}</span></button>`;
  $('#s-extra').innerHTML = `<button class="volver" type="button" data-ir="inicio">${ic('atras')} Inicio</button>
    <div class="album-cab"><div><h1 class="tit">📚 Lecturas extra</h1><p class="sub">Son un poco más largas y tienen 6 preguntas. Cada una nueva te da hasta ${minTxt(T.extra)} de tele para el fin de semana (según los puntos de las preguntas)${T.relee?`; volver a leerla, ${minTxt(T.relee)}`:''}. Cada una nueva te da su cromo y hasta ⭐⭐ para tus muñecos y juegos.${(()=>{ const ps=peliSabadoDe(); return ps.completa?' ¡Ya tienes la peli del sábado! 🍿':` Con ${ps.total} esta semana, el sábado hay peli: llevas ${ps.hechas}.`; })()}</p></div>
      <div class="contador">📚<div><b>${Object.keys(h).length} de ${COMPS().length}</b><br><span>leídas</span></div></div></div>
    ${niveles.map(nv=>{ const xs=COMPS().filter(x=>x.nivel===nv); return `<h2 class="sec-extra">${nv===n?'Para ti ahora':nv>n?'Un poco más difíciles':'Más cortitas'} <span class="nota">Nivel ${nv} · ${xs.filter(x=>h[x.id]).length} de ${xs.length}</span></h2><div class="extra-grid">${xs.map(carta).join('')}</div>`; }).join('')}`;
  $$('#s-extra [data-x]').forEach(b=>b.onclick=()=>{ const x=historia(b.dataset.x); if(x) empezarHistoria(x); });
}});
/* final de una lectura extra (en vez del cromo) */
function finExtraHTML(h, s){
  const p=perfil(), min=minutosDeSesion(p, s), t=teleDe(p);
  const saldo = (t.finde ? t.proximo : t.saldo) + (SES.some(x=>x.id===s.id && !x.incompleta) ? 0 : min);   // todavía no está guardada: se suma lo que acaba de ganar (el fin de semana, para el siguiente)
  const otraVez = sesDe(p.id).some(x=>x.id!==s.id && !x.incompleta && x.historiaId===s.historiaId);
  const carta = h.efemeride && typeof pegatinaHTML==='function'
    ? `<div class="pg-fin">${pegatinaHTML(h,{grande:true, quien:p.nombre, anio:new Date().getFullYear()})}<b>${otraVez?'📅 Ya la tienes en tu Álbum del año':'📅 ¡Pegatina nueva para tu Álbum del año!'}</b></div>`
    : `<div class="carta"><div class="ft">${imgHTML(h.portada,true)}</div><div class="pie"><b>${esc(conNombre(h.titulo))}</b><span>${h.libro?'📖 Lectura de tu libro':otraVez?'📚 Lectura extra':'🃏 ¡Cromo nuevo para tu álbum de extras!'}</span></div></div>`;
  const lb = h.libro ? (CONT.libros||[]).find(x=>x.id===h.libro) : null;
  const finLibro = lb && !otraVez && typeof lecturasDeLibro==='function' && lecturasDeLibro(lb).every(i=>i===h.id || extrasDe(p)[i]);
  const avisoLibro = finLibro ? `<div class="card" style="background:#FEF3C7;border:2px solid #F59E0B;margin:10px 0;padding:12px 16px"><b>🎉 ¡Has terminado el libro «${esc(conNombre(lb.titulo))}»!</b><br>${lb.aprobado&&!p.prueba?'Te toca una <b>caja de Pokémon</b>. Pídesela a papá o a mamá; la verás en Premios.':'¡Qué gran lector!'}</div>` : '';
  return `<div class="card cromo-g fin-extra" id="cromoCaja">${carta}${avisoLibro}
    <div class="tx"><h1>${min>0?`+${s.p6&&typeof minSegTxt==='function'?minSegTxt(min):minTxt(min)} de tele`:'¡Muy bien!'}</h1><p class="sub">${min>0?`Ya tienes ${minTxt(saldo)} para el ${t.finde?'próximo ':''}fin de semana.`:'Has terminado la lectura extra.'}${s.p6 && typeof puntosFraseP6==='function' ? puntosFraseP6(s) : min<teleCfg().extra && !sesDe(p.id).some(x=>x.id!==s.id && !x.incompleta && x.historiaId===s.historiaId)?` Fallaste ${(()=>{const f=fallosDe(s);return f===1?'1 vez':f+' veces';})()} y te ha restado ${minTxt(teleCfg().extra-min)}. ¡La próxima, despacito!`:''}</p>
      ${typeof esfuerzoHTML==='function'?esfuerzoHTML():''}<div class="res-mini">${typeof estrellasChipHTML==='function'?estrellasChipHTML(s):''}<span class="chip">Preguntas ${s.aciertos} de ${s.totalPreguntas}</span>${typeof puntosChipHTML==='function'?puntosChipHTML(s):''}<span class="chip">${s.segundos<60?s.segundos+' segundos':mmss(s.segundos)+' min'}</span></div>
      ${audioBlob || s.audio ? `<button class="btn btn-verde btn-g btn-bloque" type="button" id="btnEscucharme">${ic('altavoz')} Escucharme</button>`:''}
      ${h.efemeride?`<button class="btn btn-borde btn-g btn-bloque" type="button" data-ir="pegatinas">📅 Ver mi Álbum del año</button>`:''}
      ${h.libro?`<button class="btn btn-borde btn-g btn-bloque" type="button" data-ir="libros">📖 Seguir con mis libros</button>`:`<button class="btn btn-borde btn-g btn-bloque" type="button" data-ir="extra">📚 Otra lectura extra</button>`}
      <button class="btn btn-p btn-g btn-bloque" type="button" data-ir="inicio">${ic('casa')} Volver al inicio</button>
      <p class="nota" id="guardadoTxt"></p></div></div>`;
}
