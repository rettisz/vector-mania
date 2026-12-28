/* REGLAS DE LOS MINIJUEGOS. Sin gráficos ni navegador: cambiar lo visual no toca este archivo.
   Cada juego: make(semilla, P, jugadores) -> mundo, step(mundo, entradas, dt), bot(semilla, habilidad, i) -> f(mundo) -> entrada, rank(mundo).
   Entrada: x,y (-1..1, y arriba), a/b (mantener), aP/bP (recién apretado), pose (-1 o 0..3), ax,ay (mira), as (ayuda de puntería). */
const Sims = (() => {
  const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k;
  const rng=s=>{const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};Object.defineProperty(f,'s',{get:()=>s,set:v=>{s=v;}});return f;};  // .s: se puede guardar y reponer por donde va
  const NIL={x:0,y:0,a:false,b:false,aP:false,bP:false,pose:-1,ax:0,ay:0,as:0};
  const mk=()=>({...NIL});
  const alive=w=>w.r.filter(o=>!o.out);
  /* quién juega: `hay` lo decide la sala. Al que no está se le marca `aus`: no entra, no choca, no puntúa. pr = los que sí están */
  const S={clamp,lerp,rng,NIL,hay:()=>true};
  const pr=S.pr=w=>w.r.filter(o=>!o.aus),fila=S.fila=(n,f)=>Array.from({length:n},(_,i)=>{const o=f(i);if(n===5&&!S.hay(i)){o.aus=1;o.out=true;if('done'in o)o.done=true;}return o;}),vidas=S.vidas=w=>{const L=pr(w);if(L.length<4)for(const o of L)o.vid=2;};

  /* ===== 1. Barandal de la combi ===== */
  S.combi=(()=>{
  const DEF = {stam:100, force:1, speed:1, drain:1, regen:1, bots:.7};
  const R = {
    gripIn:.18, gripOut:.08,      // segundos en cerrar y abrir la mano
    loose:.16, hold:1.7,         // fuerza que aguantas suelto / lo que suma el agarre
    leanGood:.38, leanBad:.35,     // inclinarse bien resta, mal suma
    slip:1.7, steady:.7,          // qué tan rápido pierdes y recuperas el equilibrio
    drainBase:13, drainForce:40,   // stamina por segundo
    regen:17, regenDelay:.25,
    unlock:42,                    // agotado: hay que recuperar esto para volver a agarrarse
    arrive:100, bonus:50
  };

  function raw(seed){
    const r = rng(seed), ev = [], T = 68; let t = 4.2, rest = 17, last = 0;
    const curve = (dir,str,dur) => { ev.push({k:'curve',dir,str:clamp(str,.4,1.3),t,dur}); t += dur; last = dir; };
    curve(r()<.5?-1:1,.45,1.8); t += 2.4;                  // la primera enseña
    ev.push({k:'bump',str:.4,t,dur:.35}); t += 2.2;
    while (t < T-9.5) {
      const p = t/T;
      if (t > rest) { t += 1.4; rest += 17; }
      if (r() < .74) {
        const dir = r()<.68 ? -last||1 : last||1;
        const str = .55+.6*p+(r()-.45)*.4;
        curve(dir,str,1.3+r()*1.3);
        if (r() < .1+.3*p) { t += .3; curve(-dir,str*.9,1.1+r()*.7); }   // curva en S
      } else { ev.push({k:'bump',str:.35+.3*p*r()+.1*p,t,dur:.35}); t += .35; }
      t += 2.1-1.0*p+r()*.9;
    }
    t = Math.max(t,T-6.2); curve(-last,1.15,1.9);          // la última siempre es brava
    return {ev,T:Math.max(T,t+2.5),seed};
  }
  /* Toda ruta se prueba antes: si jugando bien no se puede llegar con margen, se arma otra */
  const easy = {...DEF};
  function track(seed){
    for (let k=0;;k++) {
      const tr=raw(seed+k*101), w={tr,t:0,time:0,P:easy,f:0,over:false,fx:[],r:[rider(0)]}, q={a:false,x:0}, o=w.r[0]; let low=100;
      while (!w.over) {
        q.a=tr.ev.some(e=>e.t<w.t+.3&&e.t+e.dur>w.t-.05); q.x=Math.sign(w.f);
        step(w,[q],1/60); if(o.st<low) low=o.st;
      }
      if ((o.done&&low>8)||k>40) return tr;
    }
  }
  const env = (e,t) => { const x=(t-e.t)/e.dur; if(x<=0||x>=1) return 0; const a=.24, k=x<a?x/a:x>1-a?(1-x)/a:1; return k*k*(3-2*k); };
  const turn = (tr,t) => { let f=0; for (const e of tr.ev) if (e.k==='curve' && t>e.t && t<e.t+e.dur) f += e.dir*e.str*env(e,t); return f; };

  const rider = id => ({id,grip:0,lean:0,st:100,slip:0,idle:0,out:false,tired:false,outT:0,outDir:0,done:false,score:0,need:0});
  function world(seed,P,n=5){ return {tr:track(seed),t:0,time:0,P,f:0,over:false,fx:[],r:fila(n,i=>{const o=rider(i);o.st=P.stam;return o;})}; }

  /* inputs: [{a:agarrarse, x:-1..1 inclinarse}] uno por pasajero */
  function step(w,inputs,dt){
    const P=w.P, t0=w.t; w.fx.length=0; w.time+=dt; w.t+=dt*P.speed;
    const curve=turn(w.tr,w.t); w.f=curve*P.force*P.speed;
    const F=Math.abs(w.f), dir=Math.sign(w.f);
    const bumps=w.tr.ev.filter(e=>e.k==='bump'&&e.t>t0&&e.t<=w.t);
    for (const b of bumps) w.fx.push({k:'bump',str:b.str});
    w.r.forEach((o,i)=>{
      if (o.out||o.done) return;
      const q=inputs[i]||NIL;
      o.lean += clamp(clamp(q.x,-1,1)-o.lean,-dt*7,dt*7);
      const can=q.a&&!o.tired;
      o.grip=clamp(o.grip+(can?dt/R.gripIn:-dt/R.gripOut),0,1);
      const m=o.lean*dir;
      o.need=F*(1-(m>0?R.leanGood*m:R.leanBad*m));
      if (can) { o.st-=(R.drainBase+R.drainForce*o.need)*P.drain*dt; o.idle=0; }
      else { o.idle+=dt; if(o.idle>R.regenDelay) o.st+=R.regen*P.regen*dt; }
      for (const b of bumps) { if (o.grip>.6) o.st-=5*P.force; else o.slip+=b.str*P.force; }
      o.st=clamp(o.st,0,P.stam);
      if (o.st<=0&&!o.tired) { o.tired=true; w.fx.push({k:'tired',i}); }
      if (o.tired&&o.st>=Math.min(R.unlock,P.stam*.6)) o.tired=false;
      const ex=o.need-(R.loose+R.hold*o.grip);
      o.slip=Math.max(0,o.slip+(ex>0?ex*R.slip:-R.steady*(1+o.grip))*dt);
      if (o.slip>=1) { o.out=true; o.outT=w.time; o.outDir=-(dir||Math.sign(o.lean)||(i%2?1:-1)); w.fx.push({k:'out',i}); }
    });
    if (w.t>=w.tr.T) for (const o of pr(w)) if(!o.out&&!o.done){ o.done=true; o.score=R.arrive+Math.round(R.bonus*o.st/P.stam); }
    w.over=pr(w).every(o=>o.out||o.done);
  }

  /* Bots: usan los mismos dos controles que una persona y se equivocan por curva, no por trampa */
  function bot(seed,skill,idx){
    const r=rng(seed), plan=new Map(), base=clamp(skill+(r()-.5)*.35,0,1);
    const out={a:false,x:0};
    return w=>{
      const t=w.t; out.a=false; out.x=0;
      const me=w.r[idx];
      for (const e of w.tr.ev) {
        if (e.t>t+1.2||e.t+e.dur<t-.8) continue;
        let p=plan.get(e);
        if (!p) { p={early:.05+r()*.5-(r()<.22*(1-base)?.75:0),late:r()*.55*(1.2-base),dir:r()<.45+.5*base?e.dir:r()<.5?0:-e.dir,skip:e.k==='bump'?r()<.6-.35*base:r()<.03+.05*(1-base)}; plan.set(e,p); }
        const a=t>e.t-p.early, b=t<e.t+e.dur+p.late-(e.k==='curve'?.12:0);
        if (a&&b&&(!p.skip||me.slip>.45)) out.a=true;
        if (e.k==='curve'&&t>e.t-.15&&t<e.t+e.dur) out.x=p.dir;
      }
      if (me.slip>.55&&w.f) out.a=true;
      return out;
    };
  }
  const make=(seed,P,n)=>world(seed,P,n);
  const rank=w=>w.r.map((o,i)=>({i,score:o.score,key:o.done?1e4+o.st:o.outT,txt:o.done?'Llegó con '+Math.round(o.st/w.P.stam*100)+'%':'Voló a los '+Math.round(o.outT)+' s'})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
  const PAR=[['stam','Stamina máxima',40,200,5],['drain','Gasto al agarrarse',.4,2,.05],['regen','Recuperación al soltarse',.4,2,.05],['force','Fuerza de las curvas',.4,1.8,.05],['speed','Velocidad de la combi',.6,1.8,.05]];
  return {DEF,R,PAR,DT:1/120,track,turn,make,step,bot,rank};
  })();

  /* ===== 2. Puerta de la combi: sillas musicales con puertas raras ===== */
  S.puerta=(()=>{
    const DEF={time:6.5,speed:1,trick:1};
    const PAR=[['time','Segundos con la puerta abierta',3.5,10,.5],['speed','Velocidad al correr',.6,1.6,.05],['trick','Trampas de Vector',0,2,.1]];
    const R={v:5,crouch:.5,air:.56,stun:.5,door:.66,X:7.4,Z0:.45,Z1:5.6};
    // puerta 0: normal, 1: baja (agáchate), 2: alta (salta)
    function round(w){
      const r=w.rng, a=alive(w); w.n++; w.seats=Math.max(1,a.length-1); w.in=0; w.ph='in'; w.pt=0; w.need=null;
      const k=w.n===1?1:w.n===2?2:Math.floor(r()*3), x=(r()*2-1)*5;
      const fake=w.n>1&&r()<.45*w.P.trick, sw=w.n>2&&r()<.55*w.P.trick;
      w.d={x,k,fake:fake?clamp(x+(x>0?-1:1)*(3.5+r()*3),-5.4,5.4):null,sw:sw?1.1+r()*.9:null,k2:(k+1+Math.floor(r()*2))%3};
      const ord=a.map(o=>[r(),o]).sort((p,q)=>p[0]-q[0]);
      ord.forEach(([,o],i)=>{o.x=(i-(a.length-1)/2)*1.8;o.z=4.7;o.vx=o.vz=0;o.in=false;o.air=0;o.stun=0;o.cr=false;});
    }
    function make(seed,P,n){ const w={P,rng:rng(seed),time:0,n:0,over:false,fx:[],bus:-30,k:0,r:fila(n,i=>({id:i,x:0,z:0,vx:0,vz:0,air:0,stun:0,cr:false,in:false,out:false,outT:0,won:0,face:0}))}; vidas(w); round(w); return w; }
    const ease=k=>1-(1-k)*(1-k)*(1-k);
    function step(w,ins,dt){
      const P=w.P,d=w.d; w.fx.length=0; w.time+=dt; w.pt+=dt;
      if(w.ph==='in'){ const T0=1.5; w.k=d.k;
        if(d.fake!==null){ w.bus=w.pt<T0?lerp(-30,d.fake,ease(w.pt/T0)):w.pt<T0+.55?d.fake:lerp(d.fake,d.x,ease(clamp((w.pt-T0-.55)/.55,0,1))); if(w.pt>T0+1.1)open(); }
        else { w.bus=lerp(-30,d.x,ease(clamp(w.pt/T0,0,1))); if(w.pt>T0)open(); } }
      else if(w.ph==='open'){ if(d.sw!==null&&w.pt>d.sw){w.k=d.k2;d.sw=null;w.fx.push({k:'swap'});} if(w.pt>P.time||w.in>=w.seats)go(); }
      else { w.bus+=(4+w.pt*26)*dt; if(w.pt>1.7){ if(alive(w).length<=1||w.n>=12)w.over=true; else round(w); } }
      function open(){w.ph='open';w.pt=0;w.bus=d.x;w.fx.push({k:'open'});}
      function go(){w.ph='go';w.pt=0;w.fx.push({k:'go'}); if(w.in>0)for(const o of alive(w)){ if(o.in){o.won++;} else if(o.vid>1){o.vid--;w.fx.push({k:'vida',i:o.id});} else {o.out=true;o.outT=w.time;w.fx.push({k:'out',i:o.id});} } else w.need='Nadie subió';}
      for(const o of pr(w)){ if(o.out||o.in)continue; const q=ins[o.id]||NIL;
        o.stun=Math.max(0,o.stun-dt); if(o.air>0)o.air=Math.max(0,o.air-dt);
        let x=q.x,z=-q.y; const l=Math.hypot(x,z); if(l>1){x/=l;z/=l;}
        o.cr=q.b&&!o.stun&&!o.air; if(q.aP&&!o.air&&!o.stun&&!o.cr){o.air=R.air;w.fx.push({k:'jump',i:o.id});}
        const v=R.v*P.speed*(o.cr?R.crouch:1); if(!o.stun){const k=Math.min(1,dt*(o.air?5:13));o.vx+=(x*v-o.vx)*k;o.vz+=(z*v-o.vz)*k;if(l>.2)o.face=Math.atan2(x,z);}else{o.vx*=1-dt*2;o.vz*=1-dt*2;}
        o.x=clamp(o.x+o.vx*dt,-R.X,R.X); o.z=Math.min(R.Z1,o.z+o.vz*dt);
        if(o.z<=.62&&w.ph==='open'&&w.in<w.seats&&Math.abs(o.x-w.bus)<R.door&&!o.stun&&o.vz<0){
          const ok=w.k===0?true:w.k===1?o.cr:o.air>.05;
          if(ok){o.in=true;w.in++;w.fx.push({k:'in',i:o.id});continue;}
          o.stun=R.stun;o.air=0;o.vz=6;o.vx=(o.x-w.bus)*2;w.fx.push({k:'bonk',i:o.id});
        }
        if(o.z<R.Z0){o.z=R.Z0;if(o.vz<0)o.vz=0;}
      }
      const a=w.r.filter(o=>!o.out&&!o.in); for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];let x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||.01;if(l<.78){const m=(.78-l)/2*.6;x/=l;z/=l;p.x-=x*m;p.z-=z*m;q.x+=x*m;q.z+=z*m;}}
    }
    function bot(seed,skill,i){
      const r=rng(seed),q=mk(); let key='',at=0,plan=0,off=0,know=0,seen=0;
      return w=>{ const o=w.r[i]; q.x=q.y=0;q.a=q.b=q.aP=false; if(o.out||o.in)return q;
        const k=w.n+w.ph; if(k!==key){key=k;at=w.time+.15+r()*(.95-.6*skill);off=(r()-.5)*(.7-.4*skill);know=w.k;plan=r()<.12+.3*(1-skill)?(w.k+1+Math.floor(r()*2))%3:w.k;}
        if(w.k!==know){know=w.k;seen=w.time+.3+r()*(.9-.55*skill);} if(seen&&w.time>seen){plan=w.k;seen=0;}
        if(o.stun){plan=know;return q;}
        if(w.time<at)return q;
        const tx=(w.ph==='in'&&w.bus<-8)?o.x*.4:w.bus+off, dx=tx-o.x, line=Math.abs(dx)<.5, tz=w.ph==='open'&&line?0:w.ph==='open'?1.5:2.1;
        q.x=clamp(dx*2.2,-1,1); q.y=clamp((o.z-tz)*2.2,-1,1);
        if(plan===1&&o.z<1.7&&line)q.b=true; if(plan===2&&o.z<1.35&&line&&w.ph==='open'&&!o.air)q.aP=true;
        return q; };
    }
    const rank=w=>w.r.map((o,i)=>({i,score:o.won*20+(o.out?0:40),key:o.out?o.outT+i*1e-6:1e5,txt:o.out?(o.won?'Subió '+o.won+(o.won>1?' veces':' vez'):'No subió ni una'):'Subió a todas'})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,R,DT:1/60,make,step,bot,rank};
  })();

  /* ===== 3. Ceviche: picar rápido sin ponerse a llorar ===== */
  S.ceviche=(()=>{
    const DEF={T:40,sting:1,calm:1,cry:2.4,swap:1};
    const PAR=[['T','Duración',20,80,5,' s'],['sting','Qué tan fuerte pica la cebolla',.4,2,.05],['calm','Qué tan rápido se te pasa',.4,2,.05],['cry','Segundos llorando',1,5,.2,' s'],['swap','Vector cambia el botón',0,2,.1]];
    const R={cuts:12,gain:.075,brava:1.7,d0:.22,d1:.95,rest:.28,wrong:.13,after:.3};
    function make(seed,P,n){ const r=rng(seed),sw=[]; let t=8+r()*3; while(P.swap>0&&t<P.T-3){sw.push(t);t+=(5+r()*5)/P.swap;}
      return {P,time:0,btn:0,sw,grace:0,over:false,fx:[],on:Array.from({length:200},(_,i)=>i>1&&r()<.3?1:0),r:fila(n,i=>({id:i,cuts:0,plates:0,part:0,tears:0,cry:0,cries:0,idle:9,out:false}))}; }
    function step(w,ins,dt){
      const P=w.P; w.fx.length=0; w.time+=dt; w.grace=Math.max(0,w.grace-dt);
      if(w.sw.length&&w.time>w.sw[0]){w.sw.shift();w.btn^=1;w.grace=.55;w.fx.push({k:'swap'});}
      for(const o of pr(w)){ const q=ins[o.id]||NIL;
        if(o.cry>0){o.cry-=dt;if(o.cry<=0){o.cry=0;o.tears=R.after;}continue;}
        const good=w.btn?q.bP:q.aP,bad=w.btn?q.aP:q.bP; o.idle+=dt;
        o.tears=Math.max(0,o.tears-(o.idle<R.rest?R.d0:R.d1)*P.calm*dt);
        if(good){o.idle=0;o.cuts++;o.part++;o.tears+=R.gain*P.sting*(w.on[o.plates]?R.brava:1);w.fx.push({k:'cut',i:o.id});
          if(o.part>=R.cuts){o.part=0;o.plates++;w.fx.push({k:'plate',i:o.id});}}
        else if(bad&&!w.grace){o.tears+=R.wrong;w.fx.push({k:'wrong',i:o.id});}
        if(o.tears>=1){o.tears=1;o.cry=P.cry;o.cries++;w.fx.push({k:'cry',i:o.id});}
      }
      if(w.time>=P.T)w.over=true;
    }
    function bot(seed,skill,i){ const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1); let next=.4+r()*.4,go=true,hi=.8,lo=.2,btn=0,sw=0;
      return w=>{ const o=w.r[i]; q.aP=q.bP=false; if(o.cry){go=false;return q;}
        if(w.btn!==btn&&!sw)sw=w.time+.2+r()*(.9-.5*base); if(sw&&w.time>sw){btn=w.btn;sw=0;}
        if(go&&o.tears>hi){go=false;lo=.05+r()*.35;} else if(!go&&o.tears<lo){go=true;hi=.62+.22*base+r()*(.38-.2*base);}
        if(go&&w.time>next){next=w.time+1/(3.6+1.9*base+r()*1.2);if(btn)q.bP=true;else q.aP=true;}
        return q; }; }
    const pl=n=>n===1?'1 plato':n+' platos';
    const rank=w=>w.r.map((o,i)=>({i,score:o.plates*10,key:o.cuts,txt:pl(o.plates)+(o.cries?', lloró '+o.cries+(o.cries>1?' veces':' vez'):', sin llorar')})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,R,DT:1/60,make,step,bot,rank,pl};
  })();

  /* ===== 4. Malecón: el último en la plataforma gana ===== */
  S.malecon=(()=>{
    const DEF={push:1,speed:1,shrink:1,wind:1};
    const PAR=[['push','Fuerza del empujón',.4,2,.05],['speed','Velocidad al correr',.6,1.6,.05],['shrink','Rapidez con que se achica',.5,2,.05],['wind','Fuerza del viento',0,2,.1]];
    const R={rad:.45,v:4.6,dash:.2,dv:11,dcd:1.15,hit:6.4,stun:.3,brace:.9,bcd:1.3};
    const RING=[[0,6],[12,5],[21,4],[30,3.1],[38,2.2],[46,1.4],[54,.7]];
    function make(seed,P,n){ const r=rng(seed),a0=r()*6.28; const wd=()=>{const a=r()*6.28;return[Math.cos(a),Math.sin(a)];};
      return {P,time:0,over:false,fx:[],ring:0,rad:RING[0][1],wind:[{t:14+r()*3,d:wd()},{t:31+r()*4,d:wd()},{t:44+r()*4,d:wd()}],r:fila(n,i=>{const a=a0+i/n*6.283;return{id:i,x:Math.cos(a)*3,z:Math.sin(a)*3,vx:0,vz:0,fx:-Math.cos(a),fz:-Math.sin(a),dash:0,dcd:0,br:false,bt:0,bcd:0,stun:0,out:false,outT:0,ko:0,by:-1,byT:0};})}; }
    const next=w=>RING[w.ring+1]?RING[w.ring+1][0]/w.P.shrink-w.time:99;
    const gust=w=>{for(const e of w.wind){const k=w.time-e.t;if(k>-1.4&&k<1.7)return{on:k>0,d:e.d,k};}return null;};
    function step(w,ins,dt){
      const P=w.P; w.fx.length=0; w.time+=dt; if(next(w)<=0){w.ring++;w.rad=RING[w.ring][1];w.fx.push({k:'ring'});}
      const g=P.wind?gust(w):null; if(g&&g.k<=-1.4+dt)w.fx.push({k:'wind'});
      const live=alive(w);
      for(const o of live){ const q=ins[o.id]||NIL; let x=q.x,z=-q.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
        o.stun=Math.max(0,o.stun-dt);o.dcd=Math.max(0,o.dcd-dt);o.bcd=Math.max(0,o.bcd-dt);o.dash=Math.max(0,o.dash-dt);
        const was=o.br;o.br=q.b&&!o.bcd&&!o.stun&&!o.dash;if(o.br){o.bt+=dt;if(o.bt>R.brace){o.br=false;o.bcd=R.bcd;o.bt=0;}}else if(was&&!o.bcd){o.bcd=.3;o.bt=0;}
        if(l>.25&&!o.stun&&!o.dash){o.fx=x/Math.min(l,1)||x;o.fz=z/Math.min(l,1)||z;const m=Math.hypot(o.fx,o.fz)||1;o.fx/=m;o.fz/=m;}
        if(q.aP&&!o.dcd&&!o.stun&&!o.br){o.dash=R.dash;o.dcd=R.dcd;o.vx=o.fx*R.dv*P.speed;o.vz=o.fz*R.dv*P.speed;w.fx.push({k:'dash',i:o.id});}
        if(o.stun){const k=Math.exp(-1.5*dt);o.vx*=k;o.vz*=k;}
        else if(o.br){const k=Math.exp(-10*dt);o.vx*=k;o.vz*=k;}
        else if(!o.dash){const k=Math.min(1,dt*6.5);o.vx+=(x*R.v*P.speed-o.vx)*k;o.vz+=(z*R.v*P.speed-o.vz)*k;}
        if(g&&g.on){const k=6.8*P.wind*(o.br?.25:1)*dt*(o.stun?1:2.1);o.vx+=g.d[0]*k;o.vz+=g.d[1]*k;}
        o.x+=o.vx*dt;o.z+=o.vz*dt;
      }
      const hit=(a,b,x,z)=>{const k=b.br?.22:1;b.vx=b.vx*.3+x*R.hit*P.push*k;b.vz=b.vz*.3+z*R.hit*P.push*k;b.stun=R.stun*k;b.dash=0;b.by=a.id;b.byT=w.time;a.dash=0;if(b.br){a.vx=-x*7.5;a.vz=-z*7.5;a.stun=.38;a.by=b.id;a.byT=w.time;}else{a.vx=x*1.5;a.vz=z*1.5;}w.fx.push({k:'hit',i:b.id,j:a.id,br:b.br,x:(a.x+b.x)/2,z:(a.z+b.z)/2});};
      for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>=R.rad*2)continue;x/=l;z/=l;const m=(R.rad*2-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;
        const da=a.dash&&(a.vx*x+a.vz*z)>3,db=b.dash&&-(b.vx*x+b.vz*z)>3;
        if(da&&db){for(const[o,s,e]of[[a,-1,b],[b,1,a]]){o.vx=x*s*8*P.push;o.vz=z*s*8*P.push;o.stun=.3;o.dash=0;o.by=e.id;o.byT=w.time;}w.fx.push({k:'hit',i:a.id,j:b.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2});}
        else if(da)hit(a,b,x,z);else if(db)hit(b,a,-x,-z);
        else{const rv=(b.vx-a.vx)*x+(b.vz-a.vz)*z;if(rv<0){a.vx+=x*rv*.6;a.vz+=z*rv*.6;b.vx-=x*rv*.6;b.vz-=z*rv*.6;}} }
      for(const o of live)if(Math.hypot(o.x,o.z)>w.rad+.12){o.out=true;o.outT=w.time;const c=o.by>=0&&w.time-o.byT<2.5?o.by:-1;if(c>=0)w.r[c].ko++;w.fx.push({k:'out',i:o.id,by:c});}
      if(alive(w).length<=1)w.over=true;
    }
    function bot(seed,skill,i){ const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1); let tgt=-1,re=0,side=1,guard=0,lazy=0;
      return w=>{ const o=w.r[i]; q.x=q.y=0;q.aP=q.b=false; if(o.out)return q; const t=w.time,d=Math.hypot(o.x,o.z); let mx=0,mz=0;
        const al=alive(w).filter(p=>p!==o); if(!al.length)return q;
        if(t>re||tgt<0||w.r[tgt].out){re=t+.5+r()*1.1;side=r()<.5?-1:1;lazy=r()<.35*(1-base)?t+.7:0;tgt=al.map(p=>[Math.hypot(p.x-o.x,p.z-o.z)-Math.hypot(p.x,p.z)*.35+r()*3,p.id]).sort((a,b)=>a[0]-b[0])[0][1];}
        const p=w.r[tgt],soon=next(w)<1.8+base?RING[w.ring+1]?RING[w.ring+1][1]:w.rad:w.rad, safe=soon-(.75+.35*base);
        const dx=p.x-o.x,dz=p.z-o.z,l=Math.hypot(dx,dz)||1;
        if(d>safe){mx=-o.x/d;mz=-o.z/d;}
        else if(t>lazy){mx=dx/l-dz/l*side*.35;mz=dz/l+dx/l*side*.35;} 
        const g=gust(w); if(g&&g.on){mx-=g.d[0]*.9*base;mz-=g.d[1]*.9*base;if(d>w.rad*.6&&(o.x*g.d[0]+o.z*g.d[1])>0&&base>.4)q.b=true;}
        const m=Math.hypot(mx,mz)||1;q.x=mx/m;q.y=-mz/m;
        const al2=(o.fx*dx+o.fz*dz)/l, ex=o.x+dx/l*2.1,ez=o.z+dz/l*2.1;
        if(l<2.2&&al2>.86&&!o.dcd&&d<=safe+.2&&Math.hypot(ex,ez)<w.rad+.3&&r()<.05+.1*base)q.aP=true;
        if(t>guard)for(const e of al)if(e.dash&&Math.hypot(e.x-o.x,e.z-o.z)<2.4&&(e.vx*(o.x-e.x)+e.vz*(o.z-e.z))>0){guard=t+.5;if(r()<.12+.4*base)lazy=-(t+.35);}
        if(lazy<0){if(t<-lazy)q.b=true;else lazy=0;}
        return q; }; }
    const PTS=[100,60,40,20,0];
    const rank=w=>w.r.map((o,i)=>({i,key:o.out?o.outT+i*1e-6:1e5,o})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key).map((e,k)=>({i:e.i,key:e.key,score:PTS[k]+e.o.ko*10,txt:(e.o.out?'Al agua a los '+Math.round(e.o.outT)+' s':'Quedó en pie')+(e.o.ko?', tumbó a '+e.o.ko:'')}));
    return {DEF,PAR,R,RING,DT:1/60,next,gust,make,step,bot,rank};
  })();

  /* ===== 5. Vector dice ===== */
  S.dice=(()=>{
    const DEF={lives:1,pace:1,trap:1};
    const PAR=[['lives','Vidas',1,3,1,''],['pace','Velocidad de las órdenes',.6,1.6,.05],['trap','Cantidad de trampas',.3,1.8,.1]];
    const POSE=['Parado','Sentado','Echado','Posando'], N=22;
    function make(seed,P,n){ const r=rng(seed),c=[];let t=.8,last=-1,run=0;
      for(let k=0;k<N;k++){ const p=k/(N-1),win=lerp(2,.8,Math.min(1,p*1.25))/P.pace; let says=k<2||r()>=.38*P.trap; if(!says&&++run>2){says=true;} if(says)run=0;
        let pose=Math.floor(r()*4);if(pose===last)pose=(pose+1)%4;last=pose;
        const fake=says?0:k>5&&r()<.5?1+Math.floor(r()*3):0, show=k>7&&r()<.35*P.trap?(pose+1+Math.floor(r()*3))%4:pose;
        c.push({t0:t,t1:t+win,win,says,pose,fake,show}); t+=win+lerp(1.05,.5,p)/P.pace; }
      return {P,time:0,over:false,fx:[],c,k:0,on:false,end:t,r:fila(n,i=>({id:i,lives:P.lives,out:false,outT:0,pose:0,poseT:-9,ok:0,fast:0,act:false,bad:0,why:''}))}; }
    /* textos parecidos a "Vector dice" que no valen */
    const FAKE=['','Víctor dice','Vector dijo','Héctor dice'];
    function step(w,ins,dt){
      w.fx.length=0;w.time+=dt;const c=w.c[w.k];
      const fail=(o,why)=>{o.lives--;o.bad=w.time;o.why=why;if(o.lives<=0){o.out=true;o.outT=w.time;w.fx.push({k:'out',i:o.id,why});}else w.fx.push({k:'fail',i:o.id,why});};
      if(!c){w.over=true;return;}
      if(!w.on&&w.time>=c.t0){w.on=true;for(const o of pr(w))o.act=false;w.fx.push({k:'cmd',says:c.says});}
      for(const o of pr(w)){if(o.out)continue;const q=ins[o.id]||NIL;if(q.pose<0)continue;o.pose=q.pose;o.poseT=w.time;
        if(!w.on||o.act)continue;o.act=true;
        if(!c.says)fail(o,'Vector no dijo');else if(q.pose!==c.pose)fail(o,'Pose equivocada');
        else{o.ok++;if(w.time-c.t0<c.win*.45)o.fast++;w.fx.push({k:'ok',i:o.id});}}
      if(w.on&&w.time>=c.t1){w.on=false;w.k++;for(const o of pr(w))if(!o.out&&!o.act){if(c.says)fail(o,'Muy tarde');else{o.ok++;w.fx.push({k:'hold',i:o.id});}}
        if(alive(w).length<=(w.r.length>1?1:0))w.over=true;}
    }
    function bot(seed,skill,i){ const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.25,0,1);let k=-1,at=0,p=0;
      return w=>{q.pose=-1;const o=w.r[i];if(o.out||!w.on)return q;const c=w.c[w.k];
        if(k!==w.k){k=w.k;const hard=k/N;at=c.t0+.42+(r()+r())*.5*(.75-.4*base);p=c.says?(r()<.015+.07*(1-base)*(1+hard)+(c.show!==c.pose?.1*(1-base):0)?(c.pose+1)%4:c.pose):r()<(.05+.24*(1-base))*(c.fake?1.6:1)?c.pose:-1;}
        if(p>=0&&!o.act&&w.time>at)q.pose=p;return q;};}
    const rank=w=>w.r.map((o,i)=>({i,score:o.ok*5+o.fast*2+(o.out?0:30),key:(o.out?o.outT:1e5)+o.fast*.001+i*1e-6,txt:o.out?o.why+', orden '+(o.ok+1):'Aguantó hasta el final'})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,POSE,FAKE,N,DT:1/60,make,step,bot,rank};
  })();

  /* ===== 6. Pajaritos Vector ===== */
  S.pajaros=(()=>{
    const DEF={T:40,speed:1,many:1,size:1};
    const PAR=[['T','Duración',20,80,5,' s'],['speed','Velocidad de los pájaros',.5,2,.05],['many','Cantidad de pájaros',.5,2,.1],['size','Tamaño de los pájaros',.6,1.6,.05]];
    const R={X:6.6,Y:7.4,ammo:3,reload:.8,cd:.16}, PTS=[10,30,-15], RAD=[.62,.46,.6];
    function make(seed,P,n){return {P,rng:rng(seed),time:0,over:false,fx:[],b:[],id:0,next:.4,r:fila(n,i=>({id:i,score:0,hits:0,shots:0,gold:0,bad:0,ammo:R.ammo,rl:0,cd:0,ax:(i-2)*2,ay:3.5,run:0,out:false}))};}
    function spawn(w){const r=w.rng,p=w.time/w.P.T,z=r(),k=z<.13?1:z<.13+.16*Math.min(1,w.time/8)?2:0,v=(1.9+1.7*p+r()*.9)*w.P.speed*(k===1?1.6:1),b={id:w.id++,k,t:0,ph:r()*6.28,am:.35+r()*.7,fr:1.6+r()*1.6,r:RAD[k]*w.P.size,x:0,y:0,vx:0,vy:0,y0:0};
      if(r()<.6){const s=r()<.5?-1:1;b.x=s*(R.X+.9);b.y0=1.7+r()*4.6;b.vx=-s*v;}else{b.x=(r()*2-1)*(R.X-2);b.y0=-.6;b.vx=(r()*2-1)*v*.55;b.vy=v*.85;}
      b.y=b.y0;w.b.push(b);w.fx.push({k:'spawn',id:b.id});}
    function step(w,ins,dt){
      const P=w.P;w.fx.length=0;w.time+=dt;
      if(w.time>w.next&&w.time<P.T-1.2){spawn(w);w.next=w.time+lerp(.72,.42,w.time/P.T)*(.7+w.rng()*.6)/P.many;}
      for(const b of w.b){b.t+=dt;b.x+=b.vx*dt;b.y0+=b.vy*dt;b.y=b.y0+Math.sin(b.t*b.fr*(b.k===1?2:1)+b.ph)*b.am;}
      w.b=w.b.filter(b=>!b.dead&&Math.abs(b.x)<R.X+1.6&&b.y0<R.Y+1.6);
      const n=w.r.length,s=Math.floor(w.time*60)%n;                       // el orden rota: nadie tiene ventaja fija
      for(let j=0;j<n;j++){const o=w.r[(j+s)%n],q=ins[o.id]||NIL;o.cd=Math.max(0,o.cd-dt);if(o.rl>0){o.rl-=dt;if(o.rl<=0){o.rl=0;o.ammo=R.ammo;}}
        o.ax=clamp(q.ax,-R.X-.6,R.X+.6);o.ay=clamp(q.ay,-.3,R.Y+.4);
        if(q.bP&&!o.rl&&o.ammo<R.ammo)o.rl=R.reload;
        if(!q.aP||o.rl||o.cd)continue;o.cd=R.cd;o.ammo--;o.shots++;if(!o.ammo)o.rl=R.reload;
        let best=null,bd=9;for(const b of w.b){if(b.dead)continue;const d=Math.hypot(b.x-o.ax,b.y-o.ay)-b.r-(b.k===2?0:q.as||0);if(d<0&&d<bd){bd=d;best=b;}}
        if(best){best.dead=true;let p=PTS[best.k];if(best.k===2){o.run=0;o.bad++;}else{o.hits++;o.run++;if(best.k===1)o.gold++;if(o.run>=3)p+=5;}o.score=Math.max(0,o.score+p);w.fx.push({k:'hit',i:o.id,x:best.x,y:best.y,b:best.k,p,id:best.id});}
        else{o.run=0;w.fx.push({k:'miss',i:o.id,x:o.ax,y:o.ay});}
      }
      if(w.time>=P.T)w.over=true;
    }
    function bot(seed,skill,i){const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1);q.ax=(i-2)*2;q.ay=3.5;let id=-1,wait=.4+r(),ex=0,ey=0;
      return w=>{q.aP=false;if(w.time<wait)return q;const o=w.r[i];let b=w.b.find(b=>b.id===id&&!b.dead);
        if(!b){const c=w.b.filter(b=>!b.dead&&Math.abs(b.x)<R.X-.2&&b.y>.4&&b.y<R.Y-.2&&(b.k!==2||r()<.06*(1-base)));if(!c.length)return q;b=c.map(b=>[Math.hypot(b.x-q.ax,b.y-q.ay)-(b.k===1?2:0)+r()*3,b]).sort((a,b)=>a[0]-b[0])[0][1];id=b.id;wait=w.time+.1+r()*(.5-.3*base);const e=.95-.6*base;ex=(r()*2-1)*e;ey=(r()*2-1)*e;return q;}
        const tx=b.x+b.vx*.08+ex,ty=b.y+ey,dx=tx-q.ax,dy=ty-q.ay,l=Math.hypot(dx,dy),m=(5+5*base)/60;q.ax+=l>m?dx/l*m:dx;q.ay+=l>m?dy/l*m:dy;
        if(l<.15&&!o.rl&&!o.cd){q.aP=true;id=-1;wait=w.time+.22+r()*(.7-.4*base);}
        return q;};}
    const rank=w=>w.r.map((o,i)=>({i,score:o.score,key:o.score+o.hits*.001-i*1e-6,txt:o.hits+(o.hits===1?' pájaro':' pájaros')+(o.shots?', '+Math.round(o.hits/o.shots*100)+'% de puntería':'')})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,R,PTS,DT:1/60,make,step,bot,rank};
  })();

  /* ===== 7. Carrera de rappis: llegar rápido sin que se caiga el pedido ===== */
  S.rappi=(()=>{
    const DEF={speed:1,many:1,wob:1,len:560};
    const PAR=[['len','Largo de la pista',300,900,20,' m'],['speed','Velocidad de las motos',.6,1.5,.05],['many','Cantidad de obstáculos',.4,1.8,.1],['wob','Qué tan fácil se cae el pedido',.4,2,.05]];
    const R={v:12.5,turbo:18.5,acc:9,side:8.2,X:4.3,wT:.2,wS:.34,cool:.2,fall:2.1};
    // k: 0 cono, 1 bache, 2 perro que cruza, 3 combi lenta
    const HIT=[[.24,.62],[.34,.8],[.3,.5],[.42,.2]];
    function make(seed,P,n){ const r=rng(seed),ob=[];let d=46,id=0,last=-1;
      while(d<P.len-26){ let k=r();k=k<.42?0:k<.72?1:2;if(k===last&&r()<.5)k=(k+1)%3;last=k;
        if(k===0){const g=Math.floor(r()*4),m=r()<.5;for(let i=0;i<4;i++)if(i!==g&&!(m&&i===(g+2)%4))ob.push({id:id++,k,x:-3.45+i*2.3,d,r:.42});}
        else if(k===1){const a=(r()*2-1)*3.4;ob.push({id:id++,k,x:a,d,r:.75});if(r()<.6)ob.push({id:id++,k,x:a>0?a-3.6:a+3.6,d:d+2.5,r:.75});}
        else ob.push({id:id++,k,x:0,d,r:.5,ph:r()*6.28,fr:.8+r()*.7});
        d+=(17-6*d/P.len)*(.85+r()*.35)/P.many; }
      for(let i=0;i<3;i++)ob.push({id:id++,k:3,x:[-2.6,2.6,0][Math.floor(r()*3)],d0:P.len*(.12+.2*i)+r()*18,v:4.5+r()*1.5,d:0,r:1.1});
      return {P,time:0,over:false,fx:[],ob,first:0,place:0,r:fila(n,i=>({id:i,x:(i-(n-1)/2)*1.7,d:0,v:0,vx:0,w:0,fall:0,falls:0,stun:0,hits:new Set(),done:false,t:0,pos:0,out:false}))}; }
    const obx=(o,t)=>o.k===2?Math.sin(t*o.fr+o.ph)*4.6:o.x, obd=(o,t)=>o.k===3?o.d0+o.v*t:o.d;
    function step(w,ins,dt){
      const P=w.P;w.fx.length=0;w.time+=dt;const t=w.time;
      for(const o of pr(w)){ const q=ins[o.id]||NIL;
        if(o.done){o.v+=(6-o.v)*Math.min(1,dt*2);o.d+=o.v*dt;continue;}
        if(o.fall>0){o.fall-=dt;o.v*=1-Math.min(1,dt*6);o.d+=o.v*dt;if(o.fall<=0){o.fall=0;o.w=.25;w.fx.push({k:'got',i:o.id});}continue;}
        o.stun=Math.max(0,o.stun-dt);const tb=q.a&&!o.stun;o.tb=tb;const V=(tb?R.turbo:R.v)*P.speed;o.v+=clamp(V-o.v,-R.acc*1.4*dt,R.acc*dt);
        o.vx+=(clamp(q.x,-1,1)*R.side*(tb?.85:1)-o.vx)*Math.min(1,dt*9);o.x+=o.vx*dt;if(Math.abs(o.x)>R.X){o.x=clamp(o.x,-R.X,R.X);o.vx=0;o.v*=1-dt*.9;}
        o.d+=o.v*dt; o.w=Math.max(0,o.w+(tb?(R.wT+R.wS*Math.abs(o.vx)/R.side)*P.wob:-R.cool)*dt);
        for(const b of w.ob){const bd=obd(b,t),L=b.k===3?2.3:0;if(Math.abs(bd-o.d)>3||(o.hits.has(b.id)&&b.k!==3))continue;const dx=Math.abs(obx(b,t)-o.x),dd=Math.max(0,Math.abs(bd-o.d)-L);
          if(dx<b.r+.36&&dd<(b.k===1?.7:.55)){const h=HIT[b.k];if(b.k===3){if(o.d>bd){continue;}o.d=Math.min(o.d,bd-L-.55);if(o.stun)continue;}else o.hits.add(b.id);o.w+=h[0]*P.wob;o.v*=h[1];o.stun=b.k===1?.1:.35;w.fx.push({k:'hit',i:o.id,b:b.k,id:b.id});}}
        if(o.w>=1){o.w=1;o.fall=R.fall;o.falls++;w.fx.push({k:'drop',i:o.id});}
        if(o.d>=P.len){o.done=true;o.t=t;o.pos=++w.place;if(!w.first)w.first=t;w.fx.push({k:'done',i:o.id});}
      }
      const VV=pr(w);for(let i=0;i<VV.length;i++)for(let j=i+1;j<VV.length;j++){const a=VV[i],b=VV[j];if(a.done||b.done||Math.abs(a.d-b.d)>1.3)continue;const dx=b.x-a.x,m=.85-Math.abs(dx);if(m>0){const s=dx<0?-1:1;a.vx-=s*m*26*dt;b.vx+=s*m*26*dt;}}
      if(w.place===pr(w).length||(w.first&&t-w.first>9)||t>150)w.over=true;
    }
    function bot(seed,skill,i){const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1);let re=0,tx=(i-2)*1.7,hi=.5+r()*.15,tb=true,look=.55+.55*base;const blind=new Map();
      return w=>{const o=w.r[i];q.x=0;q.a=false;if(o.done||o.fall)return q;const t=w.time;
        if(t>re){re=t+.1+r()*(.4-.25*base);const S=[];for(let k=-4;k<=4;k++){const x=k;let c=Math.abs(x-o.x)*.35+Math.abs(x)*.08+r()*(1.2-base);for(const b of w.ob){if(!blind.has(b.id))blind.set(b.id,b.k!==3&&r()<.3*(1-base));if(blind.get(b.id))continue;const v=b.k===3?Math.max(2,o.v-b.v):o.v,dd=obd(b,t)-o.d;if(dd<-1||dd>v*look*1.7+3||(o.hits.has(b.id)&&b.k!==3))continue;const tt=dd/Math.max(4,v),bx=base>.35?obx(b,t+tt):obx(b,t),m=b.r+.55+.35*base-Math.abs(bx-x);if(m>0)c+=(6+m*3)*(1.4-tt*.5);}S.push([c,x]);}S.sort((a,b)=>a[0]-b[0]);tx=S[0][1];}
        const dx=tx-o.x;q.x=Math.abs(dx)<.12?0:clamp(dx*1.5,-1,1);if(tb&&o.w>hi)tb=false;else if(!tb&&o.w<.12+.12*(1-base))tb=true;q.a=tb;return q;};}
    const rank=w=>{const l=w.r.map((o,i)=>({i,o,key:o.done?1e6-o.t:o.d})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);return l.map((e,k)=>({i:e.i,key:e.key,score:(e.o.done?[100,75,55,40,30][k]:10)+(e.o.falls?0:20),txt:(e.o.done?e.o.t.toFixed(1)+' s':'No llegó')+(e.o.falls?', se le cayó '+e.o.falls+(e.o.falls>1?' veces':' vez'):', pedido intacto')}));};
    return {DEF,PAR,R,DT:1/60,obx,obd,make,step,bot,rank};
  })();

  /* ===== 8. Selfie con Vector: dentro del cuadro y quieto cuando suena el flash ===== */
  S.selfie=(()=>{
    const DEF={rounds:8,pace:1,push:1,trick:1};
    const PAR=[['rounds','Cantidad de fotos',4,14,1,''],['pace','Velocidad de las fotos',.6,1.6,.05],['push','Fuerza del codazo',0,2,.1],['trick','Fotos de mentira',0,2,.1]];
    const R={v:5,X:6.4,Z:3.6,rad:.45,still:.55,dash:.16,dv:9.5,dcd:1.1,hit:6.2};
    function round(w){const r=w.rng,p=w.n/Math.max(1,w.P.rounds-1);w.n++;w.ph='get';w.pt=0;const hw=lerp(2.5,1.35,p),hz=lerp(1.75,1.05,p);
      let x,z;do{x=(r()*2-1)*(R.X-hw);z=(r()*2-1)*(R.Z-hz);}while(w.f&&Math.hypot(x-w.f.x,z-w.f.z)<3.2);
      const T=(2.5-.5*p+r()*1.5)/w.P.pace,fake=w.n>1&&r()<.42*w.P.trick;w.f={x,z,hw,hz,vx:w.n>4&&r()<.55?(x>0?-1:1)*(.7+r()*.6):0};w.at=T;w.fake=fake?T:null;if(fake)w.at=T+(.55+r()*1.1)/w.P.pace;}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,n:0,over:false,fx:[],f:null,ph:'get',pt:0,at:0,fake:null,liar:0,r:fila(n,i=>({id:i,x:(i-(n-1)/2)*1.8,z:2.4,vx:0,vz:0,fx:0,fz:-1,dash:0,dcd:0,stun:0,score:0,good:0,blur:0,miss:0,res:'',mv:9,out:false}))};round(w);return w;}
    const inside=(w,o)=>Math.abs(o.x-w.f.x)<w.f.hw&&Math.abs(o.z-w.f.z)<w.f.hz;
    function step(w,ins,dt){const P=w.P;w.fx.length=0;w.time+=dt;w.pt+=dt;w.liar=Math.max(0,w.liar-dt);
      if(w.ph==='show'){if(w.pt>1.25){if(w.n>=P.rounds)w.over=true;else round(w);}return;}
      if(w.f.vx){w.f.x+=w.f.vx*dt;if(Math.abs(w.f.x)>R.X-w.f.hw)w.f.vx*=-1;w.f.x=clamp(w.f.x,-R.X+w.f.hw,R.X-w.f.hw);}
      for(const o of pr(w)){const q=ins[o.id]||NIL;let x=q.x,z=-q.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}o.stun=Math.max(0,o.stun-dt);o.dcd=Math.max(0,o.dcd-dt);o.dash=Math.max(0,o.dash-dt);
        if(l>.25&&!o.stun&&!o.dash){o.fx=x/(l>1?1:l);o.fz=z/(l>1?1:l);}
        if(q.aP&&!o.dcd&&!o.stun&&P.push){o.dash=R.dash;o.dcd=R.dcd;o.vx=o.fx*R.dv;o.vz=o.fz*R.dv;w.fx.push({k:'dash',i:o.id});}
        if(o.stun){const k=Math.exp(-3*dt);o.vx*=k;o.vz*=k;}else if(!o.dash){const k=Math.min(1,dt*13);o.vx+=(x*R.v-o.vx)*k;o.vz+=(z*R.v-o.vz)*k;}
        o.x=clamp(o.x+o.vx*dt,-R.X-.4,R.X+.4);o.z=clamp(o.z+o.vz*dt,-R.Z-.2,R.Z+.4);}
      const VV=pr(w);for(let i=0;i<VV.length;i++)for(let j=i+1;j<VV.length;j++){const a=VV[i],b=VV[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>=R.rad*2)continue;x/=l;z/=l;const m=(R.rad*2-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;
        for(const[p,q,s]of[[a,b,1],[b,a,-1]])if(p.dash&&(p.vx*x+p.vz*z)*s>2){q.vx=x*s*R.hit*P.push;q.vz=z*s*R.hit*P.push;q.stun=.4;p.dash=0;p.vx*=.2;p.vz*=.2;w.fx.push({k:'hit',i:q.id,j:p.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2});}}
      for(const o of pr(w)){const s=Math.hypot(o.vx,o.vz);o.mv=s>R.still?0:o.mv+dt;}
      if(w.fake!==null&&w.pt>=w.fake){w.fake=null;w.liar=.8;w.fx.push({k:'fake'});}
      if(w.pt>=w.at){w.ph='show';w.pt=0;w.fx.push({k:'flash'});let best=null,bd=9;for(const o of pr(w)){const ins=inside(w,o),st=o.mv>.05;o.res=!ins?'Fuera de foto':!st?'Saliste movido':'+10';if(!ins)o.miss++;else if(!st)o.blur++;else{o.score+=10;o.good++;const d=Math.hypot(o.x-w.f.x,o.z-w.f.z);if(d<bd){bd=d;best=o;}}}if(best){best.score+=5;best.res='+15 ¡Al centro!';}for(const o of pr(w))w.fx.push({k:'res',i:o.id,ok:o.res[0]==='+',t:o.res});}
    }
    function bot(seed,skill,i){const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1);let n=0,ox=0,oz=0,wait=0,nerv=0,mean=0,set=false;
      return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(w.ph!=='get')return q;if(n!==w.n){n=w.n;set=false;ox=(r()*2-1)*.65*w.f.hw;oz=(r()*2-1)*.65*w.f.hz;wait=w.time+.1+r()*(.8-.5*base);nerv=r()<.12+.75*(1-base)?w.pt+1.5+r()*2.4:99;mean=r()<.3?1:0;}
        if(w.time<wait)return q;const dx=w.f.x+ox-o.x,dz=w.f.z+oz-o.z,l=Math.hypot(dx,dz);
        if(l<.4)set=true;if(set&&(Math.abs(o.x-w.f.x)>w.f.hw-.2||Math.abs(o.z-w.f.z)>w.f.hz-.15))set=false;
        if(!set){const m=Math.min(1,l*1.6);q.x=dx/l*m;q.y=-dz/l*m;}
        else if(w.pt>nerv){q.x=dx>0?1:-1;if(w.pt>nerv+.35)nerv=w.pt+.6+r()*1.5;}
        else if(mean&&!o.dcd&&w.pt>1.2)for(const p of pr(w))if(p!==o&&inside(w,p)&&Math.hypot(p.x-o.x,p.z-o.z)<1.5&&r()<.03){const a=p.x-o.x,b=p.z-o.z,m=Math.hypot(a,b)||1;q.x=a/m;q.y=-b/m;q.aP=(o.fx*a+o.fz*b)/m>.7;}
        return q;};}
    const rank=w=>w.r.map((o,i)=>({i,score:o.score,key:o.score-o.blur*.01-i*1e-5,txt:o.good+(o.good===1?' foto buena':' fotos buenas')+(o.blur?', '+o.blur+(o.blur===1?' movida':' movidas'):'')})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,R,DT:1/60,inside,make,step,bot,rank};
  })();

  /* ===== 9. Formas: memoriza los caramelos y repítelos ===== */
  S.formas=(()=>{
    const DEF={rounds:7,show:1,time:1,rev:1};
    const PAR=[['rounds','Cantidad de rondas',3,12,1,''],['show','Tiempo para memorizar',.5,2,.05],['time','Tiempo para responder',.6,2,.05],['rev','Rondas al revés',0,2,.1]];
    const NAMES=['△','□','✕','○'];
    function round(w){const r=w.rng;w.n++;const L=Math.min(7,3+Math.floor((w.n-1)/2)),s=[];while(s.length<L){const v=Math.floor(r()*4);if(s.length>1&&s[s.length-1]===v&&s[s.length-2]===v)continue;s.push(v);}
      w.show=s;w.rev=w.n>2&&r()<.38*w.P.rev;w.seq=w.rev?[...s].reverse():s;w.ph='see';w.pt=0;w.tS=(.75+L*.42)*w.P.show+(w.rev?.35:0);w.tA=(1.3+L*.72)*w.P.time;w.done=0;for(const o of pr(w)){o.in=[];o.st='';o.an='';o.tk=-9;o.esp=0;}w.fx.push({k:'show'});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,n:0,over:false,fx:[],r:fila(n,i=>({id:i,in:[],st:'',score:0,good:0,tt:0,out:false,poseT:-9,pose:-1}))};round(w);return w;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;
      /* quien se adelanta no pierde la tecla: lo del último medio segundo vale; lo de antes avisa y espera a que pare */
      if(w.ph==='see'){for(const o of pr(w)){const q=ins[o.id]||NIL;if(q.pose<0)continue;if(w.tS-w.pt<.55&&!o.esp)o.an+=q.pose;else{o.esp=1;o.an='';w.fx.push({k:'espera',i:o.id});}o.tk=w.time;}
        if(w.pt>=w.tS){w.ph='go';w.pt=0;w.fx.push({k:'hide'});for(const o of pr(w)){const L=[...o.an].map(Number);o.pre=[];if(L.length&&L.every((v,k)=>v===w.seq[k]))o.pre=L;else if(L.length)o.esp=1;}}return;}
      if(w.ph==='end'){if(w.pt>1.5){if(w.n>=w.P.rounds)w.over=true;else round(w);}return;}
      for(const o of pr(w)){let q=ins[o.id]||NIL;if(o.pre&&o.pre.length){if(q.pose>=0)o.pre.push(q.pose);q={...q,pose:o.pre.shift()};}if(q.pose<0||o.st)continue;if(o.esp){const j=w.time-o.tk<.4;o.tk=w.time;if(j)continue;o.esp=0;}const k=o.in.length;o.in.push(q.pose);o.pose=q.pose;o.poseT=w.time;
        if(q.pose!==w.seq[k]){o.st='bad';w.fx.push({k:'bad',i:o.id});}
        else if(k+1===w.seq.length){o.st='ok';o.good++;o.tt+=w.pt;const p=10+[6,4,2,1,0][w.done];w.done++;o.score+=p;w.fx.push({k:'ok',i:o.id,p});}else w.fx.push({k:'key',i:o.id,v:q.pose});}
      if(w.pt>=w.tA||pr(w).every(o=>o.st)){for(const o of pr(w))if(!o.st){o.st='late';w.fx.push({k:'late',i:o.id});}w.ph='end';w.pt=0;}
    }
    function bot(seed,skill,i){const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.25,0,1);let n=0,next=0,err=-1;
      return w=>{const o=w.r[i];q.pose=-1;if(w.ph!=='go'||o.st)return q;if(n!==w.n){n=w.n;const L=w.seq.length,p=(.03+.055*(L-2))*(1.7-1.3*base)*(w.rev?1.5:1);err=r()<p?Math.floor(r()*L):-1;next=w.time+.35+r()*.5+(w.rev?.25:0);}
        if(w.time>next){const k=o.in.length;q.pose=k===err?(w.seq[k]+1+Math.floor(r()*3))%4:w.seq[k];next=w.time+.24+r()*.34*(1.5-base);}return q;};}
    const rank=w=>w.r.map((o,i)=>({i,score:o.score,key:o.score-o.tt*.001-i*1e-6,txt:o.good+' de '+w.P.rounds+' bien'})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
    return {DEF,PAR,NAMES,DT:1/60,make,step,bot,rank};
  })();

  /* ===== 10. Cohete caliente: pásalo antes de que explote ===== */
  S.cohete=(()=>{
    const DEF={fuse:1,speed:1,fly:1};
    const PAR=[['fuse','Duración de la mecha',.5,2,.05],['speed','Velocidad al correr',.6,1.6,.05],['fly','Velocidad del cohete',.6,1.6,.05]];
    const R={v:4.7,hold:1.1,X:6.6,Z:4,rad:.45,fly:11.5,back:.75,safe:.7,dash:.2,dv:11,dcd:1.5};
    function give(w,o,why){w.h=o.id;w.fly=null;w.got=w.time;w.fx.push({k:'give',i:o.id,why});}
    function round(w){const a=alive(w);w.ph='run';w.pt=0;w.T=(5.2+w.rng()*4.2)*w.P.fuse;give(w,a[Math.floor(w.rng()*a.length)],'new');}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],h:-1,fly:null,got:0,ph:'',pt:0,T:9,r:fila(n,i=>{const a=i/n*6.283;return{id:i,x:Math.cos(a)*3.6,z:Math.sin(a)*2.6,vx:0,vz:0,fx:-Math.cos(a),fz:-Math.sin(a),dash:0,dcd:0,safe:0,out:false,outT:0,pass:0};})};vidas(w);round(w);return w;}
    function aim(w,o){let b=null,bd=99;for(const p of alive(w)){if(p===o||p.safe)continue;const x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||1,c=(x*o.fx+z*o.fz)/l;if(c>.72&&l-c*3<bd){bd=l-c*3;b=p;}}if(!b)return[o.fx,o.fz];const x=b.x-o.x+b.vx*.12,z=b.z-o.z+b.vz*.12,l=Math.hypot(x,z)||1;return[x/l,z/l];}
    function step(w,ins,dt){const P=w.P;w.fx.length=0;w.time+=dt;w.pt+=dt;
      if(w.ph==='boom'){if(w.pt>1.4){if(alive(w).length<=1)w.over=true;else round(w);}}
      const L=alive(w);
      for(const o of L){const q=ins[o.id]||NIL;let x=q.x,z=-q.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}o.dcd=Math.max(0,o.dcd-dt);o.dash=Math.max(0,o.dash-dt);o.safe=Math.max(0,o.safe-dt);
        if(l>.25&&!o.dash){const m=Math.hypot(x,z);o.fx=x/m;o.fz=z/m;}
        const has=w.h===o.id&&!w.fly&&w.ph==='run';
        if(q.aP&&has&&w.time-w.got>.18){const[a,b]=aim(w,o);w.fly={x:o.x+a*.5,z:o.z+b*.5,vx:a*R.fly*P.fly,vz:b*R.fly*P.fly,t:0,back:false};o.safe=R.safe;o.pass++;o.fx=a;o.fz=b;w.fx.push({k:'throw',i:o.id});}
        else if(q.aP&&!has&&!o.dcd){o.dash=R.dash;o.dcd=R.dcd;o.vx=o.fx*R.dv;o.vz=o.fz*R.dv;w.fx.push({k:'dash',i:o.id});}
        if(!o.dash){const v=R.v*P.speed*(has?R.hold:1),k=Math.min(1,dt*10);o.vx+=(x*v-o.vx)*k;o.vz+=(z*v-o.vz)*k;}
        o.x=clamp(o.x+o.vx*dt,-R.X,R.X);o.z=clamp(o.z+o.vz*dt,-R.Z,R.Z);}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l<R.rad*2){const m=(R.rad*2-l)/2;x/=l;z/=l;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;}}
      if(w.ph!=='run')return;
      const f=w.fly;if(f){f.t+=dt;const own=w.r[w.h];if(f.t>R.back||Math.abs(f.x)>R.X+.8||Math.abs(f.z)>R.Z+.8)f.back=true;if(f.back){const x=own.x-f.x,z=own.z-f.z,l=Math.hypot(x,z)||1;f.vx=x/l*R.fly*1.15;f.vz=z/l*R.fly*1.15;}f.x+=f.vx*dt;f.z+=f.vz*dt;
        for(const p of L){if(p===own?!f.back:p.dash)continue;if(p!==own&&p.safe)continue;if(Math.hypot(p.x-f.x,p.z-f.z)<.62){give(w,p,p===own?'back':'pass');break;}}}
      if(w.pt>=w.T){const o=w.r[w.h],vi=o.vid>1;if(vi)o.vid--;else{o.out=true;o.outT=w.time;}w.boom={x:o.x,z:o.z};w.fly=null;w.ph='boom';w.pt=0;w.fx.push({k:'boom',i:o.id});w.fx.push({k:vi?'vida':'out',i:o.id});}
    }
    function bot(seed,skill,i){const r=rng(seed),q=mk(),base=clamp(skill+(r()-.5)*.3,0,1);let re=0,wx=0,wz=0,got=-1,thr=0,seen=false,side=1;
      return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(o.out||w.ph!=='run')return q;let mx=0,mz=0;const t=w.time;
        if(w.h===i&&!w.fly){if(got!==w.got){got=w.got;thr=t+.25+r()*(1.1-.7*base);}let b=null,bd=99;for(const p of alive(w)){if(p===o)continue;const l=Math.hypot(p.x-o.x,p.z-o.z)+(p.safe?3:0);if(l<bd){bd=l;b=p;}}if(b){mx=b.x-o.x;mz=b.z-o.z;const m=Math.hypot(mx,mz)||1;mx/=m;mz/=m;if(t>thr&&bd<2.2+2.6*(1-base)+r()*1.2&&mx*o.fx+mz*o.fz>.8){q.aP=true;}}}
        else{const s=w.fly||w.r[w.h],dx=o.x-s.x,dz=o.z-s.z,l=Math.hypot(dx,dz)||1;if(t>re){re=t+.4+r()*.8;wx=(r()*2-1)*5;wz=(r()*2-1)*3;side=r()<.5?-1:1;}
          if(l<4.4&&w.h!==i){mx=dx/l-dz/l*side*.5;mz=dz/l+dx/l*side*.5;if(Math.abs(o.x)>R.X-1)mx-=Math.sign(o.x)*1.3;if(Math.abs(o.z)>R.Z-1)mz-=Math.sign(o.z)*1.3;}else{mx=(wx-o.x)*.4;mz=(wz-o.z)*.4;}
          if(w.fly&&w.h!==i&&!w.fly.back){const c=(w.fly.vx*dx+w.fly.vz*dz)/(l*R.fly);if(c>.9&&l<3.2&&!seen){seen=true;if(!o.dcd&&r()<.12+.4*base)q.aP=true;}}else seen=false;}
        const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m;}q.x=mx;q.y=-mz;return q;};}
    const PTS=[100,60,40,20,0],rank=w=>w.r.map((o,i)=>({i,o,key:o.out?o.outT:1e5})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key).map((e,k)=>({i:e.i,key:e.key,score:PTS[k],txt:e.o.out?'Explotó a los '+Math.round(e.o.outT)+' s':'No le explotó nunca'}));
    return {DEF,PAR,R,DT:1/60,make,step,bot,rank};
  })();
  return S;
})();
if (typeof module!=='undefined') module.exports=Sims;
