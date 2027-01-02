/* MOTOR COMÚN: controles, menús, sonido, cámara y figuras. Cada juego se registra en VM.games (juegos.js). */
const $=i=>document.getElementById(i), {clamp,lerp}=Sims;
const CAST=[['Radec','#22b04b'],['Rabo','#19c3d9'],['Keiri','#e53935'],['Moncha','#ff7a1a'],['Celia','#8e44d6']]; // Moncha y Celia: color provisional
const VM={games:{},order:[],w:null,me:0,T:0,dt:0,inp:null,jolt:0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sv=(()=>{try{return JSON.parse(localStorage.getItem('vectormania1'))||{}}catch{return{}}})();
const cfg={who:clamp(sv.who|0,0,4),left:!!sv.left,mute:!!sv.mute,vol:clamp(sv.vol??1,0,1),habla:['mucho','justo','nada'].includes(sv.habla)?sv.habla:'justo',dev:['key','pad','touch'].includes(sv.dev)?sv.dev:'',same:!!sv.same,sk:typeof sv.sk==='string'?sv.sk:null,bots:sv.bots??.6,P:{}};
for(const k in Sims)if(Sims[k].DEF)cfg.P[k]={...Sims[k].DEF,...(sv.P&&sv.P[k])};
const save=()=>{try{localStorage.setItem('vectormania1',JSON.stringify(cfg))}catch{}};
let state='tocame',cur=null,G=null,V=null,w=null,bots=[],ghost=false,prev='',from='',count=0,acc=0,endAt=0,overT=0,lastT=0;
const playing=()=>state==='run'||state==='count';

/* ---------- Controles ---------- */
/* El control se elige una vez y queda fijo. Los demás aparatos no mueven al personaje ni cambian los botones en pantalla;
   el mouse siempre sirve para los menús. */
/* un iPad con teclado o trackpad dice que su puntero es fino: se mira también si la pantalla es táctil */
const TACTIL=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&matchMedia('(any-pointer:coarse)').matches||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const inp=VM.inp={...Sims.NIL,dev:cfg.dev==='touch'&&!TACTIL?'key':cfg.dev||(TACTIL?'touch':'key'),an:0,bn:0,pn:[],mx:0,my:0,cx:0,cy:.1};
const keys=new Set(),fing=new Map();let mA=false,mB=false,stick=null,padIdx=-1,pp={},pad=null,habia=false;
function setDev(d){cfg.dev=d;save();clearInput();inp.dev=d;showDev();}
/* PRIMERA PERSONA. PC: mouse mira, clic dispara, clic derecho apunta, WASD, Espacio salta, Shift corre, R recarga. El mouse se captura al hacer clic. */
const fps=()=>!!(V&&V.ctl.fps);inp.yaw=0;inp.pit=0;inp.zoom=false;let capt=false,suelto=false,mirad=null,mudx=0;
const gira=(x,y)=>{const z=inp.zoom?.5:1,s=(cfg.sens||1)*z;inp.yaw=Math.atan2(Math.sin(inp.yaw-x*s),Math.cos(inp.yaw-x*s));inp.pit=clamp(inp.pit-y*s,-1.2,1.2);};
const atrapa=()=>{if(inp.dev==='key'&&fps()&&playing()&&document.pointerLockElement!==gl&&!suelto){try{const p=gl.requestPointerLock();p&&p.catch&&p.catch(()=>{suelto=true;});}catch{suelto=true;}}};
document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===gl;if(capt&&!on&&fps()&&playing()&&$('sPause').hidden)togglePause();capt=on;});document.addEventListener('pointerlockerror',()=>{suelto=true;});
/* cada cuadro: suelta el mouse fuera del juego; si el navegador no deja capturarlo, girar también con el borde de la pantalla */
function miraFps(dt){if(capt&&(!(fps()&&playing())||!$('sPause').hidden)){capt=false;document.exitPointerLock();}if(!fps()||!playing())return;if(inp.dev==='key'){inp.zoom=mB;if(suelto&&!capt&&Math.abs(inp.mx)>.72)gira(Math.sign(inp.mx)*(Math.abs(inp.mx)-.72)*9*dt,0);}else if(inp.dev==='pad'){const c=v=>v*Math.abs(v)**.5;gira(c(inp.rx||0)*3.1*dt,-c(inp.ry||0)*1.9*dt);}else inp.zoom=false;}
function clearInput(){keys.clear();fing.clear();mirad=null;mA=mB=false;stick=null;inp.an=inp.bn=0;inp.pn.length=0;drawPads();}
const KA=['Space'],KB=['ShiftLeft','ShiftRight','KeyE'],KM={KeyW:0,ArrowUp:0,KeyA:1,ArrowLeft:1,KeyS:2,ArrowDown:2,KeyD:3,ArrowRight:3};
addEventListener('keydown',e=>{
  if(e.target.matches&&e.target.matches('input')&&e.code!=='Escape')return;
  if(playing()&&(KA.includes(e.code)||KB.includes(e.code)||e.code in KM)){e.preventDefault();if(inp.dev==='key'&&!e.repeat&&fps()){keys.add(e.code);if(e.code==='Space')inp.bn++;}else if(inp.dev==='key'&&!e.repeat){keys.add(e.code);if(KA.includes(e.code))inp.an++;if(KB.includes(e.code))inp.bn++;if(e.code in KM)inp.pn.push(KM[e.code]);}return;}
  if(e.repeat)return;
  if(e.code==='KeyR'&&playing()&&fps()){if(inp.dev==='key')inp.pn.push(0);return;}
  if(e.code==='KeyR'&&!NET.on&&cur&&state!=='cfg'&&state!=='menu')start();
  else if(e.code==='KeyP'){if(inp.dev==='key')ayuda();}else if(e.code==='Escape')togglePause();
  else if(!playing()&&e.code.startsWith('Arrow')){e.preventDefault();nav({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code]);}
});
addEventListener('keyup',e=>keys.delete(e.code));
const gl=$('gl');
const ndc=e=>{inp.mx=e.clientX/innerWidth*2-1;inp.my=1-e.clientY/innerHeight*2;};
gl.addEventListener('pointerdown',e=>{
  if(!playing())return;e.preventDefault();if(inp.dev!=='pad')ndc(e);
  if(e.pointerType==='mouse'){if(inp.dev!=='key')return;if(fps()){if(!capt&&!suelto){atrapa();return;}if(e.button===0){mA=true;inp.an++;}if(e.button===2)mB=true;return;}if(e.button===0){mA=true;inp.an++;}if(e.button===2){mB=true;inp.bn++;}return;}
  /* si uno toca la pantalla, manda el dedo: nunca se queda sin controles */if(inp.dev==='key'&&e.pointerType==='touch')setDev('touch');
  if(inp.dev!=='touch')return;const c=V.ctl;if(c.aim){fing.set(e.pointerId,'a');inp.an++;return;}
  const side=(e.clientX>innerWidth/2)!==cfg.left;let r;
  if(fps()&&side){for(const[id,v]of[['pa','a'],['pb','b']]){const q=$(id).getBoundingClientRect();if(Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2)<q.width*.62){fing.set(e.pointerId,v);v==='a'?inp.an++:inp.bn++;}}if(!mirad)mirad={id:e.pointerId,x:e.clientX,y:e.clientY};drawPads();return;}
  if(!side)r=c.move?'s':'b';else{r='a';if(c.b&&c.move){const q=$('pb').getBoundingClientRect();if(Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2)<q.width*.68)r='b';}}
  if(c.pose)return;
  if(r==='s'){if(stick)return;stick={id:e.pointerId,x:e.clientX,y:e.clientY,vx:0,vy:0};}else{fing.set(e.pointerId,r);r==='a'?inp.an++:inp.bn++;}drawPads();
});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(inp.dev==='key'){if(fps()&&playing()&&(capt||suelto)&&$('sPause').hidden)gira(clamp(e.movementX,-200,200)*.0024,clamp(e.movementY,-200,200)*.0024);ndc(e);}return;}
  if(mirad&&e.pointerId===mirad.id){gira((e.clientX-mirad.x)*.0062,(e.clientY-mirad.y)*.0048);mirad.x=e.clientX;mirad.y=e.clientY;}
  if(V&&V.ctl.aim&&fing.has(e.pointerId))ndc(e);
  if(stick&&e.pointerId===stick.id){let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y),m=44;if(l>m){stick.x+=x*(1-m/l);stick.y+=y*(1-m/l);x*=m/l;y*=m/l;}stick.vx=x/m;stick.vy=-y/m;drawPads();}});
