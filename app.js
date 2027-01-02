/* PARTIDA Y MENÚS */
const SCR=['sMenu','sPre','sEnd','sPause','sCfg','sCtl','sUni','sSala','sCar','sTit','sLogo','sJue','sPrac','sCopa','sTab'];
const MENUS=['tocame','menu','ctl'];
function scr(id){for(const s of SCR)$(s).hidden=s!==id;$('hud').hidden=[...MENUS,'pre','copa'].includes(state)&&!DEMO.on;$('sToca').hidden=state!=='tocame';document.body.dataset.st=state;document.body.dataset.g=cur;showDev();if(id&&inp.dev!=='touch'){const g=document.querySelector('#'+id+' .go');g&&g.focus({preventScroll:true});}}
const root={};
const rootDe=k=>root[k],ambiente=()=>{const c=V.sky||'#a9adb0';scene.background.set(c);scene.fog.color.set(c);hemi.intensity=V.lum||2.2;};
function load(k){DEMO.cierra();
  if(cur!==k){gl.style.filter='';if(V)root[cur].visible=false;cur=k;V=VM.games[k];G=Sims[k];if(!root[k]){root[k]=new THREE.Group();scene.add(root[k]);V.build(root[k]);armar(k);}root[k].visible=true;ambiente();$('flash').style.opacity=0;}
  fresh(3);
}
/* cambia las figuras simples por los modelos; si algo no carga, ese juego sigue con lo simple */
const armar=k=>{const g=VM.games[k];if(!g.arma||g.lista)return g.lista;return g.lista=g.arma().then(()=>{g.ps1=true;post.calienta(root[k]);}).catch(e=>{g.lista=null;console.warn('Figuras simples en '+k+':',e.message);});};
function fresh(seed,P){w=VM.w=G.make(seed,P||cfg.P[cur],5);bots=CAST.map((_,i)=>G.bot((seed*31+i*977)>>>0,cfg.bots,i));DUO.nace(w,bots,seed);acc=0;VM.jolt=0;danger(0);gl.style.filter='';noTags();chipSig='';$('chips').innerHTML='';$('say').hidden=true;warn('');for(const b of bits)b.visible=false;$('ruta').style.visibility=cur==='combi'?'hidden':'';$('sig').style.opacity=0;V.start(w);size();}
function pre(k){state='pre';load(k);$('pT').textContent=V.name;$('pD').textContent=V.desc;scr('sPre');MUS.pre(k);
  const b=$('bGo'),t=b.dataset.t||(b.dataset.t=b.textContent);if(!V.ps1||!RIG.ready){TELON.k=1;TELON.dir=0;TELON.hasta(Promise.all([V.lista,RIG.wait]));b.disabled=true;b.textContent='Cargando…';Promise.all([V.lista,RIG.wait]).then(()=>{if(cur===k){b.disabled=false;b.textContent=t;if(state==='pre'&&inp.dev!=='touch')b.focus({preventScroll:true});}});}else{b.disabled=false;b.textContent=t;}}
