/* EN LÍNEA. El que inicia la fiesta manda: corre las reglas y los bots. Los demás predicen lo suyo al instante y se corrigen con lo que él envía.
   PeerJS solo presenta a los navegadores con el código; después hablan directo entre ellos. */
const NET=(()=>{
  const VER=12,PRE='vectormania-',ABC='ACEFHKLMPRTXY',FIJO={P:1,tr:1,ob:1,c:1,fx:1};
  let peer=null,yo='h',jefe=null,gente=[],conns=new Map(),n=0,todos=null,wk=null,latido=0;
  let antesDe=[],last={},base={},sello={},hist=[],seq=0,mand=[],env=0,ajenos=[],pend=[],pred={},err=[],esperaT=0;
  const N={role:null,code:'',get on(){return !!N.role;},get gente(){return gente;},get yo(){return yo;},ms:0};
  const manda=(c,m)=>{try{c.open&&c.send(m);}catch{}},atodos=m=>{for(const c of conns.values())manda(c.c,m);};
  const num=v=>Number.isFinite(+v)?+v:0,entre=v=>clamp(num(v),-1,1);

  /* ---- estado del mundo en paquetes chicos: solo lo que cambió ---- */
  const pack=v=>typeof v==='number'?Math.round(v*1e4)/1e4:v instanceof Set?{$s:[...v]}:Array.isArray(v)?v.map(pack):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,pack(x)])):v;
  const unpack=v=>v&&v.$s?new Set(v.$s):Array.isArray(v)?v.map(unpack):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,unpack(x)])):v;
  const lista=v=>Array.isArray(v)&&v.length&&v.every(o=>o&&typeof o==='object'&&'id'in o);
  const foto=w=>{const o={};for(const k in w){if(FIJO[k]||(k==='on'&&Array.isArray(w.on)))continue;o[k]=k==='rng'?w.rng.s:pack(w[k]);}return o;};
  const S=JSON.stringify;
  function diff(a,b){const d={};for(const k in b){const x=a[k],y=b[k];if(lista(y)&&Array.isArray(x)){const m=new Map(x.map(o=>[o.id,o])),e={};let c=0;for(const o of y){const p=m.get(o.id),q={};let z=0;for(const f in o)if(!p||S(p[f])!==S(o[f])){q[f]=o[f]===undefined?null:o[f];z=1;}if(z){e[o.id]=q;c=1;}}
      const ids=y.map(o=>o.id),t=S(ids)!==S(x.map(o=>o.id));if(c||t)d[k]=t?{$d:e,$i:ids}:{$d:e};}else if(S(x)!==S(y))d[k]=y===undefined?null:y;}return d;}
  function aplica(a,d){for(const k in d){const v=d[k];if(v&&v.$d){const m=new Map((a[k]||[]).filter(Boolean).map(o=>[String(o.id),o]));for(const i in v.$d)m.set(i,{...(m.get(i)||{}),...v.$d[i]});a[k]=v.$i?v.$i.map(i=>m.get(String(i))).filter(Boolean):[...m.values()];}else a[k]=v;}}

  /* ---- volver a entrar: cada navegador tiene su seña, y la sala recuerda qué personaje era de quién ---- */
  const azar=()=>Math.random().toString(36).slice(2)+Date.now().toString(36),leeF=()=>{try{return JSON.parse(localStorage.getItem('vmfiesta'))||{};}catch{return{};}},escF=o=>{try{localStorage.setItem('vmfiesta',JSON.stringify(o));}catch{}};
  let sena=azar(),asiento=new Map(),ulPrep=null,ulCopa=null,ulQue='',intento=0;try{sena=localStorage.getItem('vmyo')||sena;localStorage.setItem('vmyo',sena);navigator.locks&&navigator.locks.request('vmyo',{ifAvailable:true},l=>{/* otra pestaña ya usa la seña: esta es otra persona */if(!l){sena=azar();return;}return new Promise(()=>{});}).catch(()=>{});}catch{}
  const MEDIA=18e5,partida=()=>{const f=leeF();return f.rol==='host'&&f.p&&Date.now()-f.t<MEDIA?f.p:null;};
  const apunta=()=>{if(!N.role)return;if(N.role==='guest'){escF({rol:'guest',code:N.code,t:Date.now()});return;}for(const g of gente){const c=conns.get(g.id);if(c&&c.y)asiento.set(c.y,g.who);}const f=leeF();escF({rol:'host',code:N.code||(f.rol==='host'?f.code:''),t:f.p?f.t:Date.now(),p:f.rol==='host'?f.p:null,yo:gente[0]&&gente[0].who,a:[...asiento],s:[...sin]});};
  /* avance de la copa o el tablero, una vez por ronda. null: ya terminó */
  N.guarda=p=>{if(N.role!=='host')return;const f=leeF();escF({...f,rol:'host',code:N.code,p,t:Date.now()});};
  Object.defineProperty(N,'partida',{get:partida});Object.defineProperty(N,'ultima',{get:()=>{const f=leeF();return f.code&&Date.now()-f.t<72e5?f.code:'';}});
  const olvida=()=>{try{localStorage.removeItem('vmfiesta');}catch{}};
  /* al que vuelve se le pone al día: la etapa del tablero, o el minijuego que están jugando */
  function alDia(o){if(ulQue==='copa'&&ulCopa){manda(o.c,{t:'copa',d:ulCopa});const d=COPA.donde();if(d)manda(o.c,{t:'pasa',d});}else if(ulQue==='juego'&&ulPrep){o.tarde=ulPrep.n;manda(o.c,ulPrep);}}
  function entraTarde(o){o.tarde=0;if(!todos||todos.n!==n||!todos.ya)return revisa();if(!todos.va)return manda(o.c,{t:'tut',n});const ya=['count','run','over'].includes(state);manda(o.c,{t:'ya',n,l:ya&&state!=='count'?1:0,c:state==='count'?count:0});if(ya)manda(o.c,{t:'s',n,k:0,d:foto(w),f:[],q:null,z:1});}
  /* se cortó sin querer: vuelve a tocar la puerta durante minuto y medio */
  function corte(){const code=N.code,yo=++intento,fin=Date.now()+9e4;salir();if(!code)return;aviso('Se cortó la conexión. Volviendo a la fiesta…');const va=()=>{if(yo!==intento||N.role)return;N.unirse(code,1).then(()=>{state='menu';hub();aviso('¡Volviste a la fiesta!');},m=>{if(yo!==intento||N.role)return;if(Date.now()>fin||m===MAL.version||m===MAL.lleno)return aviso(m===MAL.version||m===MAL.lleno?m:'No se pudo volver. Entra de nuevo con el código '+code+'.');aviso('Volviendo a la fiesta '+code+'…');setTimeout(va,3000);});};setTimeout(va,1200);}

  /* ---- sala ---- */
  /* personajes sin bot: los elige el anfitrión y vale para todos */
  let sin=new Set();Object.defineProperty(N,'sin',{get:()=>sin});Sims.hay=i=>!N.on||!sin.has(i)||gente.some(g=>g.who===i);
  N.bots=(q,quita)=>{if(N.role!=='host'||state!=='menu')return'Solo se cambia en la sala.';const s=new Set(sin);for(const i of q)if(!gente.some(g=>g.who===i))quita?s.add(i):s.delete(i);if(5-s.size<2)return'Falta un rival: invita a alguien o deja un bot.';sin=s;sala();return'';};
  const tela=k=>SK.K.includes(k)?k:null;
  const ocupa=(de,a)=>{if(sin.has(a)){sin.delete(a);if(de>=0)sin.add(de);}};
  const libre=p=>{const u=new Set(gente.map(g=>g.who));if(p>=0&&p<5&&!u.has(p))return p;for(let i=0;i<5;i++)if(!u.has(i))return i;return -1;};
  const sala=()=>{faltan();apunta();atodos({t:'sala',g:gente,s:[...sin]});pinta();};
  /* avisa quién llega y quién se va, en la pantalla de todos */
  let antes=null;function novedades(){const a=new Map(gente.map(g=>[g.id,g.who]));if(antes&&gente.length){for(const[id,q]of a)if(!antes.has(id)&&id!==yo)llegaGente(q);for(const[id,q]of antes)if(!a.has(id)&&id!==yo)aviso(CAST[q][0]+' se fue. '+(sin.has(q)?'':'Entra un bot.'));}antes=gente.length?a:null;}
  function pinta(){novedades();const m=gente.find(g=>g.id===yo);if(m&&m.who!==cfg.who){cfg.who=m.who;if(state==='menu'&&V)V.start(w);}verSala();}
  const mejor=async(o)=>{await falta();return new Peer(o.id,{debug:0,...(location.hash.includes('local')?{host:'127.0.0.1',port:9000,path:'/'}:{})});};
  const falta=()=>self.Peer?Promise.resolve():new Promise((s,f)=>{const e=document.createElement('script');e.src='peerjs.min.js';e.onload=s;e.onerror=()=>f({type:'lib'});document.head.append(e);});
  const MAL={'peer-unavailable':'No existe una fiesta con ese código.',lleno:'La fiesta ya está llena.',version:'Tienen versiones distintas del juego. Recarguen la página los dos.',jugando:'Están en medio de un minijuego. Prueba en un minuto.'};
  const queja=e=>MAL[e&&e.type]||'No se pudo conectar. Revisa tu internet e inténtalo de nuevo.';
  function salir(msg){const r=N.role;N.role=null;COPA.para();votos=null;if(r==='host')atodos({t:'chau'});const p=peer;peer=null;jefe=null;conns.clear();gente=[];antes=null;sin.clear();if(wk){wk.terminate();wk=null;}setTimeout(()=>p&&p.destroy(),200);if(r){$('fell').hidden=true;hub();}if(msg)aviso(msg);}
  const vivo=()=>{clearInterval(latido);latido=setInterval(()=>{if(!N.role)return clearInterval(latido);const t=Date.now();if(N.role==='host'){for(const[id,c]of conns){manda(c.c,{t:'p',a:t});if(t-c.vio>12000)fuera(id);}}else if(jefe){if(t-jefe.vio>12000)corte();}},2000);
    /* si alguien cambia de pestaña, la partida de los demás no se congela */
    if(!wk)try{wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'])));wk.onmessage=()=>{if(document.hidden&&N.role){self.noDraw=true;try{frame(performance.now());}catch{}finally{self.noDraw=false;}}};}catch{}};
  function fuera(id){const c=conns.get(id);if(!c)return;conns.delete(id);const g=gente.find(g=>g.id===id);if(preg&&g&&preg.q.delete(g.who)&&!preg.q.size)preg.fin();gente=gente.filter(g=>g.id!==id);try{c.c.close();}catch{}sala();revisa();}

  N.iniciar=()=>new Promise((ok,mal)=>{let k=0;intento++;/* si había una partida a medias, se abre la misma sala con el mismo código */const f0=partida()?leeF():{};let vuelve=f0.code?9:0;const prueba=async()=>{const code=vuelve?f0.code:Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');let p;try{p=await mejor({id:PRE+code});}catch(e){return mal(queja(e));}const to=setTimeout(()=>{p.destroy();mal(queja());},12000);
      p.on('open',()=>{clearTimeout(to);peer=p;yo='h';N.role='host';N.code=code;conns.clear();sin.clear();asiento=new Map(f0.a||[]);ulQue='';if(vuelve){for(const i of f0.s||[])sin.add(i);if(f0.yo>=0)cfg.who=f0.yo;}gente=[{id:'h',who:cfg.who,sk:cfg.sk}];vivo();apunta();pinta();ok(code);});
      p.on('error',e=>{clearTimeout(to);if(e.type==='unavailable-id'&&vuelve){p.destroy();vuelve--;setTimeout(prueba,2500);}else if(e.type==='unavailable-id'&&k++<5){p.destroy();prueba();}else if(!N.role){p.destroy();mal(queja(e));}});p.on('disconnected',()=>{if(N.role&&peer===p)setTimeout(()=>{try{peer===p&&!p.destroyed&&p.reconnect();}catch{}},1500);});
      p.on('connection',c=>{if(c.label==='voz'){VOZ.sirve(c);return;}c.on('open',()=>{const o={c,q:[],cur:{...Sims.NIL},ack:0,vio:Date.now(),listo:0};c.on('data',m=>{if(m&&typeof m==='object'){o.vio=Date.now();delHuesped(c.peer,o,m);}});c.on('close',()=>fuera(c.peer));});});};prueba();});
  function delHuesped(id,o,m){
    if(m.t==='hola'){const y=typeof m.y==='string'?m.y.slice(0,40):'',medio=state!=='menu'&&state!=='end';if(y)for(const[k,c]of[...conns])if(c.y===y&&k!==id)fuera(k);const no=m.v!==VER?'version':medio&&!asiento.has(y)?'jugando':gente.length>=5?'lleno':'';if(no){manda(o.c,{t:'no',q:no});return setTimeout(()=>o.c.close(),400);}
      if(conns.has(id))return;conns.set(id,o);o.y=y;{const q=libre(asiento.has(y)?asiento.get(y):m.who|0);ocupa(-1,q);gente.push({id,who:q,sk:tela(m.sk)});}manda(o.c,{t:'tu',id});sala();if(medio)alDia(o);return;}
    if(!conns.has(id))return;
    if(m.t==='voto')cuenta(id,m.id);if(m.t==='resp')anota(id,m.id,clamp(m.v|0,0,4));if(m.t==='visto'&&m.n===n){o.visto=n;vistos();}
    if(m.t==='who'){const g=gente.find(g=>g.id===id),i=m.who|0;if(g&&state==='menu'&&i>=0&&i<5&&!gente.some(x=>x.who===i)){ocupa(g.who,i);g.who=i;sala();}}
    if(m.t==='traje'&&state==='menu'){const g=gente.find(g=>g.id===id);if(g){g.sk=tela(m.sk);sala();}}
    if(m.t==='listo'&&m.n===n){o.listo=n;if(o.tarde===n)entraTarde(o);else revisa();}
    if(m.t==='o')o.ms=Date.now()-num(m.a);
    if(m.t==='in'&&m.n===n&&Array.isArray(m.q)){let s=num(m.s);for(const e of m.q.slice(0,60)){if(!Array.isArray(e))continue;const f=e[3]|0,q={x:entre(e[1]),y:entre(e[2]),a:!!(f&1),b:!!(f&2),aP:!!(f&4),bP:!!(f&8),pose:clamp((e[4]|0),-1,3),ax:clamp(num(e[5]),-20,20),ay:clamp(num(e[6]),-20,20),as:clamp(num(e[7]),0,.4)};for(let k=clamp(e[0]|0,1,240);k-->0;)o.q.push({s:s++,q});}}
  }
  N.unirse=(code,otra)=>new Promise(async(ok,mal)=>{if(!otra)intento++;let p,hecho=false;const no=e=>{if(hecho)return;hecho=true;clearTimeout(to);p&&p.destroy();mal(queja(e));};const to=setTimeout(()=>no(),15000);try{p=await mejor({});}catch(e){return no(e);}
    p.on('error',no);p.on('open',()=>{const c=p.connect(PRE+code,{reliable:true,serialization:'json'});c.on('open',()=>manda(c,{t:'hola',v:VER,who:cfg.who,sk:cfg.sk,y:sena}));c.on('error',no);
      c.on('data',m=>{if(!m||typeof m!=='object')return;if(m.t==='no')return no({type:m.q});if(m.t==='tu'){hecho=true;clearTimeout(to);peer=p;yo=m.id;jefe={c,vio:Date.now()};N.role='guest';N.code=code;base={};antesDe=[];apunta();vivo();ok();try{VOZ.recibe(p.connect(PRE+code,{label:'voz',reliable:true,serialization:'binary'}));}catch{}return;}if(jefe){jefe.vio=Date.now();delJefe(m);}});
      c.on('close',()=>{if(N.role==='guest'&&peer===p)corte();else no();});});});
  function delJefe(m){
    if(m.t==='p'){manda(jefe.c,{t:'o',a:m.a});return;}
    if(m.t==='sala'&&Array.isArray(m.g)){gente=m.g.filter(g=>g&&g.who>=0&&g.who<5);sin=new Set((m.s||[]).filter(i=>i>=0&&i<5));pinta();}
    if(m.t==='prep'&&VM.games[m.g])prepara(m);if(m.t==='ya'&&m.n===n&&todos)arranca(m.l,m.c);
    if(m.t==='s'&&m.n===n)llega(m);if(m.t==='hub'){COPA.para();cortina(hub);}if(m.t==='copa'&&m.d){n=0;COPA.on=true;(m.d.s?m.d.s.modo==='cerro'?CERRO.carga():TAB.carga():COPA.carga()).then(()=>{if(N.role)COPA.etapa(m.d);});}if(m.t==='pasa')COPA.pasa(m.d);if(m.t==='tut'&&m.n===n)COPA.tutorial(cur,visto,'t'+n);if(m.t==='chau'){olvida();salir('Se acabó la fiesta: el anfitrión se fue.');}
  }
  /* ---- copa: etapas y votos para seguir ---- */
  let votos=null;Object.defineProperty(N,'varios',{get:()=>gente.length>1});
  N.copa=d=>{ulQue='copa';ulCopa=d;atodos({t:'copa',d});};N.pasa=d=>{if(N.role==='host')atodos({t:'pasa',d});};
  /* no hay apuro: el reloj corre recién cuando el anfitrión terminó, por si alguien se colgó */
  N.espera=id=>new Promise(f=>{let to;votos={id,s:new Set(),reloj:()=>{to=setTimeout(()=>votos&&votos.id===id&&votos.f(),8000);},f:()=>{clearTimeout(to);votos=null;f();}};});
  N.voto=id=>{if(N.role==='guest')manda(jefe.c,{t:'voto',id});else cuenta('h',id);};
  function cuenta(q,id){if(!votos||votos.id!==id)return;votos.s.add(q);if(q==='h')votos.reloj();faltan();}
  function faltan(){if(votos&&['h',...conns.keys()].every(x=>votos.s.has(x)))votos.f();}
  /* preguntas del tablero: responde solo quien debe */
  let preg=null;N.pide=(id,q,ms)=>new Promise(f=>{const r={},to=setTimeout(()=>fin(),ms),fin=()=>{clearTimeout(to);if(preg&&preg.id===id)preg=null;f(r);};preg={id,q:new Set(q),r,fin};});
  const anota=(quien,id,v)=>{const g=gente.find(g=>g.id===quien);if(!preg||preg.id!==id||!g||!preg.q.has(g.who))return;preg.r[g.who]=v;preg.q.delete(g.who);if(!preg.q.size)preg.fin();};
  N.resp=(id,v)=>{if(N.role==='guest')manda(jefe.c,{t:'resp',id,v});else anota('h',id,v);};
  /* sin internet también se juega la copa, contra bots */
  N.solo=()=>{antes=null;sin.clear();yo='h';N.role='host';N.code='';conns.clear();gente=[{id:'h',who:cfg.who,sk:cfg.sk}];ulQue='';vivo();pinta();};
  /* traje de la sala: se ve al toque en tu pantalla y se avisa cuando dejas de pasar */
  let trT=0;N.traje=k=>{cfg.sk=tela(k);save();clearTimeout(trT);trT=setTimeout(()=>{const g=gente.find(g=>g.id===yo);if(!N.role||!g||state!=='menu')return;g.sk=cfg.sk;if(N.role==='guest'){SK.sala();manda(jefe.c,{t:'traje',sk:g.sk});}else sala();},220);};
  N.corta=()=>jefe&&jefe.c.close();N.salir=()=>{intento++;olvida();salir();};N.elige=i=>{if(N.role==='guest')manda(jefe.c,{t:'who',who:i});else if(!gente.some(g=>g.who===i)){ocupa(gente[0].who,i);gente[0].who=i;save();sala();}};
  N.sala=()=>{ulQue='';if(N.role==='host')atodos({t:'hub'});};

  /* ---- empezar todos juntos ---- */
  /* la primera vez que sale cada juego se practica unos segundos: no cuenta. Los de turnos no lo necesitan */
  const probados=new Set();N.jugar=(k,x={})=>{if(N.role!=='host')return;const pr=!x.rap&&!self.PRISA&&!VM.games[k].sinPrac&&!probados.has(k)?1:0;probados.add(k);const m={t:'prep',g:k,seed:Math.random()*1e9|0,P:cfg.P[k],n:n+1,pr,sk:[...SK.cur],...x};ulQue='juego';ulPrep=m;atodos(m);prepara(m);};
  /* ya viene otra ronda y la anterior (o la práctica) sigue corriendo detrás de la cortina: esa ya no cuenta */
  N.cambiando=()=>!!N.role&&n>0&&(!todos||todos.n!==n);
  N.deVerdad=()=>{if(N.role==='host'&&VM.prac){VM.prac=false;N.jugar(cur,{rap:1});}};
  async function prepara(m){n=m.n;if(m.sk&&N.role==='guest')SK.pone(m.sk);antesDe=[];if(N.role==='guest')base={};await new Promise(f=>cortina(f));if(n!==m.n||!N.role)return;todos=m;last={};base={};hist=[];seq=0;mand=[];ajenos=[];pend=[];pred={};err=[];for(const c of conns.values()){c.q=[];c.ack=0;c.cur={...Sims.NIL};}
    $('fell').hidden=true;DUO.pon(m.g,m.duo);load(m.g);state='pre';COPA.cargando('');TELON.hasta(Promise.all([V.lista,RIG.wait]));await Promise.all([V.lista,RIG.wait]);if(n!==m.n||!N.role)return;
    if(N.role==='guest')manda(jefe.c,{t:'listo',n});else{esperaT=Date.now()+15000;N.yo_listo=n;revisa();setTimeout(revisa,15100);}}
  function revisa(){if(N.role!=='host'||!todos||N.yo_listo!==n||todos.n!==n||todos.ya)return;if(Date.now()<esperaT&&[...conns.values()].some(c=>c.listo!==n))return;todos.ya=true;if(todos.rap){todos.va=true;atodos({t:'ya',n});arranca();return;}atodos({t:'tut',n});COPA.tutorial(cur,visto,'t'+n);}
  function visto(){if(N.role==='guest')manda(jefe.c,{t:'visto',n});else{N.yo_visto=n;const x=n;setTimeout(()=>{if(n===x&&N.role==='host'&&todos&&!todos.va){for(const c of conns.values())c.visto=n;vistos();}},8000);vistos();}}
  function vistos(){if(N.role!=='host'||!todos||todos.va||N.yo_visto!==n||[...conns.values()].some(c=>c.visto!==n))return;todos.va=true;atodos({t:'ya',n});arranca();}
  const arranca=(tarde,cu)=>cortina(()=>{if(!todos||N.role==='guest'&&todos.n!==n)return;COPA.cierra();VM.prac=!!todos.pr;comienza(todos.seed,todos.P);if(cu>0&&state==='count')count=Math.max(.1,cu-.25);if(tarde&&state==='count'){state='run';if(w.over){state='over';overT=.8;}}});
  /* al crear el mundo, los dos lados parten de la misma foto */
  N.mundo=()=>{last=foto(w);base=foto(w);sello={};for(const k in w)if(!(k in last)&&k!=='fx')sello[k]=w[k];ajenos=CAST.map(()=>({...Sims.NIL}));if(N.role==='guest'){let L=antesDe;antesDe=[];/* si vino la foto completa, lo anterior ya no sirve */const z=L.findLastIndex?L.findLastIndex(m=>m.z):L.map(m=>!!m.z).lastIndexOf(true);if(z>0)L=L.slice(z);for(const m of L)if(m.n===n)llega(m);}};

  /* ---- anfitrión ---- */
  N.quien=i=>{const g=gente.find(g=>g.who===i);return g?g.id:null;};
  N.entrada=i=>{const id=N.quien(i),c=id&&conns.get(id);if(!c)return null;const max=Math.round(.22/G.DT);let P=null;const pp=c.pp||(c.pp=[]);/* si llegan varias teclas juntas, salen una por una: no se pierde ninguna */while(c.q.length>max){const e=c.q.shift();c.ack=e.s;if(e.q.pose>=0)pp.push(e.q.pose);if(e.q.aP||e.q.bP)P=e.q;}
    const e=c.q.shift();if(!e){c.cur={...c.cur,aP:!!(P&&P.aP),bP:!!(P&&P.bP),pose:pp.length?pp.shift():-1};return c.cur;}c.ack=e.s;if(e.q.pose>=0)pp.push(e.q.pose);c.cur={...e.q,aP:e.q.aP||!!(P&&P.aP),bP:e.q.bP||!!(P&&P.bP),pose:pp.length?pp.shift():-1};return c.cur;};
  const corto=q=>[Math.round(q.x*100)/100,Math.round(q.y*100)/100,(q.a?1:0)|(q.b?2:0)|(q.aP?4:0)|(q.bP?8:0),q.pose,Math.round(q.ax*100)/100,Math.round(q.ay*100)/100,q.as||0];
  N.pasos=(ins,D)=>{for(const f of w.fx)pend.push(pack(f));ajenos=ins;};
  N.envia=(dt,ya)=>{/* mientras se cierra la cortina todavía corre la ronda anterior: eso no se manda como si fuera la nueva */if(!todos||todos.n!==n){pend=[];return;}env+=dt;if(!ya&&env<.045)return;env=0;const f=foto(w),d=diff(last,f);last=f;const q=ajenos.map(corto);for(const[id,c]of conns)manda(c.c,{t:'s',n,k:c.ack,d,f:pend,q});pend=[];};

  /* ---- invitado ---- */
  const DEMIS={cut:1,dash:1,jump:1,key:1,ok:1,plate:1,wrong:1,cry:1,hit:1,miss:1},grupo=k=>k==='miss'?'hit':k;
  const suena=f=>{/* un efecto que falla no puede tumbar la partida */try{conSfx(f.k,()=>V.fx(f,w));SFX.ev(f);}catch(x){console.warn('efecto',f.k,x.message);}if(f.k==='out'&&mine(f.i)&&V.fell){$('fT').textContent=V.fell(w.r[f.i]);$('fell').hidden=false;}};
  N.paso=(q0,D)=>{if(DUO.mira){G.step(w,ajenos,D);return;}const q={x:q0.x,y:q0.y,a:q0.a,b:q0.b,aP:q0.aP,bP:q0.bP,pose:q0.pose,ax:q0.ax,ay:q0.ay,as:q0.as};seq++;hist.push({s:seq,q});if(hist.length>400)hist.shift();
    const c=corto(q),u=mand[mand.length-1];if(u&&!(c[2]&12)&&c[3]<0&&S(u.slice(1))===S(c))u[0]++;else mand.push([1,...c]);
    G.step(w,ajenos.map((o,i)=>mine(i)?q:o),D);const t=performance.now();for(const f of w.fx)if(mine(f.i)&&DEMIS[f.k]&&(f.k!=='hit'||cur==='pajaros')){pred[grupo(f.k)]=t;suena(f);}};
  let desde=1;N.manda=dt=>{env+=dt;if(env<.03||!mand.length)return;env=0;manda(jefe.c,{t:'in',n,s:desde,q:mand});desde=seq+1;mand=[];};N.cero=()=>{desde=1;env=0;};
  /* lo que llega antes de que este lado arranque se guarda y se aplica al empezar: antes se perdía y el invitado quedaba trabado */
  function llega(m){
    if(!base.r){antesDe.push(m);return;}
    aplica(base,m.d||{});const v=w,D=G.DT;const z=unpack(base);z.fx=[];for(const k in sello)z[k]=sello[k];if('rng'in base){const g=Sims.rng(0);g.s=base.rng;z.rng=g;}
    if(Array.isArray(m.q))ajenos=m.q.map(e=>({x:e[0],y:e[1],a:!!(e[2]&1),b:!!(e[2]&2),aP:false,bP:false,pose:-1,ax:e[4],ay:e[5],as:0}));
    hist=hist.filter(e=>e.s>m.k);if(state==='run'&&!z.over)for(const e of hist){if(z.over)break;const o=z.over;G.step(z,ajenos.map((a,i)=>mine(i)?e.q:a),D);if(!o&&z.over){z.over=false;break;}}z.fx=[];
    z.r.forEach((o,i)=>{const p=v.r[i],e=err[i]||(err[i]={});for(const k of cur==='parapente'?['x','y','d']:['x','z','d'])if(typeof o[k]==='number'){const x=p[k]-o[k]+(e[k]||0);e[k]=Math.abs(x)<3&&!o.out?x:0;}});
    w=VM.w=z;const t=performance.now();for(const f of m.f||[]){if(mine(f.i)&&t-(pred[grupo(f.k)]||-1e9)<450)continue;suena(f);}
    if(z.over&&(state==='run'||state==='count')){state='over';overT=w.r[cfg.who].out?1.1:.8;}
  }
  /* las correcciones se disimulan: el cuerpo se desliza en vez de saltar */
  N.suave=(dt,s)=>{if(N.role!=='guest')return;w.r.forEach((o,i)=>{const e=err[i];if(!e)return;for(const k in e){if(s>0)e[k]*=Math.exp(-dt*12);o[k]+=s*e[k];}});};
  return N;
})();