const up=e=>{if(e.pointerType==='mouse'){if(e.button===0||e.type!=='pointerup')mA=false;if(e.button===2||e.type!=='pointerup')mB=false;return;}fing.delete(e.pointerId);if(mirad&&mirad.id===e.pointerId)mirad=null;if(stick&&stick.id===e.pointerId)stick=null;drawPads();};
addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{clearInput();pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause();}});
for(const b of document.querySelectorAll('#dia button'))b.addEventListener('pointerdown',e=>{e.preventDefault();if(playing()&&inp.dev===(e.pointerType==='mouse'?'key':'touch'))inp.pn.push(+b.dataset.p);});
const held=k=>{for(const v of fing.values())if(v===k)return true;return false;};
function drawPads(){$('pa').classList.toggle('on',held('a'));$('pb').classList.toggle('on',held('b'));$('nub').style.transform=stick?`translate(${stick.vx*50}%,${-stick.vy*50}%)`:'';}
function readPad(dt){
  let g=null,all=[];try{all=[...navigator.getGamepads()].filter(Boolean)}catch{}
  for(const p of all)if(p.index===padIdx)g=p;
  for(const p of all)if(p.buttons.some(b=>b.value>.4)||Math.abs(p.axes[0]||0)>.5||Math.abs(p.axes[1]||0)>.5){g=p;padIdx=p.index;}
  pad=g;const o={x:0,y:0,a:false,b:false};
  if(state==='tocame'&&g&&g.buttons.some(b=>b.value>.4))$('sToca').click();
  if(inp.dev!=='pad'){if(state==='ctl'&&g&&g.buttons.some(b=>b.value>.4))eligeCtl('pad');else if(!g||state!=='ctl')pp={};return o;}
  if(!g){if(habia&&playing()){aviso('Se desconectó el mando');if(!NET.on)pause();}habia=false;return o;}habia=true;
  const b=i=>g.buttons[i]?g.buttons[i].value:0,std=g.mapping==='standard',dz=v=>Math.abs(v)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.76;
  const X=std?0:1,O=std?1:2,Q=std?2:0,TR=3;
  let sx=dz(g.axes[0]||0),sy=-dz(g.axes[1]||0),dx=0,dy=0;if(std){dx=(b(15)>.5)-(b(14)>.5);dy=(b(12)>.5)-(b(13)>.5);}
  o.x=clamp(sx+dx,-1,1);o.y=clamp(sy+dy,-1,1);inp.rx=dz(g.axes[2]||0);inp.ry=-dz(g.axes[std?3:5]||0);
  const n={x:b(X)>.5,o:b(O)>.5,q:b(Q)>.5,t:b(TR)>.5,r2:b(7)>.25,l2:b(6)>.25,r1:b(5)>.5,l1:b(4)>.5,opt:b(9)>.5,tp:b(std?17:13)>.5,L:o.x<-.55,R:o.x>.55,U:o.y>.55,D:o.y<-.55,du:dy>0,dd:dy<0,dl:dx<0,dr:dx>0},hit=k=>n[k]&&!pp[k];
  o.a=n.x||n.r2||n.r1;o.b=n.q||n.l2||n.l1||n.o;if(fps()){o.a=n.r2||n.r1;o.b=n.x;inp.zoom=n.l2||n.l1;}
  if(hit('tp')&&(playing()||state==='pause'))ayuda();
  if(playing()){
    const outed=w.r[cfg.who].out&&w.time-(w.r[cfg.who].outT||0)>.8;
    if(hit('opt'))togglePause();else if(outed&&!NET.on&&hit('x'))start();
    else if(fps()){if(hit('r2')||hit('r1'))inp.an++;if(hit('x'))inp.bn++;if(hit('q'))inp.pn.push(0);}
    else{if(hit('x')||hit('r2')||hit('r1'))inp.an++;if(hit('q')||hit('l2')||hit('l1')||hit('o'))inp.bn++;
      const c=V.ctl;if(c.pose)for(const[k,v]of[['t',0],['du',0],['q',1],['dl',1],['x',2],['dd',2],['o',3],['dr',3]])if(hit(k))inp.pn.push(v);
      if(c.aim){const rx=std?dz(g.axes[2]||0):0,ry=std?-dz(g.axes[3]||0):0,ax=clamp(o.x+rx,-1,1),ay=clamp(o.y+ry,-1,1),s=1.75*dt,a=innerWidth/innerHeight;inp.cx=clamp(inp.cx+ax*Math.abs(ax)**.4*s*(a>1?.85:1.5),-1,1);inp.cy=clamp(inp.cy+ay*Math.abs(ay)**.4*s*(a>1?1.5:.7),-1,1);}}
  }else if(performance.now()-endAt>450){
    if(state==='copa'&&!$('tabB').hidden){if(hit('l1'))$('bMapa').click();if(hit('r1'))$('bGuia').click();}
    if(hit('L'))nav([-1,0]);if(hit('R'))nav([1,0]);if(hit('U'))nav([0,-1]);if(hit('D'))nav([0,1]);
    if(hit('x')){const f=document.activeElement;if(f&&f.click&&f!==document.body)f.click();else nav([0,1]);}
    if(hit('o')){if(state==='cfg')closeCfg();else if(state==='pause')togglePause();else if(state==='end')hub();}
    if(hit('opt')&&state==='pause')togglePause();if(state==='menu'&&!NET.on){if(hit('r1'))pick((cfg.who+1)%5);if(hit('l1'))pick((cfg.who+4)%5);}
  }
  pp=n;return o;
}
/* moverse por los menús con mando o flechas */
function nav([x,y]){
  if(x&&!$('sSala').hidden){eligeLado(x);return;}
  const s=$('ops').hidden?document.querySelector('.scr:not([hidden]),.scr3:not([hidden])'):$('ops');if(!s)return;const L=[...s.querySelectorAll('button,input')].filter(e=>e.offsetParent),f=document.activeElement;
  if(!L.includes(f)){(s.querySelector('.go')||L[0]).focus();return;}
  if(f.type==='range'&&x){f.value=+f.value+x*f.step;f.dispatchEvent(new Event('input'));return;}
  const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},[a,b]=c(f);let B=null,bd=1e9;
  for(const e of L){if(e===f)continue;const[p,q]=c(e),u=(p-a)*x+(q-b)*y,v=Math.abs((p-a)*y)+Math.abs((q-b)*x);if(u<6)continue;const d=u+v*2;if(d<bd){bd=d;B=e;}}
  if(B){B.focus();B.scrollIntoView({block:'nearest'});}
}
function readInput(dt){const g=readPad(dt),k=c=>keys.has(c);
  inp.x=clamp((k('KeyD')||k('ArrowRight'))-(k('KeyA')||k('ArrowLeft'))+(stick?stick.vx:0)+g.x,-1,1);
  inp.y=clamp((k('KeyW')||k('ArrowUp'))-(k('KeyS')||k('ArrowDown'))+(stick?stick.vy:0)+g.y,-1,1);
  inp.a=KA.some(k)||mA||held('a')||g.a;inp.b=KB.some(k)||mB||held('b')||g.b;
  if(fps()&&inp.dev==='key'){inp.a=mA;inp.b=k('Space');const c=k('ShiftLeft')||k('ShiftRight')?1:.78;const l=Math.hypot(inp.x,inp.y)||1;inp.x*=c/Math.max(1,l);inp.y*=c/Math.max(1,l);}miraFps(dt);
  if(inp.dev==='pad'){inp.mx=inp.cx;inp.my=inp.cy;}else{inp.cx=inp.mx;inp.cy=inp.my;}
}
function rumble(ms,a,b=a){
  if(inp.dev==='pad'&&pad&&pad.vibrationActuator){try{const q=pad.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:clamp(a,0,1),weakMagnitude:clamp(b,0,1)});q&&q.catch&&q.catch(()=>{});}catch{}}
  else if(inp.dev==='touch'&&navigator.vibrate&&a>.45){try{navigator.vibrate(Math.min(ms,60))}catch{}}}