/* pregunta una sola vez con qué se va a jugar */
let trasCtl=null,avT=0;
const CTLN={key:'teclado y mouse',pad:'mando',touch:'pantalla táctil'};
function aviso(t){$('aviso').textContent=t;$('aviso').hidden=false;clearTimeout(avT);avT=setTimeout(()=>$('aviso').hidden=true,3500);}
function conCtl(f){if(cfg.dev&&(cfg.dev!=='touch'||TACTIL)){inp.dev=cfg.dev;f();}else if(TACTIL){setDev('touch');verCtl();f();}else pideCtl(f);}
function pideCtl(f){trasCtl=f;state='ctl';$('cKey').hidden=TACTIL;$('cTouch').hidden=!TACTIL;$('ctlP').textContent='Lo puedes cambiar en el menú. El mouse siempre sirve para los menús.';scr('sCtl');}
function eligeCtl(d){let hay=false;try{hay=[...navigator.getGamepads()].some(Boolean);}catch{}if(d==='pad'&&!hay){$('ctlP').textContent='Conecta el mando y aprieta cualquier botón.';return;}setDev(d);verCtl();const f=trasCtl;trasCtl=null;f&&f();}
const verCtl=()=>{$('ctlN').textContent=CTLN[inp.dev];};
function start(){if(NET.on){if(NET.role==='host')NET.jugar(cur);return;}conCtl(()=>comienza(cfg.same?777:Math.random()*1e9|0));}
function comienza(seed,P){audio();document.activeElement&&document.activeElement.blur();fresh(seed,P);DUO.viste();if(NET.on){NET.mundo();NET.cero();}state='count';count=self.PRISA?1.6:3;clearInput();$('fell').hidden=true;scr('');size();document.body.style.setProperty('--yo',CAST[cfg.who][1]);tone(500,500,.1);}
/* arriba: la meta del juego al arrancar, y el aviso de práctica */
const PRAC=12;$('bPrac').onclick=()=>NET.deVerdad();addEventListener('keydown',e=>{if(e.code==='Enter'&&VM.prac&&!$('bPrac').hidden)NET.deVerdad();});
function guiaJuego(){teclasPC();{const t=state==='copa'&&COPA.tono();if(!t||!/^t_/.test(t.tipo))for(const i of['tabB','cas','guiaT'])if(!$(i).hidden){$(i).hidden=true;$('tabP').style.display='';}}const j=['count','run','over'].includes(state),p=j&&VM.prac;/* la meta solo sale en la cuenta: cuando empieza el juego ya no tapa nada */$('meta').hidden=state!=='count';txt('meta',META[cur]||'');$('prac').hidden=!p;if(p){txt('pracT','Práctica: no cuenta. '+Math.max(0,Math.ceil(PRAC-w.time)));$('bPrac').hidden=NET.role!=='host';}
  /* flecha de tu color sobre ti */
  const P=root[cur].P,q=P&&P[cfg.who],v=q&&q.g.visible&&q.g.scale.x>.1&&(state==='count'||state==='run'&&w.time<3.2);FLE.visible=!!v;if(v){if(FLE.parent!==scene)scene.add(FLE);q.g.getWorldPosition(T1);FLE.position.set(T1.x,T1.y+(2.75+Math.abs(Math.sin(VM.T*6))*.25)*q.g.scale.y,T1.z);FLE.rotation.y=VM.T*3;FLE.scale.setScalar(clamp(FLE.position.distanceTo(cam.position)/12,.32,1.1));FLE.children.forEach((m,i)=>m.material.color.set(i?'#1d120e':CAST[cfg.who][1]));}}
