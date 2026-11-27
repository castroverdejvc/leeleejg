/* © 2026 José Luis Valiño Castedo. Todos los derechos reservados. */
/* LeeLEEJG · premios: actividades hechas, álbum de criaturas, juegos que se abren y tareas atrasadas.
   Todo se calcula a partir de lo hecho (lecturas, dictados y repasos), así no se descuadra al juntar la tablet y el ordenador. */
'use strict';
/* criatura, juego, sobre, tele, teleExtra, teleTrabajo y peliExtra: reglas de antes del 24/10/2026 (lo ya ganado se queda).
   Desde el 24/10/2026 (estrellas.js): estCriatura, estJuego, sobreDia, sorpresa…, y la tele con tDia, tExtra, tTrabajo, peliExtras y los topes. */
const PREMIOS_DEF = {criatura:2, juego:5, minutos:15, trasLeer:true, tele:10, teleExtra:15, teleRelee:5, teleFicha:5, teleTrabajo:1, sobre:15, restaFallo:0.5, peliExtra:9,
  estCriatura:8, estJuego:30, sobreDia:4, sorpresa:true, sorpresaExtras:2, movilCada:3, movilMax:30, eduMax:4,
  tDia:15, tLibro:20, eLibro:4, tExtra:10, tRelee:5, tFicha:5, tTrabajo:2, peliExtras:7, teleMaxDia:120, teleMaxSemana:240,
  revista1:45, revista2:75, cajaPeq:500, cajaGrande:1000, tMini:1, ePapel:1,   // ePapel (18/11): ⭐ por cada ficha en papel del cole hecha en casa
  /* 31/10/2026 (la familia): como mucho 4 sobres de cartas por semana; el cofre se ve cuando falta el 20 %;
     las estrellas de cada tarea se pueden cambiar; premios nuevos de la familia (nuevos: [{id, emo, nombre, cada, maxSemana, ver, activo}]) */
  sobresSemana:4, cajaVerPct:20, tJuego:1, movilJuego:1, eDia:3, eNueva:2, eExtra:2, eRelee:1, eFicha:1, eFichaBien:2, eJuegoOro:1, eObjetivos:10, nuevos:[]};
/* 31/10/2026: las reglas tienen historia (aj.premiosHist = [{d, v}]): cada cambio cuenta desde el día en que se hace
   y lo de antes se calcula con las reglas que había entonces. premiosCfg() son las de ahora; premiosCfg(fecha), las de ese día. */
function premiosEn(f){
  const h=aj.premiosHist; if(f==null || !Array.isArray(h) || !h.length) return aj.premios||{};
  const t=+new Date(f); let i=0; for(let j=0;j<h.length;j++){ if(+h[j].d<=t) i=j; else break; }
  // el último tramo son siempre las reglas de ahora (aj.premios), por si se cambiaron sin apuntarlo en la historia (versión anterior en otro aparato)
  return i===h.length-1 ? (aj.premios||{}) : (h[i].v||{});
}
const premiosCfg = (f) => ({...PREMIOS_DEF, ...premiosEn(f)});
/* la fecha con la que se miran las reglas de una semana (de sábado a viernes): su último momento, o ahora si está en marcha */
const fechaReglaSemana = desde => new Date(Math.min(+hoyTele(), +diasDespues(desde,7)-1));
/* guardar un cambio de reglas: se apunta en la historia desde hoy a las 00:00 */
function guardarPremios(cambios, quitar=[]){
  const antes=JSON.parse(JSON.stringify(aj.premios||{})), nuevo={...antes, ...cambios}; quitar.forEach(k=>delete nuevo[k]);
  let h=Array.isArray(aj.premiosHist) ? aj.premiosHist.slice() : []; if(!h.length) h.push({d:0, v:antes});
  const hoy=new Date(); hoy.setHours(0,0,0,0); const d=+hoy;
  const i=h.findIndex(e=>+e.d===d); if(i>=0) h[i]={d, v:nuevo}; else h.push({d, v:nuevo});
  h.sort((a,b)=>+a.d-+b.d); aj.premios=nuevo; aj.premiosHist=h.slice(-300); guardarAj();
}