/* nombres de botones según el control en uso */
const BTN={key:{a:'Espacio o clic',b:'Shift o clic derecho',move:'WASD o flechas',x:'A y D, o flechas',aim:'Mueve el mouse',mira:'Mueve el mouse',fa:'Clic izquierdo',fz:'Clic derecho',fj:'Espacio',fr:'R',fs:'Shift',pose:'WASD o flechas'},
  pad:{a:'R2 o Equis',b:'L2 o Cuadrado',move:'Stick izquierdo',x:'Stick izquierdo',aim:'Cualquier stick',mira:'Stick derecho',fa:'R2',fz:'L2',fj:'Equis',fr:'Cuadrado',pose:'Triángulo, Cuadrado, Equis, Círculo'},
  touch:{a:'Botón grande',b:'Botón chico',move:'Pulgar del otro lado',x:'Pulgar del otro lado',aim:'Toca donde quieras disparar',pose:'Los cuatro botones'}};
const KEYN={key:['W','A','S','D'],pad:['△','□','✕','○'],touch:['','','','']};
/* botones a la vista mientras juegas: siempre salen al abrir el juego; se quitan con P o con el panel táctil del mando */
let verAyuda=true;function ayuda(){if(!playing()&&state!=='pause')return;verAyuda=!verAyuda;SFX.play('clic',.7);showDev();if(!verAyuda)aviso('Controles ocultos. Vuelven con '+(inp.dev==='pad'?'el panel táctil':'P')+'.');}
function showDev(){
  const c=V&&V.ctl,on=c&&playing(),t=inp.dev==='touch';document.body.classList.toggle('zurdo',cfg.left);document.body.classList.toggle('tactil',t);
  $('pl').hidden=!(on&&t&&c.move);$('pa').hidden=!(on&&t&&c.a&&!c.aim);$('pb').hidden=!(on&&t&&c.b&&!c.aim);$('dia').hidden=!(on&&c.pose);
  if(c){$('pa').textContent=c.a||'';$('pb').textContent=c.b||'';$('pb').classList.toggle('big',!c.move);
    document.querySelectorAll('#dia button').forEach((b,i)=>{b.innerHTML=`<small>${c.names&&inp.dev==='pad'?'':KEYN[inp.dev][i]}</small>${(c.names||Sims.dice.POSE)[i]}`;});
    const n={a:'a',b:'b',move:'move',x:'x',aim:'aim',pose:'pose'},r=[];if(c.move)r.push([c.move,n[c.axis==='x'?'x':'move']]);if(c.aim||c.mira&&!t)r.push([c.aimL||'Apuntar',c.mira?'mira':n.aim]);if(c.a&&!(c.aim&&t))r.push([c.a,n.a]);if(c.b&&!(c.aim&&t))r.push([c.b,n.b]);if(c.pose)r.push([c.poseL||'Posar',n.pose]);if(c.fps){r.length=0;r.push(['Moverte',n.move],['Mirar','mira'],['Disparar',t?n.a:'fa']);if(!t)r.push(['Apuntar','fz']);r.push(['Saltar',t?n.b:'fj']);if(!t)r.push(['Recargar','fr']);if(inp.dev==='key')r.push(['Correr','fs']);}
    $('ctl').innerHTML=r.map(([a,b])=>`<dt>${a}</dt><dd data-k="${b}"></dd>`).join('');
    const y=$('ayuda');y.hidden=!(on&&!t&&!c.pose&&verAyuda);const h=r.concat([['Ocultar','ay']]).map(([a,b])=>`<div class="k_${b}"><i data-k="${b}"></i><b>${a}</b></div>`).join('');if(y.dataset.h!==h){y.dataset.h=h;y.innerHTML=h;}}
}