const FLE=(()=>{const g=new THREE.Group(),a=mesh(g,new THREE.ConeGeometry(.24,.42,4),flat('#fff',{fog:false})),b=mesh(g,new THREE.ConeGeometry(.31,.54,4),flat('#1d120e',{fog:false}));a.rotation.x=b.rotation.x=Math.PI;b.material.side=THREE.BackSide;b.position.y=.01;return g;})();
function hub(){VM.prac=false;if(COPA.on)COPA.para();if(NET.role==='host'&&state!=='menu')NET.sala();state='menu';$('fell').hidden=true;load(cur||'combi');scr(NET.on?'sSala':'sTit');if(NET.on)verSala();viste(false);noTags();}
function pause(){if(playing()&&!NET.on){prev=state;state='pause';scr('sPause');}}
function togglePause(){if(NET.on){if(playing()||['over','copa','pre'].includes(state)){const v=$('sPause').hidden;$('sPause').hidden=!v;$('bRe').hidden=$('bCfg3').hidden=true;$('bHub3').textContent='Salir de la fiesta';}return;}$('bRe').hidden=$('bCfg3').hidden=false;$('bHub3').textContent='Menú';if(state==='pause'){state=prev;clearInput();lastT=0;scr('');}else if(state==='cfg')closeCfg();else pause();}
function finish(){
  if(NET.cambiando()){overT=.2;return;}
  if(VM.prac){NET.deVerdad();return;}
  /* en la copa no hay tabla suelta: sigue Vector */
  if(COPA.on){const l=G.rank(w);state='copa';$('fell').hidden=true;gl.style.filter='';danger(0);warn('');$('say').hidden=true;$('flash').style.opacity=0;COPA.cierra();scr('sCopa');SFX.play(mine(l[0].i)?'gana':'pierde',.7);COPA.termina(l);return;}
  state='end';endAt=performance.now();$('fell').hidden=true;gl.style.filter='';danger(0);warn('');$('say').hidden=true;$('flash').style.opacity=0;const l=G.rank(w),me=l.findIndex(e=>mine(e.i)),W=w.r[cfg.who];W.gane=me===0;
  $('eT').textContent=me===0?'¡Ganaste!':W.out?(V.fell?V.fell(W):'Quedaste fuera'):'Quedaste '+['','segundo','tercero','cuarto','quinto'][me];
  $('res').innerHTML=l.map(e=>`<li class="${mine(e.i)?'me':''}" style="--c:${CAST[e.i][1]}"><div>${CAST[e.i][0]}</div><span>${e.txt}</span><b>${e.score}</b></li>`).join('');
  if(SFX.listo)SFX.play(me===0?'gana':'pierde',.9);else if(me===0)[523,659,784,1046].forEach((f,i)=>tone(f,f,.18,.1,'square',i*.11));else tone(400,200,.4,.1);scr('sEnd');
  const g=NET.role==='guest';$('eRow').hidden=g;$('eEsp').hidden=!g;$('bCfg2').hidden=NET.on;$('bHub2').textContent=NET.on?'Sala':'Menú';
}
const take=()=>{inp.aP=inp.an>0;if(inp.an)inp.an--;inp.bP=inp.bn>0;if(inp.bn)inp.bn--;inp.pose=inp.pn.length?inp.pn.shift():-1;};
function tick(dt){
  readInput(dt);if(V.pre&&playing())V.pre(w);
  if(state==='count'){count-=dt;inp.an=inp.bn=0;inp.pn.length=0;if(count<=0){state='run';SFX.listo?SFX.play('ya',.7):tone(900,900,.25);}return;}
  if(state==='over'){overT-=dt;if(overT<=0)finish();return;}
  if(state!=='run')return;
  acc=Math.min(acc+dt,.1);const D=G.DT;$('bAgain2').hidden=NET.on;
  if(NET.role==='guest'){while(acc>=D&&!w.over){acc-=D;take();NET.paso(inp,D);}NET.manda(dt);return;}
  while(acc>=D&&state==='run'){acc-=D;take();const ins=w.r.map((o,i)=>o.aus?Sims.NIL:mine(i)&&!ghost&&!DUO.mira?inp:(NET.on&&!(DUO.on&&!DUO.vs&&i===DUO.j)&&NET.entrada(i))||bots[i](w));G.step(w,ins,D);DUO.paso(D);if(NET.on)NET.pasos(ins,D);
    for(const f of w.fx){conSfx(f.k,()=>V.fx(f,w));SFX.ev(f);if(f.k==='out'&&mine(f.i)&&!w.over){$('fT').textContent=V.fell(w.r[f.i]);$('fell').hidden=false;}}
    if(w.over){state='over';overT=w.r[cfg.who].out?1.1:.8;}}
  if(NET.on)NET.envia(dt,w.over);if(VM.prac&&w.time>PRAC)NET.deVerdad();
}
function frame(now){
  const dt=lastT?Math.min((now-lastT)/1000,.1):0;lastT=now;const still=state==='pause'||state==='cfg';tick(dt);const d=still?0:dt;VM.T+=d;VM.jolt*=Math.exp(-d*7);
  const port=MENUS.includes(state)&&PT.listo;PT.pone(port);const cop=state==='copa'&&COPA.listo&&!!COPA.tono();if(!port)COPA.pone(cop);TELON.paso(dt);COPA.paso(dt);
  if(state==='pre'&&DEMO.on){DEMO.corre(dt);V.hud(w,dt);warn('');danger(0);}else if(state==='pre'){w.demo=(w.demo||0)+dt;let n=Math.min(3,Math.round(dt/G.DT));while(n-->0&&!w.over)G.step(w,bots.map(b=>b(w)),G.DT);if(w.over)fresh(Math.random()*1e9|0);}
  document.body.classList.toggle('sinnom',state==='run'&&w.time>4);
  if(port)PT.draw(dt,VM.T);else if(cop)COPA.draw(dt,VM.T);else{NET.suave(d,1);V.draw(w,d,VM.T);NET.suave(d,-1);sinellos();}guiaJuego();if(port||cop)FLE.visible=false;drawBits(d);if(VM.jolt>.02&&cur!=='combi'&&!calm)gl.style.transform=`translate(${Math.sin(VM.T*70)*VM.jolt*6}px,${Math.cos(VM.T*60)*VM.jolt*5}px)`;else if(gl.style.transform)gl.style.transform='';
  if(![...MENUS,'pre','end','copa'].includes(state)){const h=V.hud(w,d);$('prog').firstChild.style.transform=`scaleX(${clamp(h.k,0,1)})`;if(h.info)txt('info',h.info);if(state==='count')warn(count>.7?'¿Listos?':'¡Ya!');}else if(!port)noTags();
  MUS.step(dt);if(!self.noDraw){escena();poseAll(VM.T||0);if(H3.on)H3.sigue(VM.T||0,dt);post.render();if(CERRO.foto)CERRO.foto();}
  SFX.step(dt);
}
/* three recalcula todo lo que cuelga de la escena, se vea o no. Con 36 escenarios abiertos eran 17 mil piezas por cuadro
   y el juego iba cada vez más lento: lo que no se ve se descuelga, y vuelve apenas se prende */
