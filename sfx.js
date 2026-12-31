/* EFECTOS Y AMBIENTE. Muestras de uso libre (CC0) a 22 kHz y 8 bits; el juego solo dice qué pasó. */
const SFX=(()=>{
  const B={},A={};let bus,amb,now='',src,ga,next=3,mot,mg,mf,pide=null,racha={};
  const V={};/* cuántas variantes tiene cada nombre: salto0, salto1… */
  function carga(){if(pide||!ac)return;bus=ac.createGain();bus.gain.value=.9;const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;bus.connect(c).connect(ac.sal);amb=ac.createGain();amb.connect(ac.sal);
    pide=trae('assets/fx.json').then(r=>{if(!r.ok)throw 0;return r.json();}).then(J=>{for(const k in J){const s=atob(J[k]),b=ac.createBuffer(1,s.length,22050),d=b.getChannelData(0);for(let i=0;i<s.length;i++){const x=s.charCodeAt(i)/127.5-1;d[i]=Math.sign(x)*(Math.pow(256,Math.abs(x))-1)/255;}B[k]=b;const m=k.match(/^(.*?)(\d)$/);if(m&&m[1]!=='mal'&&m[1]!=='bien')V[m[1]]=Math.max(V[m[1]]||0,+m[2]+1);}SFX.listo=true;}).catch(()=>{pide=null;});}
  /* v volumen, p tono, a lado (-1 a 1), t espera, d destino */
  function play(n,v=1,p=1,a=0,t=0,d){if(!SFX.listo||cfg.mute||self.noDraw||ac.state!=='running')return;const b=B[V[n]?n+(Math.random()*V[n]|0):n];if(!b)return;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=p*(.95+Math.random()*.1);g.gain.value=v;s.connect(g);if(a&&ac.createStereoPanner){const q=ac.createStereoPanner();q.pan.value=clamp(a,-1,1);g.connect(q).connect(d||bus);}else g.connect(d||bus);s.start(ac.currentTime+t);return s;}
  /* evento de cada juego → sonido. m: te pasó a ti; q: volumen según eso */
  const E={
    combi(f,m,q){if(f.k==='bump'){play('rompe',1);play('boing',.35,1.2,0,.12);}if(f.k==='tired'&&m)play('cansado',.9);if(f.k==='out'){play('caida',q,1);play('bonk',q*.8,1,0,.95);if(m)play('risa',.8,1,0,1.2);}},
    puerta(f,m,q){if(f.k==='open')play('puerta',.9);if(f.k==='swap'){play('cambia',1);play('risa',.5);}if(f.k==='jump'&&m)play('salto',.7);if(f.k==='in')play('entra',m?.9:.4,m?1:.85);if(f.k==='bonk')play('bonk',q);if(f.k==='go'){play('arranca',.8);play('claxon',.5,1,.3,.5);}if(f.k==='out'&&m){play('caida',.8);play('risa',.7,1,0,.8);}},
    ceviche(f,m){if(f.k==='cut')play('corte',m?.75:.12,m?1:1.15);if(f.k==='plate')play('plato',m?.9:.22);if(f.k==='cry')play('llanto',m?1:.35,m?1:1.2);if(f.k==='wrong'&&m)play('mal',.8);if(f.k==='swap'){play('cambia',.7);play('risa',.7);}},
    malecon(f,m,q){if(f.k==='dash')play('zas',m?.8:.3);if(f.k==='hit'){play(f.br?'boing':'golpe',m||mine(f.j)?1:.4);}if(f.k==='ring'){play('quiebra',1);play('caida',.4,.8);}if(f.k==='wind')play('viento',.8);if(f.k==='out')play('caida',q);if(f.k==='agua')play('agua',q);},
    dice(f,m,q){if(f.k==='cmd')play('clic',.8,f.says?1:.9);if(f.k==='ok'&&m)play('bien',.8);if(f.k==='hold'&&m)play('bien2',.8);if(f.k==='fail'||f.k==='out'){play(m?'mal2':'mal',m?.9:.4);play('caida',q*.8,1,0,.3);if(m)play('risa',.9,1,0,.5);else if(Math.random()<.5)play('risas',.35);}},
    pajaros(f,m){if(f.k==='hit'){play('corcho',m?1:.2);if(m){play(f.b===2?'paloma':'graznido',.9,f.b===1?1.25:1);play(f.p>0?'entra':'mal',.6,1,0,.1);}else play('graznido',.18);}if(f.k==='miss')play('corcho',m?1:.12);if(f.k==='miss'&&m)play('risa',.55,1,0,.1);},
    rappi(f,m,q){const l=clamp((w.r[f.i].x-w.r[cfg.who].x)/6,-1,1),near=Math.abs(w.r[f.i].d-w.r[cfg.who].d)<25;if(!m&&!near)return;if(f.k==='hit'){const n=['cono','bache','perro','choque'][f.b];play(n,m?1:.3,1,l);if(f.b===3)play('claxon',m?.8:.2,1,l,.25);if(f.b===2&&m)play('frena',.5);}if(f.k==='drop'){play('pedido',m?1:.3,1,l);if(m)play('risa',.5,1,0,.7);}if(f.k==='got'&&m)play('bien',.8);if(f.k==='done')play(m?'aplauso':'bien2',m?1:.4);},
    selfie(f,m,q){if(f.k==='flash')play('flash',1);if(f.k==='fake')play('risa',.9);if(f.k==='res'&&m)play(f.ok?'bien':'mal2',.8,1,0,.25);if(f.k==='dash'&&m)play('zas',.8);if(f.k==='hit')play('codazo',m||mine(f.j)?1:.4);},
    formas(f,m){if(f.k==='hide'&&w.rev)play('risa',.8);if(f.k==='key'&&m)play('clic',.5);if(f.k==='ok')play('bien',m?.9:.25);if((f.k==='bad'||f.k==='late')&&m){play('mal2',.9);play('risa',.4,1,0,.4);}},
    cohete(f,m,q){if(f.k==='throw')play('lanza',m?1:.5);if(f.k==='give'&&f.why!=='start')play('agarra',m?1:.4,m?1:1.15);if(f.k==='dash'&&m)play('zas',.8);if(f.k==='boom'){play('explota',1);play('grito',.8,1.1,0,.15);play('fuego',.7,1,.4,.6);play('risa',.5,1,0,1.2);}}};
  /* fondo de cada lugar: bucle, volumen y sonidos sueltos [nombre, volumen, tono mínimo, tono máximo], cada cuántos segundos */
  const calle=[['claxon',.3,.7,1.3],['claxon',.22,.8,1.2],['perro',.2,.8,1.3],['corneta',.26,.8,1],['timbre',.25,.9,1.1],['frena',.12,.8,1],['arranca',.14,.9,1.2],['pajaro',.3,.9,1.1]];
  const F={combi:['calle',.55,calle,1.6,3.6],puerta:['calle',.6,calle,1.6,4],rappi:['calle',.5,calle,1.4,3.2],
    cohete:['noche',.55,[['fuego',.55,.7,1.2],['fuego',.4,.8,1.1],['perro',.22,.8,1.2],['grito',.08,.9,1.2],['corneta',.28,.9,1.2],['claxon',.16,.8,1.2]],.9,2.4],
    pajaros:['azotea',.55,[['perro',.2,.8,1.2],['gallo',.3,.9,1.1],['pajaro',.4,.9,1.1],['claxon',.1,.7,1]],2,5],
    selfie:['plaza',.5,[['pajaro',.35,.9,1.1],['campana',.35,.6,.8],['corneta',.18,.9,1.1],['perro',.15,.9,1.1]],2.5,6],
    malecon:['mar',.6,[['gaviota',.5,.9,1.1]],2,5],ceviche:['cocina',.38,[['sarten',.3,.9,1.1]],3,7],formas:['patio',.4,[['campana',.2,1,1.1],['pajaro',.3,.9,1.1]],4,9],dice:['teatro',.45,[['risas',.12,.9,1.1]],6,12]};
  const DUR=14,PRE=.2,get=n=>(Object.keys(A).forEach(k=>{if(k!==n&&k!==now&&Object.keys(A).length>2)delete A[k];}),A[n])||(A[n]=trae('assets/a_'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((s,f)=>ac.decodeAudioData(b,s,f))).catch(()=>{delete A[n];return null;}));
  async function fondo(n){if(now===n)return;now=n;const o=src,g=ga;src=null;if(o){g.gain.setTargetAtTime(0,ac.currentTime,.15);o.stop(ac.currentTime+.9);}if(!n)return;const b=await get(n);if(!b||now!==n)return;src=ac.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+DUR;ga=ac.createGain();ga.gain.value=0;src.connect(ga).connect(amb);src.start(0,PRE+Math.random()*8);ga.gain.setTargetAtTime(1,ac.currentTime,.3);}
  for(const k in X3.sfx){E[k]=(f,m,q)=>X3.sfx[k](f,m,q,play);F[k]=F[X3.amb[k]];}
  return{listo:false,play,B,F,get fondo(){return now;},
    ev(f){if(SFX.listo){const m=mine(f.i);E[cur](f,m,m?1:.45);}},
    step(dt){if(!ac||self.noDraw)return;carga();if(!SFX.listo)return;const run=state==='run'||state==='count'||state==='over',q=F[cur];fondo(run||state==='pause'?q[0]:state==='copa'?(COPA.esTab()?'plaza':'teatro'):'');amb.gain.setTargetAtTime(cfg.mute?0:q[1]*(state==='pause'?.35:1),ac.currentTime,.15);
      if(run&&(next-=dt)<=0){next=q[3]+Math.random()*(q[4]-q[3]);const s=q[2][Math.random()*q[2].length|0];play(s[0],s[1],s[2]+Math.random()*(s[3]-s[2]),Math.random()*1.8-.9,0,amb);}
      if(cur==='pajaros'&&state==='run'){const l=w.r[cfg.who].rl>0;if(l&&!racha.rl)play('recarga',.9);racha.rl=l;}
      /* motor: combi y motos con la misma muestra, a otro tono */
      const e=run&&V_eng();if(e&&!mot){mot=ac.createBufferSource();mot.buffer=B.motor;mot.loop=true;mg=ac.createGain();mg.gain.value=0;mf=ac.createBiquadFilter();mf.type='lowpass';mot.connect(mf).connect(mg).connect(ac.sal);mot.start();}
      if(mot){const o=w.r[cfg.who],mo=cur==='rappi';mg.gain.setTargetAtTime(e&&!cfg.mute?(mo?(o.tb?.5:.34):cur==='puerta'?.3:.42):0,ac.currentTime,.12);if(e){mot.playbackRate.setTargetAtTime(mo?1.1+o.v*.055:cur==='combi'?.72+.2*w.P.speed+Math.abs(w.f)*.16:.75,ac.currentTime,.12);mf.frequency.setTargetAtTime(mo?2600:900,ac.currentTime,.1);}}
    }};
  function V_eng(){return VM.games[cur].engine;}
})();
/* mientras suenan las muestras, los pitidos viejos de los eventos se callan */
const conSfx=(k,fn)=>{self.callo=SFX.listo&&!(cur==='formas'&&(k==='show'||k==='key'));try{fn();}finally{self.callo=false;}};