/* ---------- Sonido provisional ---------- */
let ac,eng,engG;
function audio(){if(cfg.mute)return;try{if(!ac){ac=new(self.AudioContext||self.webkitAudioContext)();ac.sal=ac.createGain();ac.sal.gain.value=cfg.vol**2;ac.sal.connect(ac.destination);}ac.resume();}catch{}}
function tone(f0,f1,d,v=.12,type='square',wait=0){if(!ac||cfg.mute||self.noDraw||self.callo)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.sal);o.start(t);o.stop(t+d);}
const laugh=()=>[0,1,2,3].forEach(i=>tone(430-i*40,300-i*30,.09,.1,'sawtooth',i*.12));

/* ---------- Escena ---------- */
const rend=new THREE.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,200);
rend.setPixelRatio(Math.min(devicePixelRatio||1,2));scene.background=new THREE.Color('#a9adb0');scene.fog=new THREE.Fog('#a9adb0',38,120);
const hemi=new THREE.HemisphereLight('#fff','#7a746c',2.2),sun=new THREE.DirectionalLight('#fff',1.6);sun.position.set(3,9,6);scene.add(hemi,sun);
/* TEXTURA PIXELADA para todo lo que se arma con piezas simples: 'color' o 'color/tipo' (grano, madera, tela, metal, ladrillo, tartan).
   Los píxeles miden lo mismo en cualquier pieza: se proyectan por cara, sin estirarse */