const FUERA=[];
function escena(){for(let i=FUERA.length-1;i>=0;i--)if(FUERA[i].visible)scene.add(FUERA.splice(i,1)[0]);for(let i=scene.children.length-1;i>=0;i--){const c=scene.children[i];if(!c.visible&&c.isGroup){scene.remove(c);FUERA.push(c);}}}
/* el que no juega no se ve: ni él, ni su nombre, ni sus cosas */
function sinellos(){for(let i=0;i<5;i++)if(w.r[i]&&w.r[i].aus){const P=root[cur].P;if(P&&P[i]){P[i].g.visible=false;if(P[i].so)P[i].so.visible=false;}tags[i].style.display='none';if(V.vacio)V.vacio(i,w);}}
function size(){const W=innerWidth,H=innerHeight;rend.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
addEventListener('resize',size);
/* el navegador solo deja sonar después del primer toque o tecla */
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(!ac||ac.state!=='running')audio();},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});

/* menús */
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button')&&!playing())SFX.play(e.target.classList.contains('go')?'ok':'clic',.8);},true);
$('games').innerHTML=VM.order.map((k,i)=>`<button id="g_${k}" class="${i?'':'go0'}">${VM.games[k].name}</button>`).join('');
VM.order.forEach(k=>{$('g_'+k).onclick=()=>pre(k);});COPA.carga();
$('who').innerHTML=CAST.map(([n,c],i)=>`<button id="w${i}" style="--c:${c}">${n}</button>`).join('');
function pick(i){cfg.who=i;CAST.forEach((_,k)=>$('w'+k).setAttribute('aria-pressed',k===i));V&&V.start(w);save();}
CAST.forEach((_,i)=>$('w'+i).onclick=()=>pick(i));
const fmt=(p,v)=>p[5]!==undefined?v+p[5]:p[0]==='stam'||p[0]==='time'?v+(p[0]==='time'?' s':''):Math.round(v*100)+'%';
function cfgList(){const L=[['bots','Habilidad de los bots',0,1,.05],...G.PAR];$('sl').innerHTML=L.map(p=>`<label class="s" for="r_${p[0]}"><span>${p[1]}</span><output id="o_${p[0]}"></output><input type="range" id="r_${p[0]}" min="${p[2]}" max="${p[3]}" step="${p[4]}"></label>`).join('');
  for(const p of L){const o=p[0]==='bots'?cfg:cfg.P[cur],e=$('r_'+p[0]);e.value=o[p[0]];$('o_'+p[0]).textContent=fmt(p,o[p[0]]);e.oninput=()=>{const old=o[p[0]];o[p[0]]=+e.value;$('o_'+p[0]).textContent=fmt(p,o[p[0]]);if(p[0]==='stam')for(const r of w.r)r.st*=o.stam/old;save();};}
  $('kSame').checked=cfg.same;$('kLeft').checked=cfg.left;$('kMute').checked=cfg.mute;$('cT').textContent='Ajustes: '+V.name;return L;}
