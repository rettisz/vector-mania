/* MÚSICA: bucles con sonido de consola. El tono y la velocidad siguen a la partida. */
const MUS=(()=>{
  /* n: archivo; dur: lo que dura el bucle; b: velocidad base (sirve para que un mismo tema suene distinto en otro juego) */
  const DUR={"menu": 32.542766, "combi": 50.649796, "puerta": 56.884354, "malecon": 56.879546, "dice": 34.908934, "rappi": 35.672653, "selfie": 32.549841, "jugada": 32.008435, "campeon": 30.47619, "ceviche": 44.81424, "pajaros": 45.713288},PRE=.2;
  const G={combi:['combi',1],puerta:['puerta',1],ceviche:['ceviche',1],malecon:['malecon',1],dice:['dice',1],pajaros:['pajaros',1],rappi:['rappi',1],selfie:['selfie',1],formas:['jugada',.97],cohete:['malecon',.94]};
  /* cuánto se acelera (1 = normal) según lo que pasa en cada juego */
  const R={
    combi:(w,o)=>1+.12*clamp(w.t/w.tr.T,0,1)-(o.out?0:Math.abs(w.f)*.035+(o.tired?.05*Math.sin(VM.T*9):0))-VM.jolt*.08,
    puerta:w=>w.ph==='open'?1+.2*clamp(w.pt/w.P.time,0,1):w.ph==='go'?.94:1,
    ceviche:(w,o)=>(o.cry?.8+.03*Math.sin(VM.T*7):1)*(w.P.T-w.time<10?1.12:1),
    malecon:w=>1+.045*w.ring,
    dice:w=>1+.24*clamp(w.k/w.c.length,0,1),
    pajaros:w=>w.P.T-w.time<10?1.14:1+.05*w.time/w.P.T,
    rappi:(w,o)=>o.fall||o.stun?.78:.92+.12*clamp(o.v/18.5,0,1)+(o.tb?.07:0),
    selfie:w=>w.ph==='show'?.9:1+.16*clamp((w.pt-w.at+1.6)/1.6,0,1),
    formas:w=>w.ph==='go'?1+.16*clamp(w.pt/w.tA,0,1):.95,
    cohete:w=>w.ph==='run'?1+.42*clamp(w.pt/w.T,0,1)**1.6:.7};
  Object.assign(G,X3.mus);Object.assign(R,X3.rit);
  const B={};let src,gain,lp,now='',rate=1,out=0;
  /* cada tema ya abierto ocupa unos 6 MB de memoria: se guardan abiertos solo los 3 últimos y el resto queda comprimido */
  const Z={},uso=[],get=n=>{const i=uso.indexOf(n);if(i>=0)uso.splice(i,1);uso.push(n);while(uso.length>3)delete B[uso.shift()];return B[n]||(B[n]=(Z[n]||(Z[n]=trae('assets/m_'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(e=>{delete Z[n];throw e;}))).then(b=>new Promise((s,f)=>ac.decodeAudioData(b.slice(0),s,f))).catch(()=>{delete B[n];return null;}));};
  async function play(n){if(now===n)return;now=n;const old=src,og=gain,t=ac.currentTime;src=null;if(old){og.gain.setTargetAtTime(0,t,.08);old.stop(t+.5);}
    const b=await get(n);if(!b||now!==n)return;src=ac.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+DUR[n];gain=ac.createGain();gain.gain.value=0;src.connect(gain).connect(lp);src.playbackRate.value=rate;src.start(0,PRE);gain.gain.setTargetAtTime(1,ac.currentTime,.06);}
  return{G,R,get rate(){return rate;},get now(){return now;},
    pre(k){if(ac)get(G[k][0]);},
    /* una vez por cuadro */
    step(dt){
      if(!ac||self.noDraw)return;if(!lp){lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=11000;MUS.vol=ac.createGain();lp.connect(MUS.vol).connect(ac.sal);}
      if(state==='tocame')return;
      const o=w.r[cfg.who],game=state==='count'||state==='run'||state==='over'||state==='pause'||(state==='cfg'&&from==='pause'),me=G[cur];
      const n=game?me[0]:state==='end'?(o.gane?'campeon':'jugada'):state==='cfg'&&from==='end'?now:PT.musica()[0];play(state==='copa'?COPA.musica()[0]:state==='pre'&&NET.on?me[0]:n);
      let r=1,f=11000,v=.5;if(state==='copa'){const[m,k]=COPA.musica();r=k;}
      if(game){r=me[1]*R[cur](w,o);if(o.out&&state==='run'){out+=dt;if(out<.9){r*=Math.max(.12,1-out*1.25);}else{r*=.9;f=1100;}}else out=0;/* al perder, la cinta se frena */
        if(cur==='ceviche'&&o.cry)f=900;if(state==='pause'||state==='cfg'){r=me[1]*.86;f=480;v=.3;}if(state==='over')r*=.8;}
      else{out=0;if(n===PT.musica()[0]&&state!=='end')r=PT.musica()[1];if(state==='end')r=o.gane?1:.9;if(state==='pre'||state==='cfg'){f=NET.on?2600:900;v=.34;}if(state==='copa'){f=11000;v=.36;}if(state==='end')r=o.gane?1:.9;}
      rate=clamp(r,.12,1.6);const t=ac.currentTime;if(src)src.playbackRate.setTargetAtTime(rate,t,.07);lp.frequency.setTargetAtTime(f,t,.09);MUS.vol.gain.setTargetAtTime(cfg.mute||game&&V.mudo&&V.mudo(w)?0:v*(VOZ.on?.45:1),t,.05);
    }};
})();
