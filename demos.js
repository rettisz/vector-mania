/* DEMOSTRACIONES. Mientras Vector explica, un Vector juega de verdad en tu lugar: una escenita por cada frase.
   ini deja el juego en el momento justo; q decide qué hace él. Los botones 3D copian lo que él aprieta. */
const DEMO=(()=>{
  const go=(o,x,z,k=2)=>({x:clamp((x-o.x)*k,-1,1),y:clamp((o.z-z)*k,-1,1)});let tm=0,n=0,g='',b=null,pas=0,ult={};
  /* cada `cada` segundos, una vez */
  const cada=(t,s)=>{const a=Math.floor(tm/t),c=Math.floor((tm-G.DT)/t);return a!==c&&(!s||tm>s);};
  const rival=(w,me)=>w.r[(me.id+1)%5],quietos=w=>w.r.map(()=>({...Sims.NIL}));
  const puerta=k=>w=>{w.d.k=w.k=k;w.d.sw=null;w.d.fake=null;w.d.x=0;w.pt=.7;w.r.forEach((o,i)=>{o.x=(i-2)*2.2;o.z=5.2;});};
  const entra=(w,o,s)=>{const op=w.ph==='open',r=go(o,w.bus>-8?w.bus:0,op?0:1.7);return{x:r.x,y:op&&Math.abs(o.x-w.bus)<.4||!op?r.y:0,b:s===1&&o.z<2,aP:s===2&&op&&o.z<1.3&&!o.air&&Math.abs(o.x-w.bus)<.4};};
  /* repite la secuencia con calma, para que se entienda */
  const teclea=(w,o)=>({pose:w.ph==='go'&&!o.st&&w.pt>.35+o.in.length*.5?w.seq[o.in.length]:-1});
  /* sigue al pájaro más cercano que no sea paloma y dispara cuando lo tiene */
  const caza=(w,o)=>{let k=null,d=99;for(const p of w.b)if(p.k!==2&&!p.dead&&Math.abs(p.x)<5.6&&p.y>1.2&&p.y<6.6){const l=Math.hypot(p.x-o.ax,p.y-o.ay);if(l<d){d=l;k=p;}}
    if(!k)return{ax:o.ax,ay:o.ay};const m=Math.min(1,.16/Math.max(d,.01));return{ax:o.ax+(k.x-o.ax)*m,ay:o.ay+(k.y-o.ay)*m,aP:d<.25&&!o.cd&&!o.rl&&tm>.7&&tm%.5<.1};};
  const D={
    combi:[{ini:w=>{w.t=w.tr.ev[0].t-1.3;}},{ini:w=>{w.t=w.tr.ev[0].t-1.3;}},{ini:(w,o)=>{w.t=w.tr.ev[0].t+w.tr.ev[0].dur-.6;o.st=16;o.grip=1;},q:()=>({a:tm<.5})}],
    puerta:[{ini:puerta(0),solo:1,q:(w,o)=>entra(w,o,0)},{ini:puerta(1),solo:1,q:(w,o)=>entra(w,o,1)},{ini:puerta(2),solo:1,q:(w,o)=>entra(w,o,2)}],
    rappi:[{ini:w=>{w.r.forEach(o=>{o.d=24;o.v=12;});}},{ini:w=>{w.r.forEach(o=>{o.d=8;o.v=12;});},q:(w,o,b)=>({...b,a:true})},{ini:(w,o)=>{w.r.forEach(q=>{q.d=8;q.v=12;});o.w=.55;},q:()=>({a:true,x:Math.sin(tm*4)})}],
    ceviche:[{ini:w=>{w.sw=[];},q:()=>({aP:cada(.15,.3)})},{ini:w=>{w.sw=[];w.btn=1;},q:()=>({bP:cada(.15,.3)})},{ini:(w,o)=>{w.sw=[];o.tears=.6;},q:()=>({aP:cada(.1,.2)})}],
    malecon:[{q:(w,o,b)=>({...b,aP:false,b:false})},{ini:(w,o)=>{const p=rival(w,o);w.r.forEach((q,i)=>{q.x=(i-2)*1.5;q.z=-3;});o.x=-1.6;o.z=1;p.x=.1;p.z=1;},solo:1,q:(w,o)=>({x:tm<.25?.4:0,aP:cada(1.5,.6)})},
      {ini:(w,o)=>{const p=rival(w,o);w.r.forEach((q,i)=>{q.x=(i-2)*1.5;q.z=-3;});o.x=-.6;o.z=1;p.x=1.7;p.z=1;p.fx=-1;p.fz=0;},solo:1,q:()=>({b:tm>.6&&tm<1.5}),otros:(w,o,I)=>{const p=rival(w,o);I[p.id]={...Sims.NIL,x:tm<.3?-.3:0,aP:tm>.95&&tm-G.DT<=.95};}}],
    selfie:[{q:(w,o,b)=>({...b,aP:false})},{ini:(w,o)=>{w.at=2.4;w.fake=null;w.f.vx=0;o.x=w.f.x-1.2;o.z=w.f.z;},q:(w,o)=>tm<.4?go(o,w.f.x,w.f.z):{}},{ini:(w,o)=>{const p=rival(w,o);w.at=2.2;w.fake=null;w.f.vx=0;w.r.forEach((q,i)=>{q.x=5*(i%2?1:-1);q.z=2.5;});p.x=w.f.x+.5;p.z=w.f.z;o.x=w.f.x-1.3;o.z=w.f.z;},solo:1,q:()=>({x:tm<.35?.4:0,aP:cada(9,1.3)||tm>1.3&&tm-G.DT<=1.3})}],
    dice:[{ini:w=>{w.time=w.c[0].t0-.3;}},{ini:w=>{const c=w.c[0];w.time=c.t0-.3;c.says=false;c.fake=0;c.fake=1;},solo:1,q:w=>({pose:w.on&&tm>1.3&&tm-G.DT<=1.3?w.c[0].pose:-1})}],
    formas:[{},{ini:w=>{w.pt=w.tS-.5;},q:teclea},{ini:w=>{w.rev=true;w.seq=[...w.show].reverse();w.pt=w.tS-.9;},q:teclea}],
    pajaros:[{ini:w=>avanza(w,2.5),solo:2,q:(w,o)=>({...caza(w,o),aP:false})},{ini:w=>avanza(w,2.5),solo:2,q:caza},{ini:(w,o)=>{avanza(w,2.5);o.ammo=1;},solo:2,q:(w,o)=>({...caza(w,o),aP:false,bP:cada(2.2,.6)})}],
    cohete:[{ini:(w,o)=>{w.h=rival(w,o).id;w.T=30;},q:(w,o,b)=>({...b,aP:false})},{ini:(w,o)=>{w.h=o.id;w.got=-1;w.T=30;},q:(w,o,b)=>({...b,aP:tm>1.1&&tm-G.DT<=1.1})},{ini:(w,o)=>{w.h=rival(w,o).id;w.T=30;},q:(w,o,b)=>({...b,aP:cada(1.7,.7)})}]};
  function avanza(w,s){for(let i=0;i<s/G.DT;i++)G.step(w,[],G.DT);}
  const DURA={combi:4.2,puerta:3.6,rappi:4.6,ceviche:4,malecon:3.4,selfie:3.6,dice:3.4,formas:4.6,pajaros:4,cohete:3.4};
  function monta(){tm=0;fresh(1+(Math.random()*1e9|0));const me=w.r[cfg.who],d=(D[cur]||[])[pas]||{};b=bots;b[cfg.who]=G.bot(5,1,cfg.who);d.ini&&d.ini(w,me);w.fx.length=0;viste(true);ult={};}
  /* el personaje de quien juega se pone el terno de Vector y luego se lo quita */
  function viste(on){for(const p of RIG.list){if(p.who0?p.who0!==RIG.names[cfg.who]:p.who!==RIG.names[cfg.who])continue;let q=p.g;while(q&&q!==root[cur])q=q.parent;if(!q||!!p.who0===on)continue;const a={rig:p.rig,mesh:p.mesh,edge:p.edge};a.mesh.visible=false;if(a.edge)a.edge.visible=false;
      if(on){p.who0=p.who;p.who='vector';p.suyo=a;if(p.traje){Object.assign(p,p.traje);p.mesh.visible=true;}else{p.rig=null;p.edge=null;dress(p);}}else{p.traje=a;p.who=p.who0;p.who0=null;Object.assign(p,p.suyo);p.mesh.visible=true;if(p.edge)p.edge.visible=true;}}}
  let acu=0;
  return{D,on:false,get q(){return this.on?ult:null;},
    empieza(k){this.on=true;g=k;pas=0;n=0;acu=0;monta();},
    paso(i){if(this.on&&i!==pas){pas=i;monta();}},
    cierra(){if(!this.on)return;this.on=false;viste(false);},
    corre(dt){acu=Math.min(acu+dt,.1);const I=G.DT;while(acc2()){acu-=I;tm+=I;const me=w.r[cfg.who],d=(D[cur]||[])[pas]||{};const ins=d.solo===2?w.r.map(o=>({...Sims.NIL,ax:o.ax,ay:o.ay})):d.solo?quietos(w):b.map(f=>({...f(w)}));const mi=b[cfg.who](w);ins[cfg.who]={...Sims.NIL,...(d.q?d.q(w,me,mi):mi)};if(d.otros)d.otros(w,me,ins);const e=ins[cfg.who];
        ult={x:e.x,y:e.y,a:e.a,b:e.b,ax:e.ax,ay:e.ay,ta:e.aP?tm:ult.ta??-9,tb:e.bP?tm:ult.tb??-9,tp:e.pose>=0?tm:ult.tp??-9,pose:e.pose>=0?e.pose:ult.pose,t:tm};
        G.step(w,ins,I);for(const f of w.fx){conSfx(f.k,()=>V.fx(f,w));if(f.i===undefined||mine(f.i))SFX.ev(f);}if(tm>DURA[cur]||w.over){monta();break;}}
      function acc2(){return acu>=I;}}};
})();