/* volumen general: el mismo en Configuración, Pausa y Ajustes; en teclado también con + y - */
function volumen(v,avisa){cfg.vol=Math.round(clamp(v,0,1)*20)/20;if(ac&&ac.sal)ac.sal.gain.setTargetAtTime(cfg.vol**2,ac.currentTime,.03);const t=Math.round(cfg.vol*100)+'%';document.querySelectorAll('.vol').forEach(e=>e.value=cfg.vol);document.querySelectorAll('.volO').forEach(e=>e.textContent=t);if(avisa){save();SFX.play('clic',.8);if(avisa===2)aviso('Volumen '+t);}}
document.querySelectorAll('.vol').forEach(e=>{e.oninput=()=>{volumen(+e.value);save();};e.onchange=()=>volumen(+e.value,1);});volumen(cfg.vol);
function sensa(v){cfg.sens=Math.round(clamp(v||1,.3,2.5)*10)/10;document.querySelectorAll('.sen').forEach(e=>e.value=cfg.sens);document.querySelectorAll('.senO').forEach(e=>e.textContent=Math.round(cfg.sens*100)+'%');}
document.querySelectorAll('.sen').forEach(e=>{e.oninput=()=>{sensa(+e.value);save();};});sensa(cfg.sens);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.target.id==='cod')return;if(e.key==='+'||e.key==='-')volumen(cfg.vol+(e.key==='+'?.1:-.1),2);});
$('kSame').onchange=e=>{cfg.same=e.target.checked;save();};$('kLeft').onchange=e=>{cfg.left=e.target.checked;save();showDev();};$('kMute').onchange=e=>{cfg.mute=e.target.checked;save();audio();};
function openCfg(){from=state;state='cfg';cfgList();scr('sCfg');}
function closeCfg(){state=from;scr({pre:'sPre',end:'sEnd',pause:'sPause'}[from]);}
for(const b of['bCfg','bCfg2','bCfg3'])$(b).onclick=openCfg;$('bOk').onclick=closeCfg;
$('bDef').onclick=()=>{const m=cfg.P[cur].stam;Object.assign(cfg.P[cur],G.DEF);cfg.bots=.6;if(m)for(const r of w.r)r.st*=cfg.P[cur].stam/m;cfgList();save();};
$('bCopy').onclick=async()=>{const s=V.name+'\n'+[['bots','Bots'],...G.PAR].map(p=>p[1]+': '+fmt(p,p[0]==='bots'?cfg.bots:cfg.P[cur][p[0]])).join('\n');let ok=true;try{await navigator.clipboard.writeText(s);}catch{ok=false;}$('bCopy').textContent=ok?'Copiado':'No se pudo copiar';setTimeout(()=>$('bCopy').textContent='Copiar valores',1500);};
for(const b of['bGo','bAgain','bAgain2','bRe'])$(b).onclick=start;for(const b of['bHub','bHub2'])$(b).onclick=hub;$('bHub3').onclick=()=>NET.on?NET.salir():hub();$('bPause').onclick=$('bRes').onclick=togglePause;
$('bNext').onclick=()=>{const k=VM.order[(VM.order.indexOf(cur)+1)%VM.order.length];NET.on?NET.jugar(k):pre(k);};
/* fiesta en línea */
$('cKey').onclick=()=>eligeCtl('key');$('cPad').onclick=()=>eligeCtl('pad');$('cTouch').onclick=()=>eligeCtl('touch');$('bCtl').onclick=()=>pideCtl(hub);
$('asientos').innerHTML=CAST.map(([x],i)=>`<button class="fan" id="as${i}" aria-label="${x}"></button>`).join('');CAST.forEach((_,i)=>$('as'+i).onclick=()=>NET.elige(i));
$('games2').innerHTML=VM.order.map(k=>`<button id="h_${k}">${VM.games[k].name}</button>`).join('');VM.order.forEach(k=>$('h_'+k).onclick=()=>NET.jugar(k));
function verSala(){if(state==='menu'&&NET.on)SK.sala();const h=NET.role==='host',L=NET.gente;$('salaC').textContent=NET.code;CAST.forEach((_,i)=>{const g=L.find(g=>g.who===i),b=$('as'+i),yo=g&&g.id===NET.yo;b.disabled=!!g&&!yo;});
  $('bJug').hidden=$('bTab').hidden=$('bEli').hidden=!h;$('bLink').hidden=!NET.code;{const q=h&&!!NET.partida;$('bSeg').hidden=!q;if(q){$('bLink').hidden=true;if(innerHeight>innerWidth)$('bEli').hidden=true;}}lista();$('salaE').textContent=h?'':'Espera a que empiece la copa';if(state==='menu'&&NET.on&&$('sSala').hidden)scr('sSala');}