/* actividades (ejercicios) = lecturas terminadas + dictados + repasos de fichas + rondas de «As letras» */
function actividadesDe(p=perfil()){
  const c=cfgDe(p);
  return sesDe(p.id).filter(s=>!s.incompleta && !esComp(s.historiaId)).length + ['dictadoLog','repasoLog','letrasLog'].reduce((a,k)=>a+(c[k]||[]).length, 0);
}
/* azar con semilla: el orden de las criaturas es distinto para cada niño pero siempre el mismo */
function semilla(txt){ let h=2166136261; for(const ch of String(txt)){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
function azar(seed){ let a=seed||1; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function barajarCon(lista, seed){ const r=azar(seed), a=lista.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* ---------------- criaturas (inventadas para LeeLEEJG) ---------------- */
const TIPOS_CRIATURA = {
  fuego:{n:'Fuego', c:['#FF7A3D','#FFD7A8'], emo:'🔥', frase:'Calienta las manos en invierno.'},
  agua:{n:'Agua', c:['#2F9BE0','#C7E8FF'], emo:'💧', frase:'Nada más rápido que un delfín.'},
  planta:{n:'Planta', c:['#2FB36B','#CDF3DA'], emo:'🌱', frase:'Hace crecer flores donde pisa.'},
  rayo:{n:'Rayo', c:['#F2C230','#FFF4C2'], emo:'⚡', frase:'Enciende las bombillas con un estornudo.'},
  roca:{n:'Roca', c:['#9C7B67','#E6D7CC'], emo:'🪨', frase:'Duerme la siesta dentro de las montañas.'},
  aire:{n:'Aire', c:['#5CC8F0','#E8F8FF'], emo:'🌬️', frase:'Vuela con las cometas en otoño.'},
  hielo:{n:'Hielo', c:['#7FD6F2','#F1FCFF'], emo:'❄️', frase:'Hace helados con solo soplar.'},
  noche:{n:'Noche', c:['#7262E0','#DDD8FF'], emo:'🌙', frase:'Cuenta las estrellas antes de dormir.'},
  dulce:{n:'Dulce', c:['#FF7FB5','#FFE2EF'], emo:'🍬', frase:'Huele a galletas recién hechas.'},
  metal:{n:'Metal', c:['#7E8EA0','#E2E8EF'], emo:'🔩', frase:'Arregla juguetes rotos con sus tornillos.'}
};
const CRIATURAS = [
  ['chispin','Chispín','fuego',1],['brasita','Brasita','fuego',1],['llamaron','Llamarón','fuego',2],['volcanete','Volcanete','fuego',3],
  ['burbujo','Burbujo','agua',1],['gotina','Gotina','agua',1],['marejo','Marejo','agua',2],['oleajo','Oleajo','agua',3],
  ['hojin','Hojín','planta',1],['brotito','Brotito','planta',1],['musgolo','Musgolo','planta',2],['floribel','Floribel','planta',3],
  ['zumbi','Zumbi','rayo',1],['chisporro','Chisporro','rayo',1],['relampin','Relampín','rayo',2],['tronador','Tronador','rayo',3],
  ['guijarrin','Guijarrín','roca',1],['pedrolo','Pedrolo','roca',1],['rocacho','Rocacho','roca',2],['montanon','Montañón','roca',3],
  ['plumin','Plumín','aire',1],['ventolin','Ventolín','aire',1],['nubecin','Nubecín','aire',2],['remolino','Remolino','aire',3],
  ['escarchin','Escarchín','hielo',1],['copin','Copín','hielo',1],['glacio','Glacio','hielo',2],['polarin','Polarín','hielo',3],
  ['sombrin','Sombrín','noche',1],['lunero','Lunero','noche',1],['murcielin','Murcielín','noche',2],['estrellon','Estrellón','noche',3],
  ['golosin','Golosín','dulce',1],['caramelin','Caramelín','dulce',1],['nubepan','Nubepán','dulce',2],['tartolo','Tartolo','dulce',3],
  ['tuercas','Tuercas','metal',1],['imanin','Imanín','metal',1],['robotin','Robotín','metal',2],['cohetin','Cohetín','metal',3]
].map(([id,nombre,tipo,rareza],i)=>({id,nombre,tipo,rareza,n:i+1}));
/* especiales: se ganan en su temporada (ver temporadas.js) */
const CRIATURAS_ESPECIALES = [
  {id:'calabazin', nombre:'Calabazín', tipo:'fuego', temporada:'samain', extra:'calabaza'},
  {id:'castanin', nombre:'Castañín', tipo:'roca', temporada:'magosto', extra:'castana'},
  {id:'copito', nombre:'Copito', tipo:'hielo', temporada:'navidad', extra:'gorro'},
  {id:'mascarin', nombre:'Mascarín', tipo:'dulce', temporada:'entroido', extra:'antifaz'},
  {id:'florinda', nombre:'Florinda', tipo:'planta', temporada:'primavera', extra:'flores'},
  {id:'huevin', nombre:'Huevín', tipo:'dulce', temporada:'pascua', extra:'huevo'},
  {id:'solete', nombre:'Solete', tipo:'rayo', temporada:'verano', extra:'gafas'},
  {id:'hojarasco', nombre:'Hojarasco', tipo:'planta', temporada:'otono', extra:'hojas'},
  {id:'abracin', nombre:'Abracín', tipo:'dulce', temporada:'dereitos', extra:'corazon'},
  {id:'equipin', nombre:'Equipín', tipo:'metal', temporada:'constitucion', extra:'librito'},
  {id:'coronin', nombre:'Coronín', tipo:'rayo', temporada:'reyes', extra:'corona'},
  {id:'tartin', nombre:'Tartín', tipo:'dulce', temporada:'cumple', extra:'gorrofiesta'},
  {id:'palomin', nombre:'Palomín', tipo:'aire', temporada:'paz', extra:'ramita'},
  {id:'cuentin', nombre:'Cuentín', tipo:'noche', temporada:'libroinfantil', extra:'gafitas'},
  {id:'paginin', nombre:'Paginín', tipo:'planta', temporada:'libro', extra:'rosa'},
  {id:'letrino', nombre:'Letriño', tipo:'roca', temporada:'letras', extra:'pluma'},
  {id:'mochilin', nombre:'Mochilín', tipo:'rayo', temporada:'fincurso', extra:'birrete'},
  {id:'chispin', nombre:'Chispín', tipo:'fuego', temporada:'sanxoan', extra:'chispas'},
  {id:'vieirino', nombre:'Vieiriño', tipo:'agua', temporada:'galicia', extra:'vieira'}
].map((c,i)=>({...c, rareza:3, especial:true, n:CRIATURAS.length+i+1}));
/* 24/10/2026: las fiestas nuevas traen su muñeco en contenido.json (temporadas[].criatura: {id, nombre, tipo, cabeza, lado}) */
let _espCache={ts:null, v:CRIATURAS_ESPECIALES};
function especiales(){ const ts=(typeof CONT!=='undefined' && CONT.temporadas)||[]; if(_espCache.ts===ts) return _espCache.v;
  const extra=ts.filter(t=>t.criatura && !CRIATURAS_ESPECIALES.some(c=>c.temporada===t.id)).map((t,i)=>({id:t.criatura.id, nombre:t.criatura.nombre, tipo:t.criatura.tipo, temporada:t.id, cabeza:t.criatura.cabeza, lado:t.criatura.lado, rareza:3, especial:true, n:CRIATURAS.length+CRIATURAS_ESPECIALES.length+i+1}));
  _espCache={ts, v:CRIATURAS_ESPECIALES.concat(extra)}; return _espCache.v; }
const todasCriaturas = () => CRIATURAS.concat(especiales());
const criatura = id => (typeof criaturaForma==='function' ? criaturaForma(id) : todasCriaturas().find(c=>c.id===id));

/* orden en que las gana cada niño: primero las comunes, al final las raras (barajadas) */
function ordenCriaturas(p){ const s=semilla('criaturas-'+p.id); return [1,2,3].flatMap(r=>barajarCon(CRIATURAS.filter(c=>c.rareza===r), s+r)); }
/* 25/10/2026: lo que ya salió en su álbum no se quita aunque cambien las reglas (p. ej. un iPad con una versión antigua
   que dio muñecos con la regla vieja después del 24/10). Eso queda «de regalo» y los muñecos que gane después son nuevos. */
const munecosRegalo = p => { const r=cfgDe(p).munecosRegalo; return Array.isArray(r) ? r.filter(id=>!!criatura(id)) : []; };
/* 8.5 (1/11/2026): evoluciones a elegir. Lo ganado antes del 2/11/2026 se queda como estaba (orden fijo de antes).
   Desde entonces, cada 8 ⭐ toca, por turnos, un muñeco nuevo o una evolución; en la evolución el niño elige qué muñeco
   evoluciona (cfg.evoLog: [{t, id, f}], t = «m<n.º de muñeco>»). Fases: 1 normal, 2 Súper, 3 Mega, 4 Ultra, 5 Giga.
   La 6.ª (Legendario) solo con un gran esfuerzo: cada racha de 7 días seguidos leyendo (desde el 2/11) da una
   «evolución legendaria» (t = «l<n.º>») para un muñeco que ya sea Giga. Todo se calcula de lo hecho y de lo elegido,
   así el iPad y el ordenador dan lo mismo al juntar los datos. */
const CORTE_EVO = new Date('2026-11-02T00:00:00');
const _cacheEvo = {};
function estadoMunecos(p=perfil()){
  const n=munecosHasta(p), nCut=Math.min(n, munecosHasta(p, CORTE_EVO)), reg=munecosRegalo(p), log=Array.isArray(cfgDe(p).evoLog)?cfgDe(p).evoLog:[];
  const legs = typeof eventosRacha==='function' ? eventosRacha(p).filter(e=>+new Date(e.f)>=+CORTE_EVO).length : 0;
  const k=[p.id,n,nCut,reg.join(','),log.map(x=>x.t+':'+x.id).join(','),legs].join('|'); if(_cacheEvo[k]) return _cacheEvo[k];
  const ids=[], regS=new Set(reg);
  for(const id of secuenciaMunecos(p)){ if(ids.length>=nCut) break; if(!regS.has(id)) ids.push(id); }
  reg.forEach(id=>{ if(!ids.includes(id)) ids.push(id); });
  const forma={}, esNormal=new Set(CRIATURAS.map(c=>c.id));
  const poner=id=>{ const [b,f]=String(id).split('@'); if(!esNormal.has(b)) return; forma[b]=Math.max(forma[b]||0, +f||1); };
  ids.forEach(poner);
  const elegido = t => { const e=log.filter(x=>x && x.t===t).sort((a,b)=>String(a.f).localeCompare(String(b.f)))[0]; return e ? e.id : null; };
  const orden=ordenCriaturas(p).map(c=>c.id), pend=[];
  const libres = () => orden.filter(b=>!forma[b]);
  const evolucionables = () => Object.keys(forma).filter(b=>forma[b]<FORMA_MAX_NORMAL);
  const tipoDe = j => { const L=libres().length, E=evolucionables().length; let t=(j-nCut)%2===0?'nuevo':'evo';
    if(t==='nuevo' && !L) t='evo'; if(t==='evo' && !E) t=L?'nuevo':null; return t; };
  for(let j=nCut; j<n; j++){
    const t=tipoDe(j); if(!t) break;
    if(t==='nuevo'){ const b=libres()[0]; ids.push(b); poner(b); }
    else { const tk='m'+j, b=elegido(tk);
      if(b && forma[b] && forma[b]<FORMA_MAX_NORMAL){ const id=b+'@'+(forma[b]+1); ids.push(id); poner(id); } else pend.push({t:tk, tipo:'evo'}); }
  }
  for(let i=0;i<legs;i++){ const tk='l'+i, b=elegido(tk);
    if(b && forma[b]===FORMA_MAX_NORMAL){ const id=b+'@'+FORMA_MAX; ids.push(id); poner(id); } else pend.push({t:tk, tipo:'leg'}); }
  const sig = tipoDe(n);
  const giga=Object.keys(forma).filter(b=>forma[b]===FORMA_MAX_NORMAL);
  /* evoluciones que puede elegir ya (las legendarias solo si tiene algún Giga) */
  const elegibles = pend.filter(x=>x.tipo==='evo' ? evolucionables().length : giga.length);
  return (_cacheEvo[k]={ids, forma, pend, elegibles, sig});
}
const munecosPorRegla = p => { const r=new Set(munecosRegalo(p)); return estadoMunecos(p).ids.filter(id=>!r.has(id)); };
/* lo que toca después: 'nuevo', 'evo' o null si ya los tiene todos */
const siguienteMuneco = p => estadoMunecos(p).sig;
/* fase de cada muñeco (1 a 6) */
const formaMuneco = (p, id) => estadoMunecos(p).forma[id] || 0;
function guardarLoYaVisto(p=perfil()){
  const cfg=cfgDe(p), v=cfg.premiosVistos; if(!v || p.prueba) return false;
  let cambio=false;
  if(Array.isArray(v.criaturas)){
    const tengo=new Set(criaturasDe(p)), esp=new Set(especiales().map(c=>c.id));
    const falta=v.criaturas.filter(id=>!tengo.has(id) && !esp.has(id) && !!criatura(id));
    if(falta.length){ cfg.munecosRegalo=[...munecosRegalo(p), ...falta]; cambio=true; }
  }
  const nJ=typeof JUEGOS!=='undefined'?JUEGOS.length:0, faltaJ=Math.min(nJ,+v.juegos||0) - juegosAbiertos(p);
  if(faltaJ>0){ cfg.juegosRegalo=(+cfg.juegosRegalo||0)+faltaJ; cambio=true; }
  if(cambio) guardarAj();
  return cambio;
}
function criaturasDe(p=perfil()){
  const ids=estadoMunecos(p).ids.slice();
  if(typeof temporadaGanada==='function') especiales().forEach(c=>{ if(temporadaGanada(c.temporada,p)) ids.push(c.id); });
  return ids;
}
const faltanParaCriatura = (p=perfil()) => progresoCada(p, 'estCriatura').falta;

/* dibujo de cada criatura (SVG hecho por el programa a partir de su nombre) */
function criaturaSVG(c, {silueta=false, cls=''}={}){
  const T=TIPOS_CRIATURA[c.tipo]; const r=azar(semilla(c.base||c.id)); const v=Math.floor(r()*4); const forma=silueta?1:(+c.forma||1);
  const [col, clara]= silueta ? ['#C9D3E2','#C9D3E2'] : T.c; const osc = silueta ? '#B7C3D4' : 'rgba(0,0,0,.18)';
  const cuerpo = [`<ellipse cx="60" cy="74" rx="34" ry="31" fill="${col}"/>`, `<path d="M60 36c22 0 34 22 34 44 0 16-15 26-34 26S26 96 26 80c0-22 12-44 34-44z" fill="${col}"/>`,
    `<ellipse cx="60" cy="72" rx="29" ry="36" fill="${col}"/>`, `<rect x="24" y="44" width="72" height="62" rx="30" fill="${col}"/>`][v];
  const tipoDeco = {
    fuego:`<path d="M60 14c8 10 14 16 10 26 6-4 6-10 6-10 6 10 0 22-16 22s-20-12-14-22c2 6 6 8 6 8-4-10 0-16 8-24z" fill="${silueta?col:'#FFB020'}"/><path d="M60 30c4 6 6 10 3 14-1 3-6 3-7 0-2-4 1-8 4-14z" fill="${silueta?col:'#FFE38A'}"/>`,
    agua:`<path d="M48 44c6-14 18-20 26-22-4 8-4 16 0 24z" fill="${silueta?col:'#1C7CC0'}"/><path d="M98 92c8-2 12 6 6 12-3 3-9 1-9-4 0-3 1-6 3-8z" fill="${silueta?col:'#7CC8FF'}"/>`,
    planta:`<path d="M60 42c-2-12-12-20-24-18 2 12 12 18 24 18z" fill="${silueta?col:'#1E9150'}"/><path d="M60 42c2-14 12-22 26-20-2 14-14 20-26 20z" fill="${silueta?col:'#3CCB78'}"/><path d="M60 42v-6" stroke="${silueta?col:'#1E9150'}" stroke-width="3"/>`,
    rayo:`<path d="M34 50l-8-26 18 16z" fill="${silueta?col:'#E0A800'}"/><path d="M86 50l8-26-18 16z" fill="${silueta?col:'#E0A800'}"/><path d="M94 84l12-6-6 10 10-2-14 14 4-10-8 2z" fill="${silueta?col:'#FFB800'}"/>`,
    roca:`<circle cx="44" cy="86" r="5" fill="${osc}"/><circle cx="80" cy="66" r="4" fill="${osc}"/><circle cx="74" cy="92" r="3" fill="${osc}"/><path d="M50 40l6-12 6 12z M62 40l8-10 4 12z" fill="${silueta?col:'#7A5C4A'}"/>`,
    aire:`<ellipse cx="22" cy="70" rx="10" ry="18" fill="${silueta?col:'#FFFFFF'}" transform="rotate(-20 22 70)"/><ellipse cx="98" cy="70" rx="10" ry="18" fill="${silueta?col:'#FFFFFF'}" transform="rotate(20 98 70)"/><path d="M50 40c4-8 16-8 20 0" stroke="${silueta?col:'#FFFFFF'}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    hielo:`<path d="M42 46l4-18 6 16z M56 42l4-22 6 22z M70 44l6-16 4 18z" fill="${silueta?col:'#E6FBFF'}" stroke="${silueta?col:'#9BE3F5'}" stroke-width="1.5"/>`,
    noche:`<path d="M36 52l-6-28 20 18z" fill="${silueta?col:'#4E3FB8'}"/><path d="M84 52l6-28-20 18z" fill="${silueta?col:'#4E3FB8'}"/><path d="M66 90a8 8 0 1 1-6-12 6 6 0 0 0 6 12z" fill="${silueta?col:'#FFE680'}"/>`,
    dulce:`<circle cx="60" cy="34" r="7" fill="${silueta?col:'#E5484D'}"/><path d="M60 27c2-6 6-8 10-8" stroke="${silueta?col:'#2FB36B'}" stroke-width="2" fill="none"/>${silueta?'':'<rect x="42" y="60" width="6" height="2.5" rx="1" fill="#FFD166" transform="rotate(30 45 61)"/><rect x="74" y="58" width="6" height="2.5" rx="1" fill="#6FD3FF" transform="rotate(-20 77 59)"/><rect x="50" y="96" width="6" height="2.5" rx="1" fill="#9B8CF5"/>'}`,
    metal:`<path d="M60 40V24" stroke="${silueta?col:'#5F6E80'}" stroke-width="3"/><circle cx="60" cy="22" r="5" fill="${silueta?col:'#E5484D'}"/><circle cx="34" cy="74" r="3.5" fill="${osc}"/><circle cx="86" cy="74" r="3.5" fill="${osc}"/>`
  }[c.tipo]||'';
  const extra = silueta ? '' : ({
    calabaza:'<path d="M40 40c0-10 40-10 40 0 0 8-40 8-40 0z" fill="#FF8A1F"/><path d="M58 30h4v-8h-4z" fill="#2E7D32"/>',
    castana:'<path d="M38 44c4-16 40-16 44 0z" fill="#7A4A2A"/><path d="M40 44h40" stroke="#5A3418" stroke-width="3"/>',
    gorro:'<path d="M36 46c4-18 30-26 48-10l-48 10z" fill="#E5484D"/><circle cx="86" cy="34" r="6" fill="#fff"/><rect x="34" y="42" width="52" height="8" rx="4" fill="#fff"/>',
    antifaz:'<path d="M34 62c8-8 20-6 26 0 6-6 18-8 26 0-2 10-14 12-20 6h-12c-6 6-18 4-20-6z" fill="#8B5CF6" opacity=".85"/>',
    flores:'<circle cx="42" cy="42" r="6" fill="#FF7FB5"/><circle cx="60" cy="36" r="6" fill="#FFD166"/><circle cx="78" cy="42" r="6" fill="#9B8CF5"/>',
    huevo:'<path d="M30 92c4 14 56 14 60 0l-8 6-8-6-8 6-8-6-8 6-8-6-8 6z" fill="#FFF3D6" stroke="#E9C46A" stroke-width="1.5"/>',
    gafas:'<rect x="38" y="58" width="18" height="12" rx="5" fill="#1F2937"/><rect x="64" y="58" width="18" height="12" rx="5" fill="#1F2937"/><path d="M56 63h8" stroke="#1F2937" stroke-width="3"/>',
    hojas:'<path d="M40 44c-8-8-6-18 4-18 0 8 2 12-4 18z" fill="#E67E22"/><path d="M80 44c8-8 6-18-4-18 0 8-2 12 4 18z" fill="#C0392B"/><path d="M60 38c-6-10 0-18 8-16-2 8-2 12-8 16z" fill="#F1C40F"/>',
    corazon:'<path d="M60 98c-10-7-14-11-14-16a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-4 9-14 16z" fill="#E5484D"/>',
    librito:'<rect x="46" y="84" width="28" height="18" rx="2" fill="#2563EB"/><path d="M60 84v18" stroke="#fff" stroke-width="2"/><path d="M49 89h8M49 94h8M63 89h8M63 94h8" stroke="#BFDBFE" stroke-width="1.5"/>',
    corona:'<path d="M40 44l4-16 8 9 8-12 8 12 8-9 4 16z" fill="#F5B301" stroke="#B7791F" stroke-width="1.5"/><circle cx="60" cy="27" r="2.5" fill="#E5484D"/><circle cx="46" cy="38" r="2" fill="#1E7BF2"/><circle cx="74" cy="38" r="2" fill="#2FB36B"/>',
    gorrofiesta:'<path d="M48 44l12-28 12 28z" fill="#EC4899"/><path d="M52 36h16M55 28h10" stroke="#FFD166" stroke-width="3"/><circle cx="60" cy="16" r="4" fill="#FFD166"/>',
    ramita:'<path d="M78 72c10-6 18-6 24-2" stroke="#4D7C0F" stroke-width="2.5" fill="none"/><ellipse cx="86" cy="65" rx="4.5" ry="2.2" fill="#65A30D" transform="rotate(-30 86 65)"/><ellipse cx="94" cy="65" rx="4.5" ry="2.2" fill="#65A30D" transform="rotate(20 94 65)"/><ellipse cx="100" cy="68" rx="4.5" ry="2.2" fill="#65A30D"/>',
    gafitas:'<circle cx="46" cy="64" r="8.5" fill="none" stroke="#1F2937" stroke-width="2.5"/><circle cx="74" cy="64" r="8.5" fill="none" stroke="#1F2937" stroke-width="2.5"/><path d="M54.5 64h11" stroke="#1F2937" stroke-width="2.5"/>',
    rosa:'<path d="M84 51l3 12" stroke="#15803D" stroke-width="2"/><circle cx="84" cy="44" r="7" fill="#DC2626"/><path d="M80 44a4 4 0 0 1 8 0M82 41a2 2 0 0 1 4 0" stroke="#7F1D1D" stroke-width="1.5" fill="none"/>',
    pluma:'<path d="M82 54C88 36 97 25 104 20c-2 11-8 23-19 34z" fill="#F8FAFC" stroke="#0284C7" stroke-width="1.5"/><path d="M84 52l14-26" stroke="#0284C7" stroke-width="1"/>',
    birrete:'<path d="M34 36l26-10 26 10-26 10z" fill="#1F2937"/><rect x="47" y="38" width="26" height="8" fill="#1F2937"/><path d="M84 36v12" stroke="#F5B301" stroke-width="2"/><circle cx="84" cy="49" r="2.2" fill="#F5B301"/>',
    chispas:'<path d="M22 40l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#FFD166"/><path d="M96 28l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#FF9F43"/><circle cx="100" cy="56" r="2.5" fill="#FFD166"/>',
    vieira:'<path d="M48 98a12 12 0 0 1 24 0z" fill="#FDE68A" stroke="#B45309" stroke-width="1.5"/><path d="M60 86v12M54 88l2.5 10M66 88l-2.5 10" stroke="#B45309" stroke-width="1"/>'
  })[c.extra]||'';
  const emoAdorno = silueta ? '' : (c.cabeza?`<text x="60" y="38" text-anchor="middle" font-size="28">${c.cabeza}</text>`:'') + (c.lado?`<text x="98" y="104" text-anchor="middle" font-size="22">${c.lado}</text>`:'');
  const ojosY = v===3 ? 66 : 64; const sep = v===2 ? 12 : 14;
  const cara = silueta ? `<text x="60" y="84" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="Nunito,system-ui">?</text>` : `
    <ellipse cx="60" cy="88" rx="${v===2?18:22}" ry="15" fill="${clara}"/>
    <circle cx="${60-sep}" cy="${ojosY}" r="9" fill="#fff"/><circle cx="${60+sep}" cy="${ojosY}" r="9" fill="#fff"/>
    <circle cx="${60-sep+1}" cy="${ojosY+1}" r="5" fill="#1F2937"/><circle cx="${60+sep+1}" cy="${ojosY+1}" r="5" fill="#1F2937"/>
    <circle cx="${60-sep+3}" cy="${ojosY-2}" r="1.8" fill="#fff"/><circle cx="${60+sep+3}" cy="${ojosY-2}" r="1.8" fill="#fff"/>
    <circle cx="${60-sep-8}" cy="${ojosY+12}" r="4" fill="#FF8FA3" opacity=".7"/><circle cx="${60+sep+8}" cy="${ojosY+12}" r="4" fill="#FF8FA3" opacity=".7"/>
    <path d="M52 80q8 ${v===1?9:7} 16 0" stroke="#1F2937" stroke-width="2.6" fill="none" stroke-linecap="round"/>${v===0?'<rect x="58" y="81" width="4" height="4" rx="1" fill="#fff"/>':''}`;
  const brillo = (!silueta && c.rareza===3) ? '<path d="M14 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z M104 18l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="#FFC83D"/>' : '';
  const pies = `<ellipse cx="45" cy="106" rx="9" ry="5" fill="${silueta?col:osc}"/><ellipse cx="75" cy="106" rx="9" ry="5" fill="${silueta?col:osc}"/>`;
  const tono = silueta ? '' : ` style="filter:hue-rotate(${Math.round((r()-.5)*36)}deg) saturate(${(1+(c.rareza-1)*.12).toFixed(2)}) brightness(${(1.06-(c.rareza-1)*.05).toFixed(2)})"`;
  /* evoluciones: cada fase añade algo que se ve (24/10/2026 y 8.5, 1/11/2026)
     2 Súper: aura y alas · 3 Mega: corona y estrellas · 4 Ultra: rayos dorados · 5 Giga: anillo doble y diamante · 6 Legendario: arcoíris y brillo */
  const aura = forma>1 ? `<circle cx="60" cy="68" r="${forma>=3?57:52}" fill="${clara}" opacity=".75"/><circle cx="60" cy="68" r="${forma>=3?57:52}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="${forma>=3?'2 5':'6 6'}" opacity=".8"/>` : '';
  const alas = forma>1 ? `<path d="M28 70C10 58 6 40 12 30c8 10 14 22 22 30z" fill="${col}" opacity=".85"/><path d="M92 70c18-12 22-30 16-40-8 10-14 22-22 30z" fill="${col}" opacity=".85"/>` : '';
  const mega = forma>=3 ? `<path d="M44 34l4-14 7 8 5-12 5 12 7-8 4 14z" fill="#FFC83D" stroke="#B7791F" stroke-width="1.4"/><circle cx="60" cy="18" r="2.6" fill="#E5484D"/><path d="M10 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M108 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M100 12l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#FFC83D"/>` : '';
  const rayos = forma>=4 ? `<g fill="#FFD25A" opacity=".9">${[0,30,60,90,120,150,180,210,240,270,300,330].map(g=>`<path d="M60 68L57 2h6z" transform="rotate(${g} 60 68)"/>`).join('')}</g>` : '';
  const giga = forma>=5 ? `<circle cx="60" cy="68" r="59" fill="none" stroke="#F5B301" stroke-width="2.5"/><circle cx="60" cy="68" r="54" fill="none" stroke="#F5B301" stroke-width="1.2" opacity=".8"/>` : '';
  const gema = forma>=5 ? `<path d="M60 8l7 8-7 10-7-10z" fill="#3BA7FF" stroke="#1F5FA8" stroke-width="1.2"/><path d="M56 13h8" stroke="#E6F4FF" stroke-width="1.2"/>` : '';
  const gid='lg'+String(c.base||c.id).replace(/[^a-z0-9]/gi,'');
  const leyenda = forma>=6 ? `<defs><radialGradient id="${gid}"><stop offset="30%" stop-color="#fff" stop-opacity="0"/><stop offset="55%" stop-color="#FF7AB6"/><stop offset="68%" stop-color="#FFD25A"/><stop offset="80%" stop-color="#5BE3A6"/><stop offset="92%" stop-color="#5AB8FF"/><stop offset="100%" stop-color="#A78BFA"/></radialGradient></defs><circle cx="60" cy="66" r="62" fill="url(#${gid})" opacity=".7"/>` : '';
  return `<svg class="criatura ${cls}${forma>1?' forma'+forma:''}" viewBox="0 0 120 120" aria-hidden="true"${tono}>${aura}${leyenda}${rayos}${giga}${brillo}${alas}${pies}${tipoDeco}${cuerpo}${cara}${extra}${emoAdorno}${mega}${gema}</svg>`;
}

/* ---------------- juegos que se abren ---------------- */
const juegosAbiertos = (p=perfil()) => typeof JUEGOS==='undefined' ? 0 : Math.min(JUEGOS.length, juegosHasta(p) + Math.max(0, +cfgDe(p).juegosRegalo||0));
const faltanParaJuego = (p=perfil()) => { if(typeof JUEGOS!=='undefined' && juegosAbiertos(p)>=JUEGOS.length) return null; return progresoCada(p, 'estJuego').falta; };

/* ---------------- tareas atrasadas ---------------- */
function atrasadasDe(p=perfil()){
  const P=planDe(p), c=leidasDe(p.id), hoy=diaHoyDe(p), out=[];
  for(let d=hoy-1; d>=1; d--){ const h=P.dias[d]; if(h && !c[h.id]) out.push({dia:d, h}); }
  return out;
}
function atrasadasHTML(){
  const at=atrasadasDe(); if(!at.length) return '';
  return `<div class="card atrasadas"><span class="emo-g">⏰</span><div class="tx"><b>${at.length===1?'Tienes 1 historia atrasada':'Tienes '+at.length+' historias atrasadas'}</b><span class="nota">Son de días que ya pasaron. ¡Vamos a por ellas!</span>
    <div class="lista-atr">${at.slice(0,3).map(a=>`<button class="btn btn-mini" type="button" data-atr="${a.h.id}"><span class="mini-ft">${imgHTML(a.h.portada)}</span>Día ${a.dia} · ${esc(conNombre(a.h.titulo))}</button>`).join('')}${at.length>3?`<button class="btn btn-mini" type="button" data-ir="calendario">Ver las ${at.length}</button>`:''}</div></div></div>`;
}
function activarAtrasadas(raiz){
  $$('[data-atr]', raiz).forEach(b=>b.onclick=()=>empezarHistoria(historia(b.dataset.atr)));
  const at=atrasadasDe(); if(!at.length) return;
  const cfg=cfgDe(perfil()), hoy=claveDia(new Date());
  if(cfg.recordatorio!==hoy){ cfg.recordatorio=hoy; guardarAj();
    setTimeout(()=>{ if(actual==='inicio') decir(`${nombre()}, tienes ${at.length===1?'una historia atrasada':at.length+' historias atrasadas'}. ¡Vamos a hacerla${at.length===1?'':'s'}!`); }, 900); }
}

/* ---------------- barra de premios en Inicio ---------------- */
function premiosHTML(){
  if(typeof estrellasHTML==='function') return estrellasHTML();
  const p=perfil(), cfg=premiosCfg(); const fc=faltanParaCriatura(p), fj=faltanParaJuego(p);
  const pc=Math.round(100*(cfg.criatura-fc)/cfg.criatura), pj = fj==null ? 100 : Math.round(100*(cfg.juego-fj)/cfg.juego);
  return `<div class="card premios"><div class="premio" data-ir="criaturas"><span class="emo-g">🐾</span><div class="tx"><b>Próxima criatura</b><span class="nota">${fc===1?'¡Te falta 1 actividad!':'Te faltan '+fc+' actividades'}</span><span class="barra-t"><i style="width:${pc}%;background:#8B5CF6"></i></span></div></div>
    <div class="premio" data-ir="juegos"><span class="emo-g">🎮</span><div class="tx"><b>${fj==null?'¡Tienes todos los juegos!':'Próximo juego'}</b><span class="nota">${fj==null?'Juega un ratito cuando acabes.':fj===1?'¡Te falta 1 actividad!':'Te faltan '+fj+' actividades'}</span><span class="barra-t"><i style="width:${pj}%;background:#F5A300"></i></span></div></div></div>`;
}

/* ---------------- celebrar lo nuevo ---------------- */
function comprobarPremios(){
  try{ guardarLoYaVisto(perfil()); }catch(e){}
  // las pruebas automáticas antiguas no esperan este aviso
  if((typeof EST!=='undefined' && EST && EST.sinPremiosAuto)){ return; } try{ if(localStorage.getItem('leeleejgSinPremios')) return; }catch(e){}
  const p=perfil(); const cfg=cfgDe(p); const vistos=cfg.premiosVistos || null;
  if(vistos && !p.prueba){ const ev=estadoMunecos(p).elegibles[0]; if(ev && evoPospuesta!==ev.t){ elegirEvolucion(p); return; } }
  const tengo=criaturasDe(p), juegos=juegosAbiertos(p);
  const primera=!vistos;   // primera vez: se le regala todo lo que ya se ha ganado con lo leído hasta ahora
  const v=vistos||{criaturas:[], juegos:1};
  const nuevas=tengo.filter(id=>!v.criaturas.includes(id)).map(criatura).filter(Boolean).reverse();   // lo más nuevo primero
  const juegoNuevo = juegos>v.juegos && typeof JUEGOS!=='undefined' ? JUEGOS[juegos-1] : null; const masJuegos=juegos-v.juegos;
  avisarTele(p);
  const so=sobresDe(p), sobreNuevo = so.activo && v.sobres!=null && so.ganados>v.sobres;
  if(so.activo && v.sobres==null && vistos){ cfg.premiosVistos={...v, sobres:so.ganados}; guardarAj(); }
  if(sobreNuevo && !nuevas.length && !juegoNuevo){ cfg.premiosVistos={...v, sobres:so.ganados}; guardarAj();
    const d=dialogo({titulo:'¡Un sobre de cartas!', html:`<div class="nuevo-juego"><span class="emo-g">🎴</span><div><b>¡Has ganado un sobre de cartas de verdad!</b><span class="nota">Pídeselo a papá o a mamá.</span></div></div>`, cls:'dlg-premio', botones:[{t:'¡Genial!', cls:'btn-p'}]});
    sonido('cromo'); confeti(d.el.querySelector('.dialogo')||document.body); decir(`¡${nombre()}, has ganado un sobre de cartas! Pídeselo a papá o a mamá.`); return; }
  if(!nuevas.length && !juegoNuevo) return;
  cfg.premiosVistos={criaturas:tengo, juegos, ...(so.activo?{sobres:so.ganados}:{})}; guardarAj();
  const html = (primera?`<p class="sub" style="margin-bottom:6px">¡Por todo lo que ya has leído${nuevas.length?`, tienes ${nuevas.length===1?'una criatura':nuevas.length+' criaturas'}`:''}${masJuegos>0?` y ${masJuegos===1?'un juego nuevo':masJuegos+' juegos nuevos'}`:''}!</p>`:'') + (nuevas.length===1 && nuevas[0].forma>1 ? `<div class="cri-formas evo-antes">${[criatura(nuevas[0].forma>2?nuevas[0].base+'@'+(nuevas[0].forma-1):nuevas[0].base), nuevas[0]].map((c,i)=>`<div class="cri-carta ${i?'rara':''}${c.forma>=6?' leyenda':''}">${criaturaSVG(c)}<b>${esc(c.nombre)}</b>${estrellasForma(c.forma||1)}</div>`).join('<span class="flecha-evo">➜</span>')}</div>`
    : nuevas.length?`<div class="nuevas-cri">${nuevas.slice(0,3).map(c=>`<div class="cri-carta ${c.rareza===3||c.forma>=3?'rara':''}${c.forma>=6?' leyenda':''}">${criaturaSVG(c)}<b>${esc(c.nombre)}</b><span class="nota">${TIPOS_CRIATURA[c.tipo].emo} ${TIPOS_CRIATURA[c.tipo].n}${c.especial?' · ¡especial!':''}</span></div>`).join('')}</div>${nuevas.length>3?`<p class="nota">…y ${nuevas.length-3} más en tu álbum.</p>`:''}`:'')
    + (sobreNuevo?`<div class="nuevo-juego"><span class="emo-g">🎴</span><div><b>¡Y un sobre de cartas de verdad!</b><span class="nota">Pídeselo a papá o a mamá.</span></div></div>`:'')
    + (juegoNuevo?`<div class="nuevo-juego"><span class="emo-g">${juegoNuevo.emo}</span><div><b>${masJuegos>1?`¡${masJuegos} juegos nuevos!`:`¡Nuevo juego: ${esc(juegoNuevo.nombre)}!`}</b><span class="nota">Lo tienes en Juegos.</span></div></div>`:'');
  const soloEvo = nuevas.length && nuevas.every(c=>c.forma>1);
  const nomBase = c => (criatura(c.base||c.id)||c).nombre;
  const d=dialogo({titulo: primera ? `¡Sorpresa, ${esc(nombre())}!` : soloEvo ? (nuevas.length===1?`¡${esc(nomBase(nuevas[0]))} ha evolucionado!`:'¡Evoluciones!') : nuevas.length ? (nuevas.length===1?'¡Nuevo muñeco!':'¡Nuevos muñecos!') : '¡Nuevo juego!', html, cls:'dlg-premio',
    botones:[...(nuevas.length?[{t:'Ver mi álbum de muñecos', cls:'btn-p', fn:()=>ir('criaturas')}]:[]), ...(juegoNuevo?[{t:'Ir a los juegos', cls:nuevas.length?'btn':'btn-p', fn:()=>ir('juegos')}]:[]), {t:'¡Genial!', cls:'btn'}]});
  sonido('cromo'); confeti(d.el.querySelector('.dialogo')||document.body);
  if(primera) decir(`¡Sorpresa, ${nombre()}! Por todo lo que ya has leído tienes premios: criaturas y juegos.`); else
  decir(nuevas.length ? (soloEvo && nuevas.length===1 ? `¡Mira! ${nomBase(nuevas[0])} ha evolucionado. ¡Ahora es ${nuevas[0].nombre}!` : `¡Has conseguido ${nuevas.length===1?'a '+nuevas[0].nombre:nuevas.length+' muñecos nuevos'}!`) + (juegoNuevo?' ¡Y un juego nuevo!':'') : `¡Nuevo juego: ${juegoNuevo.nombre}!`);
}

/* ---------------- elegir qué muñeco evoluciona (8.5) ---------------- */
let evoPospuesta=null;   // si cierra la ventana sin elegir, no se le vuelve a preguntar hasta la próxima vez que abra el programa
/* estrellas de fase debajo del muñeco: ★ por cada fase que tiene (de 6); la 6.ª, de arcoíris */
const estrellasForma = f => `<span class="fases" aria-label="Fase ${f} de ${FORMA_MAX}">${Array.from({length:FORMA_MAX},(_,i)=>`<i class="${i<f?'si':''}${i===FORMA_MAX-1?' ley':''}">★</i>`).join('')}</span>`;
function elegirEvolucion(p=perfil()){
  const st=estadoMunecos(p), tk=st.elegibles[0]; if(!tk) return;
  const leg=tk.tipo==='leg';
  const cands=CRIATURAS.filter(c=>leg ? st.forma[c.id]===FORMA_MAX_NORMAL : st.forma[c.id] && st.forma[c.id]<FORMA_MAX_NORMAL)
    .sort((x,y)=>(st.forma[y.id]-st.forma[x.id]) || (x.n-y.n));
  const ahora = c => criatura(st.forma[c.id]>1 ? c.id+'@'+st.forma[c.id] : c.id);
  const luego = c => criatura(c.id+'@'+(st.forma[c.id]+1));
  const d=dialogo({titulo: leg ? '🌈 ¡Evolución LEGENDARIA!' : '✨ ¡Toca una evolución!', cls:'dlg-premio dlg-evo',
    html:`<p class="sub">${leg?'Por leer 7 días seguidos, uno de tus muñecos Giga puede ser <b>Legendario</b>. ¿Cuál eliges?':'¿Qué muñeco quieres que evolucione? Tócalo.'}</p>
      <div class="evo-elige">${cands.map(c=>{ const a=ahora(c); return `<button type="button" class="cri-hueco tengo${a.forma>=3?' rara':''}" data-evo="${c.id}">${criaturaSVG(a)}<b>${esc(a.nombre)}</b>${estrellasForma(a.forma||1)}<span class="nota">➜ ${esc(luego(c).nombre)}</span></button>`; }).join('')}</div>`,
    alCerrar:()=>{ evoPospuesta=tk.t; setTimeout(comprobarPremios, 50); }});
  decir(leg ? `¡${nombre()}, por leer siete días seguidos tienes una evolución legendaria! Elige qué muñeco Giga quieres que sea legendario.` : `¡${nombre()}, toca una evolución! Elige qué muñeco quieres que evolucione.`);
  sonido('cromo');
  $$('[data-evo]', d.el).forEach(b=>b.onclick=()=>{
    const c=CRIATURAS.find(x=>x.id===b.dataset.evo), a=ahora(c), n=luego(c);
    d.cerrar();
    const d2=dialogo({titulo:`¿${esc(a.nombre)}?`, cls:'dlg-premio', html:`<div class="cri-formas">${[a,n].map((x,i)=>`<div class="cri-carta ${i?'rara':''}${x.forma>=6?' leyenda':''}">${criaturaSVG(x)}<b>${esc(x.nombre)}</b>${estrellasForma(x.forma||1)}</div>`).join('<span class="flecha-evo">➜</span>')}</div><p class="sub">${esc(a.nombre)} se convertirá en <b>${esc(n.nombre)}</b>.</p>`,
      botones:[{t:'¡Sí, este!', cls:'btn-p', fn:()=>{ const cfg=cfgDe(p); cfg.evoLog=(Array.isArray(cfg.evoLog)?cfg.evoLog:[]).concat([{t:tk.t, id:c.id, f:new Date().toISOString()}]).slice(-500); guardarAj(); evoPospuesta=null; comprobarPremios(); if(actual==='criaturas') PANT.criaturas.pintar(); }},
               {t:'Elegir otro', cls:'btn', fn:()=>elegirEvolucion(p)}],
      alCerrar:()=>{ evoPospuesta=tk.t; }});
    decir(`¿Quieres que ${a.nombre} se convierta en ${n.nombre}?`);
  });
}
function evoPendienteHTML(p=perfil()){
  if(p.prueba) return ''; const st=estadoMunecos(p), el=st.elegibles.length, legGuard=st.pend.filter(x=>x.tipo==='leg').length - st.elegibles.filter(x=>x.tipo==='leg').length;
  return (el ? `<button type="button" class="card premio evo-pend" data-elegir-evo><span class="emo-g">✨</span><span class="tx"><b>${el===1?'¡Tienes una evolución por elegir!':`¡Tienes ${el} evoluciones por elegir!`}</b><span class="nota">Toca aquí y elige qué muñeco evoluciona.</span></span><span class="btn btn-p">Elegir</span></button>` : '')
    + (legGuard>0 ? `<div class="card premio evo-pend leg"><span class="emo-g">🌈</span><span class="tx"><b>${legGuard===1?'Tienes una evolución Legendaria guardada':`Tienes ${legGuard} evoluciones Legendarias guardadas`}</b><span class="nota">Cuando un muñeco llegue a Giga, podrás hacerlo Legendario.</span></span></div>` : '');
}
document.addEventListener('click', e=>{ if(e.target.closest('[data-elegir-evo]')){ evoPospuesta=null; elegirEvolucion(); } });

/* ---------------- álbum de criaturas ---------------- */
definir('criaturas', {nav:'cromos', pintar(){
  try{ guardarLoYaVisto(perfil()); }catch(e){}
  const p=perfil(), tengo=new Set(criaturasDe(p)), st=estadoMunecos(p); const base=CRIATURAS.filter(c=>tengo.has(c.id)).length; const fc=faltanParaCriatura(p), kc=Math.max(1,+premiosCfg().estCriatura);
  const evos=CRIATURAS.reduce((a,c)=>a+Math.max(0,(st.forma[c.id]||1)-1),0), totEvos=CRIATURAS.length*(FORMA_MAX-1), leyendas=CRIATURAS.filter(c=>st.forma[c.id]>=FORMA_MAX).length;
  const formaDe = c => st.forma[c.id] || 1;
  $('#s-criaturas').innerHTML = `${albumTabsHTML('criaturas')}
  <div class="album-cab"><div><h1 class="tit">Álbum de muñecos</h1><p class="sub">Cada ${kc} ⭐ ganas un muñeco nuevo o una evolución, y <b>tú eliges</b> qué muñeco evoluciona.</p></div>
    <div class="contador">🐾<div><b>${base} de ${CRIATURAS.length}</b><br><span>${evos} ${evos===1?'evolución':'evoluciones'} de ${totEvos}${leyendas?` · ${leyendas} 🌈`:''}</span></div></div></div>
  ${evoPendienteHTML(p)}
  <div class="card fases-explica"><b>Las fases</b><span class="fases-lista">${[1,2,3,4,5,6].map(f=>`<span><i class="f${f}">${'★'.repeat(f)}</i>${f===1?'Normal':FORMAS[f].n}</span>`).join('')}</span><span class="nota">Legendario: lee 7 días seguidos y elige uno de tus muñecos Giga.</span></div>
  <div class="card album-prog"><span class="emo-g">🎁</span><div class="tx"><b>${fc===1?'¡Te falta 1 ⭐ para el próximo!':'Te faltan '+estTxt(fc)+' ⭐ para el próximo'}${st.sig==='evo'?' (¡será una evolución!)':st.sig==='nuevo'?' (¡un muñeco nuevo!)':''}</b><span class="barra-t"><i style="width:${Math.round(100*(kc-fc)/kc)}%;background:#8B5CF6"></i></span></div></div>
  <div class="cri-grid">${CRIATURAS.map(c=>tengo.has(c.id)
    ? (()=>{ const f=formaDe(c), cf=criatura(f>1?c.id+'@'+f:c.id); return `<button type="button" class="cri-hueco tengo ${c.rareza===3||f>=3?'rara':''}${f>=6?' leyenda':''}" data-cri="${c.id}"><span class="num">${c.n}</span>${criaturaSVG(cf)}<b>${esc(cf.nombre)}</b>${estrellasForma(f)}</button>`; })()
    : `<div class="cri-hueco"><span class="num">${c.n}</span>${criaturaSVG(c,{silueta:true})}<b class="nota">¿?</b></div>`).join('')}</div>
  <h2 class="sub-album">Muñecos especiales de fiesta</h2><p class="nota">Solo se consiguen en su fiesta: lee las historias especiales de esos días.</p>
  <div class="cri-grid">${especiales().map(c=>tengo.has(c.id)
    ? `<button type="button" class="cri-hueco tengo rara" data-cri="${c.id}"><span class="num">★</span>${criaturaSVG(c)}<b>${esc(c.nombre)}</b></button>`
    : `<div class="cri-hueco esp"><span class="num">★</span>${criaturaSVG(c,{silueta:true})}<b class="nota">${esc(typeof nombreTemporada==='function'?nombreTemporada(c.temporada):'')}</b></div>`).join('')}</div>`;
  activarAlbumTabs();
  $$('#s-criaturas [data-cri]').forEach(b=>b.onclick=()=>{ const c=criatura(b.dataset.cri), T=TIPOS_CRIATURA[c.tipo], f=c.especial?1:formaDe(c);
    const fs=Array.from({length:f},(_,i)=>criatura(i?c.id+'@'+(i+1):c.id)); const ult=fs[fs.length-1];
    const falta = c.especial ? '' : f<FORMA_MAX_NORMAL ? `<p class="nota">Cuando evolucione será <b>${esc(nombreForma(c.nombre,f+1))}</b>.</p>` : f===FORMA_MAX_NORMAL ? `<p class="nota">Para ser <b>${esc(nombreForma(c.nombre,FORMA_MAX))}</b>: lee 7 días seguidos.</p>` : '<p class="nota">🌈 ¡Es Legendario! Ya tiene todas sus fases.</p>';
    dialogo({cls:'dlg-premio dlg-fases', html:`<div class="cri-formas">${fs.map(x=>`<div class="cri-carta ${c.rareza===3||(x.forma||1)>=3?'rara':''}${(x.forma||1)>=6?' leyenda':''}">${criaturaSVG(x)}<b>${esc(x.nombre)}</b></div>`).join('<span class="flecha-evo">➜</span>')}</div>${c.especial?'':estrellasForma(f)}<span class="nota">${T.emo} Tipo ${T.n} · ${'★'.repeat(c.rareza)}</span><p class="nota">${esc(T.frase)}</p>${falta}`, botones:[{t:'Cerrar', cls:'btn-p'}]});
    decir(`${ult.nombre}. Tipo ${T.n.toLowerCase()}. ${T.frase}`); });
}});
/* ---------------- 8.5.1 · todas sus evoluciones juntas (pedido por José Luis: «que pudiera ver todos sus cromos con sus
   evoluciones»): cada muñeco con sus 6 fases (las que tiene en color y las que le faltan en gris) y cada cromo con sus marcos ---------------- */
definir('evoluciones', {nav:'cromos', pintar(){
  const p=perfil(), st=estadoMunecos(p), tengo=CRIATURAS.filter(c=>st.forma[c.id]).sort((x,y)=>(st.forma[y.id]-st.forma[x.id])||(x.n-y.n));
  const faltan=CRIATURAS.length-tengo.length;
  const fila = c => { const f=st.forma[c.id];
    return `<div class="evo-fila${f>=FORMA_MAX?' leyenda':''}"><div class="evo-cab"><b>${esc(criatura(f>1?c.id+'@'+f:c.id).nombre)}</b>${estrellasForma(f)}<span class="nota">${f>=FORMA_MAX?'🌈 ¡Todas sus fases!':f===FORMA_MAX_NORMAL?'Le falta Legendario: lee 7 días seguidos':`Le ${FORMA_MAX-f===1?'falta 1 fase':'faltan '+(FORMA_MAX-f)+' fases'}`}</span></div>
      <div class="evo-pasos">${Array.from({length:FORMA_MAX},(_,i)=>{ const x=criatura(i?c.id+'@'+(i+1):c.id), si=i<f;
        return `<div class="evo-paso${si?' si':' no'}${i===f?' prox':''}">${criaturaSVG(x)}<span>${si?esc(i?FORMAS[i+1].n:'Normal'):'🔒 '+esc(i?FORMAS[i+1].n:'Normal')}</span></div>`; }).join('')}</div></div>`; };
  const ids=Object.keys(cromosDe(p)).filter(id=>historia(id)&&!esComp(id));
  const cr=ids.map(id=>({h:historia(id), m:marcoDe(p,id)})).sort((a,b)=>(b.m-a.m)||String(conNombre(a.h.titulo)).localeCompare(conNombre(b.h.titulo)));
  const conMarco=cr.filter(x=>x.m>0).length;
  $('#s-evoluciones').innerHTML = `${albumTabsHTML('evoluciones')}
  <div class="album-cab"><div><h1 class="tit">Mis evoluciones</h1><p class="sub">Todos tus muñecos con sus fases y todos tus cromos con sus marcos.</p></div>
    <div class="contador">✨<div><b>${tengo.length} muñecos</b><br><span>${cr.length} cromos · ${conMarco} con marco</span></div></div></div>
  ${evoPendienteHTML(p)}
  <h2 class="sub-album">🐾 Mis muñecos y sus fases</h2>
  ${tengo.length ? `<div class="evo-lista">${tengo.map(fila).join('')}</div>` : '<p class="nota">Todavía no tienes muñecos. ¡Cada 8 ⭐ ganas uno!</p>'}
  ${faltan>0 ? `<p class="nota">Y te quedan ${faltan} muñecos por descubrir en el <button type="button" class="enlace" data-ir="criaturas">álbum de muñecos</button>.</p>` : ''}
  <h2 class="sub-album">📚 Mis cromos y sus marcos</h2>
  <p class="nota">Vuelve a leer una historia más rápido o con menos ayuda y su cromo sube de marco: 🃏 ➜ 🥉 ➜ 🥈 ➜ 🥇 ➜ 💎</p>
  ${cr.length ? `<div class="evo-cromos">${cr.map(({h,m})=>`<button type="button" class="evo-cromo" data-h="${h.id}"><span class="ft${marcoClase(m)}">${imgHTML(h.portada)}</span><span class="tx"><b>${esc(conNombre(h.titulo))}</b><span class="marcos-paso">${MARCOS.map((M,i)=>`<i class="${i<=m?'si':''}" title="${M.t}">${M.emo}</i>`).join('<span>›</span>')}</span></span></button>`).join('')}</div>` : '<p class="nota">Cuando leas tu primera historia, aquí verás su cromo.</p>'}`;
  activarAlbumTabs();
  $$('#s-evoluciones [data-h]').forEach(b=>b.onclick=()=>ir('cromo', b.dataset.h));
}});
/* pestañas de los dos álbumes */
function albumTabsHTML(act){ return `<div class="album-tabs"><button type="button" data-alb="cromos" aria-pressed="${act==='cromos'}">📚 Cromos de lecturas</button><button type="button" data-alb="cromosextra" aria-pressed="${act==='cromosextra'}">📚 Cromos de extras</button><button type="button" data-alb="criaturas" aria-pressed="${act==='criaturas'}">🐾 Muñecos</button><button type="button" data-alb="evoluciones" aria-pressed="${act==='evoluciones'}">✨ Evoluciones</button><button type="button" data-alb="pegatinas" aria-pressed="${act==='pegatinas'}">📅 Álbum del año</button><button type="button" data-alb="pasaporte" aria-pressed="${act==='pasaporte'}">🛂 Pasaporte</button><button type="button" data-alb="juegos">🎮 Juegos</button></div>`; }
function activarAlbumTabs(){ $$('[data-alb]').forEach(b=>b.onclick=()=>ir(b.dataset.alb)); }

/* ---------------- familia: resumen de la semana y ajustes de premios ---------------- */
function semanaHTML(p){
  const cfg=cfgDe(p), hoy=hoySinHora(), desde=new Date(hoy); desde.setDate(desde.getDate()-6);
  const enSemana = f => new Date(f) >= desde;
  const ses=sesDe(p.id).filter(s=>enSemana(s.fecha)), hechas=ses.filter(s=>!s.incompleta);
  const dias=[...Array(7)].map((_,i)=>{ const d=new Date(desde); d.setDate(d.getDate()+i); const k=claveDia(d); return {d, k, lee:hechas.filter(s=>claveDia(s.fecha)===k).length, juego:Math.round(((cfg.juegoDias||{})[k]||0)/60)}; });
  const dic=(cfg.dictadoLog||[]).filter(x=>enSemana(x.f)), rep=(cfg.repasoLog||[]).filter(x=>enSemana(x.f)).concat((cfg.letrasLog||[]).filter(x=>enSemana(x.f)));
  const gus=(cfg.gustosLog||[]).filter(x=>enSemana(x.f)), adi=(cfg.adivLog||[]).filter(x=>enSemana(x.f));
  const comp=media(hechas.map(pctComp)), ppm=media(hechas.map(s=>s.ppm||0).filter(Boolean));
  const at=atrasadasDe(p), tot=actividadesDe(p), cri=criaturasDe(p).length, jue=juegosAbiertos(p);
  const pal={}; hechas.forEach(s=>(s.palabras||[]).forEach(w=>{ if(w.e==='ayuda'||w.e==='practica') pal[w.p]=(pal[w.p]||0)+1; }));
  const dif=Object.entries(pal).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const ult={}; gus.forEach(x=>{ ult[x.q]=x.r; });
  const cifra=(n,t,col='var(--primary)')=>`<div class="card cifra-s"><b style="color:${col}">${n}</b><span class="nota">${t}</span></div>`;
  return `<p class="nota" style="margin:4px 0 12px">Del ${esc(desde.toLocaleDateString('es-ES',{day:'numeric',month:'long'}))} a hoy.</p>
  <div class="cifras-s">${cifra(hechas.length, hechas.length===1?'lectura terminada':'lecturas terminadas')}${cifra(dias.filter(d=>d.lee).length+' de 7','días con lectura','var(--green)')}${cifra(comp==null||isNaN(comp)?'–':Math.round(comp)+' %','comprensión','#8B5CF6')}${cifra(ppm?Math.round(ppm):'–','palabras por minuto','#F5A300')}${cifra(dic.length+rep.length,'dictados y repasos','#0EA5B7')}${cifra(dias.reduce((a,d)=>a+d.juego,0)+' min','de juegos','#DB2777')}${teleActiva()?cifra(minTxt(teleDe(p).ganados).replace(' minutos',' min'),'de tele esta semana','#0F766E'):''}${cifra(peliculaDe(p).hechos+' de '+peliculaDe(p).total,'lecturas para la película','#7C3AED')}${cifra(ses.filter(s=>!s.incompleta && esComp(s.historiaId)).length,'lecturas extra','#0369A1')}${cifra((cfg.letrasLog||[]).filter(x=>enSemana(x.f)).length,'rondas de «As letras»','#B45309')}</div>
  <div class="graf-2" style="margin-top:18px"><div class="card bloque"><h3 style="margin-bottom:10px">Día a día</h3><table><thead><tr><th>Día</th><th>Lecturas</th><th>Juegos</th></tr></thead><tbody>${dias.map(d=>`<tr><td>${esc(d.d.toLocaleDateString('es-ES',{weekday:'long', day:'numeric'}))}</td><td>${d.lee?'<span class="nb bien">'+d.lee+'</span>':'<span class="nb medio">0</span>'}</td><td>${d.juego?d.juego+' min':'–'}</td></tr>`).join('')}</tbody></table></div>
    <div class="card bloque"><h3 style="margin-bottom:10px">Para tener en cuenta</h3><ul class="lista-log">
      <li>${at.length?`<b>${at.length} ${at.length===1?'historia atrasada':'historias atrasadas'}</b> (se le recuerdan al entrar).`:'Ninguna historia atrasada. ¡Al día!'}</li>
      <li>${dif.length?'Palabras en las que pidió ayuda: '+dif.map(([w,n])=>`<b>${esc(w)}</b>${n>1?' ×'+n:''}`).join(', '):'Esta semana no ha pedido ayuda con ninguna palabra.'}</li>
      <li>Premios: ${cri} ${cri===1?'criatura':'criaturas'} y ${jue} de ${typeof JUEGOS!=='undefined'?JUEGOS.length:'?'} juegos abiertos (${tot} actividades en total).</li>
      <li>${gus.length?'Lo que ha contado de sí mismo: '+Object.entries(ult).map(([q,r])=>{ const g=(typeof GUSTOS!=='undefined'?GUSTOS:[]).find(x=>x.id===q); return `${esc(g?g.q.replace(/[¿?]/g,''):q)}: <b>${esc(r)}</b>`; }).join(' · '):'Esta semana no ha contestado preguntas sobre sus gustos.'}</li>
      <li>${adi.length?`${adi.length} adivinanzas (${adi.filter(x=>x.intentos===1).length} a la primera).`:'Ninguna adivinanza esta semana.'}</li></ul></div></div>`;
}
function premiosAdultoHTML(p){
  // 31/10/2026: todo en «Premios» y «Qué da cada tarea» (premiosfamilia.js); debajo, la tele (apuntar a mano) y los objetivos
  if(typeof premiosFamiliaHTML==='function')
    return `<div class="card bloque" style="margin-bottom:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="emo-g">🏆</span><div style="flex:1;min-width:220px"><b>Los premios se cambian en Configuración › Premios</b><p class="nota">Lo que da cada lectura y actividad (⭐ y tele), los premios, sus límites y lo que hay por dar.</p></div><button type="button" class="btn btn-p" data-nava="cfgpremios">Ir a Premios</button></div>`;
  return teleAdultoHTML(p) + (typeof metasAdultoHTML==='function'?metasAdultoHTML(p):'');
}
function activarPremiosAdulto(){
  const p=lectorVisto(); if(typeof premiosFamiliaHTML==='function') return;   // ya no hay nada que activar aquí: está en Configuración › Premios
  activarTeleAdulto(p); if(typeof activarMetasAdulto==='function') activarMetasAdulto(p);
}

/* ---------------- sobres de cartas (premio de verdad: la familia da un sobre de cartas) ---------------- */
/* 24/10/2026: antes, uno cada 15 actividades; desde ese día, el «sobre del día» (lectura del día + 4 extras; días sorpresa, 2) */
function sobresHasta(p, t=null){
  const k=+premiosCfg().sobre||0, lim=t?Math.min(+new Date(t), +CORTE_PREMIOS):+CORTE_PREMIOS;
  return (k ? Math.floor(actividadesHasta(p, lim)/k) : 0) + diasConSobre(p, t).length;
}
function sobresDe(p=perfil()){
  const cfg=premiosCfg(); const activo=(+cfg.sobreDia>0 || cfg.sorpresa) && !p.prueba;
  if(!activo) return {activo:false, ganados:0, dados:0, pend:0, faltan:null};
  const ganados=sobresHasta(p), dados=(cfgDe(p).sobresLog||[]).length;
  return {activo:true, ganados, dados, pend:Math.max(0, ganados-dados), hoy:sobreDelDia(p)};
}
function sobreHTML(){
  const p=perfil(), s=sobresDe(p); if(!s.activo) return '';
  if(s.pend) return `<button type="button" class="card acceso sobre-cartas gana" id="sobreInicio"><span class="emo-g">🎴</span><span><b>${s.pend===1?'¡Tienes un sobre de cartas!':`¡Tienes ${s.pend} sobres de cartas!`}</b><span class="nota">Pídeselo a papá o a mamá. Cuando te lo den, tocad aquí.</span></span></button>`;
  return '';   // cómo va el sobre de hoy sale en la tarjeta de estrellas
}
function sobresAdultoHTML(p){
  const s=sobresDe(p); if(!s.activo) return '';
  return `<div class="sobres-fam"><p class="nota">🎴 Sobres de cartas: ${esc(p.nombre)} ha ganado <b>${s.ganados}</b> y se le han dado <b>${s.dados}</b>.${s.pend?` <b>Tiene ${s.pend===1?'1 sobre':s.pend+' sobres'} por dar.</b>`:` Hoy: ${s.hoy.dia?'historia del día hecha':'falta la historia del día'} y ${s.hoy.extras} de ${s.hoy.meta} lecturas extra${s.hoy.sorpresa?' (¡día sorpresa!)':''}.`}</p>
    ${s.pend?`<div class="botones" style="margin-top:6px"><button class="btn btn-mini btn-p" type="button" id="sobreDado">Ya le he dado un sobre</button>${s.pend>1?`<button class="btn btn-mini btn-verde" type="button" id="sobreDadoTodos">Ya le he dado los ${s.pend}</button>`:''}</div>`:''}</div>`;
}
/* 23/10: apuntar los sobres dados (uno o todos los que tiene por dar) */
function darSobres(p, n=1){ const c=cfgDe(p); const ya=new Date().toISOString(); c.sobresLog=(c.sobresLog||[]).concat(Array.from({length:Math.max(1,n)},()=>({f:ya}))).slice(-500); guardarAj(); }
function activarSobresAdulto(p){
  const b=$('#sobreDado'); if(b) b.onclick=()=>{ darSobres(p, 1); aviso('Apuntado'); irPremiosFam(); };
  const t=$('#sobreDadoTodos'); if(t) t.onclick=()=>{ darSobres(p, sobresDe(p).pend); aviso('Apuntados'); irPremiosFam(); };
}
/* la tarjeta de Inicio: papá o mamá la tocan cuando le dan el sobre (con el PIN, o con una multiplicación de mayores si no hay PIN) */
function activarSobreInicio(){
  const b=$('#sobreInicio'); if(!b) return;
  b.onclick=()=>{ const p=perfil(), s=sobresDe(p); if(!s.pend) return;
    const a=12+Math.floor(Math.random()*8), m=6+Math.floor(Math.random()*4), conPin=!!aj.pin;
    const d=dialogo({titulo:'🎴 Sobre de cartas', html:`<p class="nota">Esto es para papá o mamá. ${esc(p.nombre)} tiene <b>${s.pend===1?'1 sobre':s.pend+' sobres'}</b> por recibir.</p>
      <p style="font-weight:800;margin:10px 0 6px">${conPin?'Pon el PIN de la familia:':`¿Cuánto es ${a} × ${m}?`}</p>
      <input id="sobreRes" type="${conPin?'password':'number'}" inputmode="numeric" autocomplete="off" style="width:150px;font-size:1.4rem;padding:8px;border-radius:10px;border:2px solid var(--line)"><p class="pin-msg" id="sobreMsg"></p>`,
      botones:[{t:'Ya le hemos dado 1 sobre',cls:'btn-p', mantener:true, fn:()=>dar(1)}].concat(s.pend>1?[{t:`Ya le hemos dado los ${s.pend}`,cls:'btn-verde', mantener:true, fn:()=>dar(s.pend)}]:[]).concat([{t:'Todavía no',cls:'btn'}])});
    function dar(n){ const v=($('#sobreRes',d.el).value||'').trim(); const bien = conPin ? v===aj.pin : +v===a*m;
      if(!bien){ $('#sobreMsg',d.el).textContent = conPin?'PIN incorrecto':'No es correcto'; return; }
      darSobres(p, n); d.cerrar(); sonido('cromo'); aviso(n===1?'Sobre apuntado':'Sobres apuntados'); ir(actual==='premios'?'premios':'inicio'); }
    setTimeout(()=>{ const i=$('#sobreRes',d.el); if(i) i.focus(); },100); };
}