const PXT={},pxTex=t=>{if(PXT[t])return PXT[t];const N=32,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),r=Sims.rng(t.length*97+t.charCodeAt(0)),ru=[...Array(N)].map(()=>r());
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=208+(r()-.5)*22;const m=(i>>1)*7+(j>>1)*13;if(t==='grano'){v+=((m*31)%17<3?-26:0)+((m*17)%23<2?20:0)-(r()<.03?38:0);}
    if(t==='madera'){const q=j>>3;v=196+(ru[(j+((i+q*11)>>4)*3)%N]-.5)*56+(r()-.5)*10;if(j%8===7)v=112;else if(j%8===0)v+=24;if((i+q*13)%N===0)v=124;}
    if(t==='tela')v=((i>>1)+(j>>1))%2?222:190;
    if(t==='metal'){v=204+(ru[j]-.5)*34;if(j%16===15||i%16===15)v=128;if(i%16===2&&j%16===2)v=250;}
    if(t==='ladrillo'){const f=j>>3;v=200+((((i+(f%2)*8)>>4)*37+f*53)%5-2)*11+(r()-.5)*18;if(j%8===7||(i+(f%2)*8)%16===15)v=132;}
    if(t==='tartan')v=200+(r()<.22?-44:r()<.2?36:0);
    v=Math.max(60,Math.min(255,Math.round(v/12)*12));x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,1,1);}
  const q=new THREE.CanvasTexture(c);q.magFilter=q.minFilter=THREE.NearestFilter;q.generateMipmaps=false;q.wrapS=q.wrapT=THREE.RepeatWrapping;return PXT[t]=q;};