/* menú desplegable con los que están en la sala. Se abre solo unos segundos cuando llega alguien */
let genT=0;function lista(){const L=NET.gente,h=NET.role==='host';$('bGen').textContent='Jugadores '+L.length+' de '+CAST.filter((_,i)=>Sims.hay(i)).length;$('genL').innerHTML=CAST.map(([x,c],i)=>[L.find(g=>g.who===i),x,c,i]).sort((a,b)=>(a[0]?L.indexOf(a[0]):9)-(b[0]?L.indexOf(b[0]):9)).map(([g,x,c,i])=>`<div class="tb${g?'':' bot'}" style="--c:${g?c:'#8c8478'}"><span>${x}</span><b>${!g?(NET.sin.has(i)?'No juega':'Bot'):g.id===NET.yo?'Tú':g.id==='h'?'Anfitrión':'Conectado'}</b>${h&&!g?`<button data-bot="${i}">${NET.sin.has(i)?'Poner':'Quitar'}</button>`:''}</div>`).join('')+(h&&L.length>1&&L.length<5?`<button id="bBots">${CAST.some((_,i)=>!L.find(g=>g.who===i)&&!NET.sin.has(i))?'Quitar todos los bots':'Poner bots'}</button>`:'');
  document.querySelectorAll('#genL [data-bot]').forEach(b=>b.onclick=()=>quita([+b.dataset.bot],b.textContent==='Quitar'));if($('bBots'))$('bBots').onclick=()=>quita(CAST.map((_,i)=>i).filter(i=>!L.find(g=>g.who===i)),$('bBots').textContent!=='Poner bots');CAST.forEach((_,i)=>$('as'+i).hidden=NET.sin.has(i));}
/* siempre quedan dos: uno solo no compite con nadie */
function quita(q,fuera){clearTimeout(genT);genT=0;const m=NET.bots(q,fuera);SFX.play(m?'mal':'ok',.7);if(m)aviso(m);}
function abreGen(on,seg=0){clearTimeout(genT);$('genL').hidden=!on;$('bGen').setAttribute('aria-expanded',on);if(on&&seg)genT=setTimeout(()=>abreGen(false),seg*1000);}
$('bGen').onclick=()=>{SFX.play('clic',.7);abreGen($('genL').hidden);};
function llegaGente(i){const n=CAST[i][0];aviso(n==='Rabo'?'¡Rabo entró! Jura que llegó primero.':'¡'+n+' entró a la fiesta!');SFX.play('timbre',1);SFX.play('aplauso',.5,1,0,.35);rumble(180,.6);PT.llega(i);if($('genL').hidden||genT)abreGen(true,5);if(document.hidden)document.title='¡'+n+' entró! · Vector Mania';}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.title='Vector Mania';});
const ocupado=(b,t)=>{b.dataset.t=b.dataset.t||b.textContent;b.disabled=!!t;b.textContent=t||b.dataset.t;};
let ocup=false;
$('bIni').onclick=()=>PT.adios(()=>conCtl(()=>{if(ocup)return;ocup=true;state='menu';scr('sTit');$('titE').textContent='Creando la fiesta…';NET.iniciar().then(()=>{$('titE').textContent='';hub();},()=>{$('titE').textContent='';NET.solo();hub();aviso('Sin conexión: jugarás contra bots.');}).finally(()=>ocup=false);}));
const irUni=()=>conCtl(()=>{state='menu';$('uniE').textContent='';$('cod').value='';$('uniT').textContent=NET.ultima?'Código de la fiesta. La última fue '+NET.ultima:'Código de la fiesta';scr('sUni');$('cod').focus();});$('bUni').onclick=()=>PT.adios(irUni);$('bUniX').onclick=hub;
/* al completar las 4 letras entra solo */
const entrar=()=>{const c=$('cod').value;if(c.length!==4||ocup)return;ocup=true;$('uniE').textContent='Entrando…';NET.unirse(c).then(()=>{$('cod').blur();state='menu';hub();},m=>{$('uniE').textContent=m;$('cod').value='';}).finally(()=>ocup=false);};
$('cod').oninput=()=>{$('cod').value=$('cod').value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);if($('cod').value)$('uniE').textContent='';entrar();};
$('sToca').onclick=PT.toca;$('bEng').onclick=()=>{state='menu';$('kLeft2').checked=cfg.left;$('kMute2').checked=cfg.mute;scr('sMenu');};$('bMenX').onclick=$('bPraX').onclick=hub;$('bPrac').onclick=()=>scr('sPrac');
$('kLeft2').onchange=e=>{cfg.left=e.target.checked;save();showDev();};$('kMute2').onchange=e=>{cfg.mute=e.target.checked;save();audio();};
$('bJug').onclick=()=>{if(NET.role==='host'&&!COPA.on){SFX.play('ok',1);COPA.anfitrion();}};$('sVota').onclick=()=>COPA.toca();$('bTab').onclick=()=>{scr('sTab');TAB.carga();CERRO.carga();};$('bTabX').onclick=()=>scr('sSala');for(const[b,m]of[['bCer','cerro'],['bCerL','cerroL'],['bCar','carrera'],['bPun','puntaje']])$(b).onclick=()=>{if(NET.role==='host'&&!COPA.on){SFX.play('ok',1);COPA.tablero(m);}};
/* foto grupal: la escena sin letreros, para mandar al chat */
$('bFoto').onclick=()=>{post.sinUI=true;post.render();gl.toBlob(async b=>{const f=new File([b],'vector-mania.png',{type:'image/png'});try{if(TACTIL&&navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f],title:'Vector Mania'});}catch(e){if(e.name==='AbortError')return;}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);aviso('Foto guardada');});post.sinUI=false;};
/* cambiar de personaje saltando a los ocupados */
let probador=false;function viste(on){probador=on;if(on)abreGen(false);$('bTra').textContent=on?'Listo':'Cambiar traje';}
function eligeLado(d){if(probador){const L=[null,...SK.K],i=Math.max(0,L.indexOf(cfg.sk));SFX.play('clic',.7);NET.traje(L[(i+d+L.length)%L.length]);return;}for(let k=1;k<5;k++){const i=(cfg.who+d*k+10)%5;if(!NET.gente.some(g=>g.who===i)){NET.elige(i);return;}}SFX.play('mal',.6);}
$('bTra').onclick=()=>{SFX.play('clic',.7);viste(!probador);};$('bAnt').onclick=()=>eligeLado(-1);$('bSig').onclick=()=>eligeLado(1);$('bEli').onclick=()=>scr('sJue');$('bJueX').onclick=()=>scr('sSala');
$('bSeg').onclick=()=>{const p=NET.partida;if(p&&NET.role==='host'&&!COPA.on){SFX.play('ok',1);COPA.sigue(p);}};
$('bSalir').onclick=()=>NET.salir();
$('bLink').onclick=async()=>{const u=location.origin+location.pathname+'?f='+NET.code;try{if(TACTIL&&navigator.share)await navigator.share({title:'Vector Mania',text:'Entra a la fiesta: '+NET.code,url:u});else{await navigator.clipboard.writeText(u);aviso('Link copiado');}}catch(e){if(e.name!=='AbortError')aviso('No se pudo copiar. Dicta el código: '+NET.code);}};
if(!document.fullscreenEnabled)$('bFull').hidden=true;$('bFull').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>$('bFull').hidden=true);};
load('combi');pick(cfg.who);size();verCtl();const PRUEBA=location.hash.startsWith('#prueba'),FCOD=(new URLSearchParams(location.search).get('f')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
if(PRUEBA&&!location.hash.includes('entrada')){PT.salta();hub();}else{state='tocame';audio();scr('');}PT.carga().finally(()=>{TELON.espera--;SK.portada(),SK.portada();VOZ.baja();precarga();});
/* mientras miras ¡Tócame! y los menús, se van trayendo los escenarios */
async function precarga(){for(const k of VM.order){if(self.noPre)return;const g=VM.games[k];while(playing())await new Promise(r=>setTimeout(r,1500));if(!root[k]&&g.kits)await kits(...g.kits).catch(()=>{});await new Promise(r=>setTimeout(r,60));}}
/* con el link de una fiesta, después del ¡tócame! entra directo a esa sala */
if(FCOD)$('sToca').onclick=()=>{PT.toca();setTimeout(()=>{PT.salta();irUni();$('cod').value=FCOD;entrar();},3000);};
if(location.hash.startsWith('#prueba'))self.__g={get w(){return w},get state(){return state},get cur(){return cur},inp,cfg,frame,start,pre,ghost(v){ghost=v}};
else{
  /* si algo falla en un cuadro, el juego sigue. Si falla sin parar, esa partida se da por terminada en vez de quedarse congelada */
  let mal=0,dicho='';let vez=0,visto=performance.now();const loop=(n,v=vez)=>{if(v!==vez)return;visto=performance.now();requestAnimationFrame(q=>loop(q,v));try{frame(n);mal=0;}catch(e){if(dicho!==e.message){dicho=e.message;console.error('Vector Mania ('+state+' '+cur+'):',e);}if(++mal===45&&w&&playing()){aviso('Este juego falló. Pasamos al siguiente.');w.over=true;}}};requestAnimationFrame(q=>loop(q));/* vigía: si el dibujo se detuvo y la página está a la vista, lo arranca otra vez */setInterval(()=>{if(!document.hidden&&performance.now()-visto>1500){const v=++vez;visto=performance.now();requestAnimationFrame(q=>loop(q,v));}},700);}
/* la tarjeta gráfica puede soltar el juego (pasa en celulares y iPad): se recupera sola, y si no, se ofrece recargar */
{let to;gl.addEventListener('webglcontextlost',e=>{e.preventDefault();aviso('Recuperando la imagen…');clearTimeout(to);to=setTimeout(()=>{aviso('La imagen no volvió. Recarga la página.');},6000);});gl.addEventListener('webglcontextrestored',()=>{clearTimeout(to);size();});}