const matN=(ct,op={})=>{const[c,t='grano']=ct.split('/'),m=new THREE.MeshLambertMaterial({color:c,flatShading:true,...op}),x={value:null};m.onBeforeCompile=s=>{x.value=pxTex(t);s.uniforms.pxT=x;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPx;').replace('#include <project_vertex>',`#include <project_vertex>
  vPx=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
  if(gl_Position.w>0.){vec2 g=${PS1.grid};gl_Position.xy=floor(gl_Position.xy/gl_Position.w*g+.5)/g*gl_Position.w;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPx;uniform sampler2D pxT;').replace('#include <color_fragment>',`#include <color_fragment>
  vec3 pn=abs(cross(dFdx(vPx),dFdy(vPx)));vec2 pu=pn.y>pn.x&&pn.y>pn.z?vPx.zx:pn.x>pn.z?vPx.zy:vPx.xy;diffuseColor.rgb*=texture2D(pxT,pu*.62+.013).r*1.2;`);};m.customProgramCacheKey=()=>'px';return m;};
const MC={},mat=c=>typeof c!=='string'?new THREE.MeshLambertMaterial({color:c}):MC[c]||(MC[c]=matN(c)),flat=(c,o)=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,...o}),BOX=new THREE.BoxGeometry(1,1,1),UP=new THREE.Vector3(0,1,0),v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const mesh=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,typeof m==='string'?mat(m):m);q.position.set(x,y,z);p.add(q);return q;};
const box=(p,c,x,y,z,sx,sy,sz)=>{const m=mesh(p,BOX,c,x,y,z);m.scale.set(sx,sy,sz);return m;};
const cyl=(p,c,x,y,z,r,h,n=16,r2=r)=>mesh(p,new THREE.CylinderGeometry(r2,r,h,n),c,x,y,z);
const sph=(p,c,x,y,z,r,n=12)=>mesh(p,new THREE.SphereGeometry(r,n,n*.8|0),c,x,y,z);
const tube=(p,c,a,b,r=.045)=>{const d=v3().subVectors(b,a),m=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),8),c);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());return m;};
const hash=n=>{let x=Math.imul(n^0x9E3779B9,0x85EBCA6B);x^=x>>>13;x=Math.imul(x,0xC2B2AE35);return((x^x>>>16)>>>0)/4294967296;};
const COL=['#c49a6c','#b0563f','#cbb692','#8d9aa3','#a8714f','#d3c3a5','#7f8f7d'];
/* Figura simple; rigs.js le pone encima el modelo real cuando carga. Lo demás solo usa g, body, legs, head, arm() y face(). */
const T1=v3(),T2=v3(),T3=v3();
function person(color,opt={}){
  const g=new THREE.Group(),body=new THREE.Group(),m=mat(color);g.add(body);
  mesh(body,new THREE.CapsuleGeometry(.29,.34,4,10),m,0,.8,0);
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.15,.52,0);mesh(l,new THREE.CapsuleGeometry(.12,.28,3,8),opt.pants||'#3d3a42',0,-.26,0);body.add(l);return l;});
  const head=new THREE.Group();head.position.set(0,1.5,0);body.add(head);sph(head,'#c98a5b',0,0,0,.34,14);
  mesh(head,new THREE.SphereGeometry(.36,14,8,0,7,0,1.5),'#1a1414',0,.03,-.03);
  const eyes=[-1,1].map(s=>{const e=sph(head,'#ffffff',s*.13,.03,.3,.075,8);sph(e,'#1a1414',0,0,.055,.035,6);return e;});
  const mouth=box(head,opt.vector?'#ffffff':'#1a1414',0,-.14,.31,.15,.03,.05);
  if(opt.vector){for(const s of[-1,1]){const r=mesh(head,new THREE.TorusGeometry(.11,.022,6,14),'#1a1414',s*.135,.03,.34);r.scale.x=1.1;}box(head,'#1a1414',0,.04,.36,.06,.025,.03);box(body,'#b8860b',-.07,1.13,.27,.12,.1,.06);box(body,'#b8860b',.07,1.13,.27,.12,.1,.06);}
  const arms=[-1,1].map(s=>({s,a:mesh(g,new THREE.CylinderGeometry(.075,.075,1,8),m),h:sph(g,'#c98a5b',0,0,0,.1,8)}));
  const simple=[];g.traverse(o=>{if(o.isMesh)simple.push(o);});
  const p={g,body,legs,head,eyes,mouth,simple,color,who:opt.vector?'vector':opt.who,hand:[v3(),v3()],pan:0,fist:false,
    /* lleva la mano s (0 izq, 1 der) a un punto del grupo; en el cuerpo si inBody */
    arm(s,x,y,z,inBody=true){const r=arms[s];p.hand[s].set(x,y,z).in=inBody;if(p.rig)return;body.updateMatrix();T1.set(r.s*.3,1.06,0).applyMatrix4(body.matrix);T2.set(x,y,z);if(inBody)T2.applyMatrix4(body.matrix);r.h.position.copy(T2);r.a.position.addVectors(T1,T2).multiplyScalar(.5);T3.subVectors(T2,T1);const L=T3.length()||1;r.a.scale.y=L;r.a.quaternion.setFromUnitVectors(UP,T3.divideScalar(L));},
    face(pan,smile=0){p.pan=pan;p.smile=smile;for(const e of eyes)e.scale.setScalar(1+pan*.55);mouth.scale.set(.15+.02*pan+smile*.08,.03+.17*pan+smile*.05,.05);},
    reset(){p.fist=false;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);g.visible=true;body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.setScalar(1);head.rotation.set(0,0,0);for(const l of legs)l.rotation.set(0,0,0);p.face(0);p.arm(0,-.52,.55,.08);p.arm(1,.52,.55,.08);},
    /* caminar: k = velocidad 0..1 */
    walk(k,T,ph=0){const s=Math.sin(T*13+ph)*k;legs[0].rotation.x=s*.9;legs[1].rotation.x=-s*.9;body.position.y=Math.abs(Math.cos(T*13+ph))*.07*k;p.arm(0,-.42,.62+Math.abs(s)*.08,-s*.38+.1);p.arm(1,.42,.62+Math.abs(s)*.08,s*.38+.1);}};
  p.reset();if(p.who){RIG.list.push(p);dress(p);if(!p.rig&&!RIG.ready)for(const m of simple)m.visible=false;}return p;
}
const ringMesh=()=>{const r=mesh(new THREE.Group(),new THREE.RingGeometry(.44,.56,28),flat('#fff'));r.rotation.x=-Math.PI/2;return r;};
/* chispas y salpicaduras */
const bits=Array.from({length:160},()=>{const m=box(scene,flat('#fff',{fog:false}),0,0,0,.1,.1,.1);m.visible=false;m.t=0;m.v=v3();return m;});let bi=0;
function burst(x,y,z,c,n=10,sp=4,s=.12,g=12){if(self.noDraw)return;for(let i=0;i<n;i++){const m=bits[bi++%160];m.position.set(x,y,z);m.material.color.set(c);const a=Math.random()*6.28,u=Math.random();m.v.set(Math.cos(a)*sp*u,sp*(.4+Math.random()*.8),Math.sin(a)*sp*u);m.scale.setScalar(s*(.6+Math.random()*.8));m.t=.75;m.gr=g;m.visible=true;}}
function drawBits(dt){for(const m of bits)if(m.visible){m.t-=dt;if(m.t<=0){m.visible=false;continue;}m.v.y-=m.gr*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=dt*9;m.rotation.y+=dt*7;}}
/* Coloca la cámara para que entre un área de W x H alrededor de T, vista desde D, dejando libre lo que ocupan marcadores y botones (px) */
function frameCam(T,D,W,H,fov=42,ins={}){
  const w=innerWidth,h=innerHeight,tall=h>w,touch=inp.dev==='touch',q=U,t=(ins.t??(h<=480?84:104))*q,b=(DEMO.on&&!tall?h<=480?100:128:ins.b??(tall&&touch?210:6))*q,r=(ins.r||0)*q,uw=w-r,uh=Math.max(120,h-t-b);
  cam.fov=tall?Math.min(62,fov*1.35):fov;const k=Math.tan(cam.fov*Math.PI/360),l=Math.hypot(...D),d=Math.max(H/2*(h/uh)/k,W/2*(w/uw)/(k*w/h));
  cam.position.set(T[0]+D[0]/l*d,T[1]+D[1]/l*d,T[2]+D[2]/l*d);cam.lookAt(T[0],T[1],T[2]);cam.setViewOffset(w,h,(r*(cfg.left?-1:1))/2,-(t+uh/2-h/2),w,h);cam.updateMatrixWorld();
}
const tags=CAST.map(([n,c])=>{const d=document.createElement('div');d.className='tag';d.style.setProperty('--c',c);d.innerHTML='<span></span><i><b></b></i>';d.firstChild.textContent=n;$('tags').append(d);return d;});
function tag(i,x,y,z,bar=null,red=false){const d=tags[i];T1.set(x,y,z).project(cam);if(T1.z>1){d.style.display='none';return;}d.style.display='';d.style.transform=`translate(${(T1.x*.5+.5)*innerWidth-33*U}px,${(-T1.y*.5+.5)*innerHeight-22*U}px)`;d.lastChild.hidden=bar===null;if(bar!==null){const b=d.lastChild.firstChild;b.style.transform=`scaleX(${clamp(bar,0,1)})`;b.style.background=red?'#d50302':'';}}
const noTags=()=>tags.forEach(d=>d.style.display='none');
/* textos flotantes: puntos, risas */
function pop(txt,x,y,z,c='#fff'){if(self.noDraw)return;T1.set(x,y,z).project(cam);const d=document.createElement('div');d.className='pop';d.textContent=txt;d.style.color=c;d.style.left=(T1.x*.5+.5)*100+'%';d.style.top=(-T1.y*.5+.5)*100+'%';$('hud').append(d);setTimeout(()=>d.remove(),900);}
const txt=(id,s)=>{const e=$(id);if(e._t!==s){e._t=s;e.textContent=s;}};
const warn=(s,k='')=>{const e=$('warn');if(e._t!==s+k){e._t=s+k;e.textContent=s;e.className=k;}};
let chipSig='';
function chips(vals){const s=JSON.stringify(vals)+cfg.who;if(s===chipSig)return;chipSig=s;$('chips').innerHTML=vals.map((v,i)=>v===null?'':`<div class="${i===cfg.who?'me':''}${v.out?' out':''}" style="--c:${CAST[i][1]}"><span>${CAST[i][0]}</span> <b>${v.v}</b></div>`).join('');}
function bar(k,cls='',msg=''){$('yo').hidden=k===null&&!msg;$('bar').hidden=k===null;if(k!==null)$('bar').firstChild.style.transform=`scaleX(${clamp(k,0,1)})`;const b=$('bar');if(b.className!==cls)b.className=cls;txt('msg',msg);}
const danger=k=>{$('danger').style.opacity=clamp(k,0,.9);};

/* botón 3D grande que dice qué apretar: 'a', 'b', 'move', 'x', 'aim', 'pose', 'p0'..'p3'; con ! va golpeando */
const guia=k=>{const e=$('gui'),h=!k;if(e.hidden!==h)e.hidden=h;if(k&&e.dataset.k!==k)e.dataset.k=k;};
