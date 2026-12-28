/* REGLAS DE LA EXPANSIÓN. Mismo contrato que sims.js. Los calendarios fijos van en c / tr / ob: no viajan por la red. */
(()=>{
  const S=Sims,{clamp,lerp,rng,NIL}=S,mk=()=>({...NIL}),pr=S.pr,alive=w=>w.r.filter(o=>!o.out),PTS=[100,60,40,20,0],caja=a=>a[0]*0+1;
  const gente=(n,f)=>S.fila(n,i=>({id:i,x:0,z:0,vx:0,vz:0,fx:0,fz:-1,dash:0,dcd:0,stun:0,score:0,out:false,...f(i)}));
  /* correr, esquivar y empujar: igual en todos */
  function corre(w,L,ins,dt,R){for(const o of L){const q=ins[o.id]||NIL;let x=q.x,z=-q.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}o.stun=Math.max(0,o.stun-dt);o.dcd=Math.max(0,o.dcd-dt);o.dash=Math.max(0,o.dash-dt);
      if(l>.25&&!o.stun&&!o.dash){const m=Math.hypot(x,z);o.fx=x/m;o.fz=z/m;}
      if(R.dv&&q.aP&&!o.dcd&&!o.stun){o.dash=.17;o.dcd=R.dcd||1.1;o.vx=o.fx*R.dv;o.vz=o.fz*R.dv;w.fx.push({k:'dash',i:o.id});}
      const v=R.v*(R.f?R.f(o):1);if(o.stun){const k=Math.exp(-4*dt);o.vx*=k;o.vz*=k;}else if(!o.dash){const k=Math.min(1,dt*(R.ac||12));o.vx+=(x*v-o.vx)*k;o.vz+=(z*v-o.vz)*k;}
      o.x=clamp(o.x+o.vx*dt,-R.X,R.X);o.z=clamp(o.z+o.vz*dt,R.Z0,R.Z1);}
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>=.86)continue;x/=l;z/=l;const m=(.86-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;
      for(const[p,q,s]of[[a,b,1],[b,a,-1]])if(p.dash&&(p.vx*x+p.vz*z)*s>2){q.vx=x*s*(R.hit||6);q.vz=z*s*(R.hit||6);q.stun=Math.max(q.stun,.4);p.dash=0;p.vx*=.2;p.vz*=.2;w.fx.push({k:'empuja',i:q.id,j:p.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2});}}}
  const va=(q,o,x,z,k=2)=>{const a=(x-o.x)*k,b=(z-o.z)*k,l=Math.max(1,Math.hypot(a,b));q.x=a/l;q.y=-b/l;return Math.hypot(x-o.x,z-o.z);};
  const orden=(w,f,t)=>w.r.map((o,i)=>({i,score:Math.round(o.score),key:f?f(o):o.score-i*1e-5,txt:t(o)})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key);
  const puesto=(w,f,t)=>w.r.map((o,i)=>({i,o,key:f(o)-i*1e-5})).filter(e=>!w.r[e.i].aus).sort((a,b)=>b.key-a.key).map((e,k)=>({i:e.i,key:e.key,score:PTS[k],txt:t(e.o)}));
  const ruido=(r,s)=>clamp(s+(r()-.5)*.3,0,1);

  S.util={corre,gente,va,orden,puesto,ruido,mk,PTS};
  /* ===== 11. Cruza la pista ===== */
  S.pista=(()=>{
    const DEF={cruces:4,traf:1,speed:1},PAR=[['cruces','Veces que hay que cruzar',2,8,1,''],['traf','Velocidad del tráfico',.5,1.6,.05],['speed','Velocidad al correr',.6,1.6,.05]];
    const Z=[4.6,3,1.4,-1.4,-3,-4.6],HX=[1.8,1.05,.85],HZ=[.68,.5,.36],R={v:5.2,X:7.2,Z0:-6.5,Z1:6.5,T:60,dv:9,dcd:1.3};
    function make(seed,P,n){const r=rng(seed),c=Z.map((z,i)=>{const k=Math.floor(r()*3),m=[3,4,4][k]-(r()<.35?1:0);return{z,dir:i<3?1:-1,v:[3.4,4.6,5.8][k]*(.85+r()*.4),n:m,gap:[10,8.2,8.6][k]*(.95+r()*.3),ph:r()*30,k};});
      return{P,rng:r,time:0,over:false,fx:[],c,fin:0,r:gente(n,i=>({x:(i-(n-1)/2)*1.7,z:6,n:0,lado:1,inm:0,done:0,golpes:0}))};}
    const xc=(w,l,j,t)=>{const s=l.n*l.gap,u=(((l.ph+j*l.gap+l.v*w.P.traf*(t+t*t*.004))%s)+s)%s;return(u-s/2)*l.dir;};
    const choque=(w,x,z,t,m=0)=>w.c.some(l=>{if(Math.abs(z-l.z)>HZ[l.k]+.3+m)return false;for(let j=0;j<l.n;j++)if(Math.abs(x-xc(w,l,j,t))<HX[l.k]+.25+m*2)return true;return false;});
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const L=w.r.filter(o=>!o.done);corre(w,L,ins,dt,{...R,v:R.v*w.P.speed,hit:7});
      for(const o of L){o.inm=Math.max(0,o.inm-dt);if(!o.inm&&choque(w,o.x,o.z,w.time)){o.stun=1.15;o.inm=1.9;o.golpes++;o.z=o.lado*6;o.vx=o.vz=0;w.fx.push({k:'choque',i:o.id,x:o.x});}
        if(o.z*o.lado<-5.45){o.lado*=-1;o.n++;w.fx.push({k:'cruza',i:o.id,n:o.n});if(o.n>=w.P.cruces){o.done=++w.fin;o.tf=w.time;w.fx.push({k:'meta',i:o.id,p:o.done});}}}
      if(w.time>R.T||w.fin>=pr(w).length-1)w.over=true;}
    const av=o=>o.done?1e4-o.tf:o.n*12+(6-o.z*o.lado);
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let esp=0,sx=0,osa=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(o.done||o.stun)return q;const d=-o.lado;q.y=0;
        const enSeg=Math.abs(o.z)>5.3||Math.abs(o.z)<.62;if(enSeg&&w.time<esp)return q;
        if(enSeg){let ok=true;const T=5/(R.v*w.P.speed);for(let k=1;k<=10&&ok;k++){const t=T*k/10,z=o.z+d*R.v*w.P.speed*t;if(Math.abs(z)>5.5)break;if(choque(w,o.x,z,w.time+t,.42*b-.12))ok=false;}if(!ok&&r()>(.012*(1-b))){if(w.time>osa){osa=w.time+.5+r();sx=r()<.5?0:r()<.5?-1:1;if(Math.abs(o.x)>5)sx=-Math.sign(o.x);}q.x=sx*.8;return q;}esp=0;}
        else if(!choque(w,o.x,o.z+d*.9,w.time+.12)||choque(w,o.x,o.z,w.time+.2)){}else return q;
        q.y=o.lado;if(r()<.012*(1-b))esp=w.time+.3+r()*(1.2-b);return q;};}
    return{DEF,PAR,R,HX,HZ,DT:1/60,make,step,bot,xc,rank:w=>puesto(w,av,o=>o.done?'Llegó en '+o.tf.toFixed(1)+' s':o.n+(o.n===1?' cruce':' cruces')+(o.golpes?', '+o.golpes+(o.golpes===1?' golpe':' golpes'):''))};
  })();

  /* ===== 12. Parapente ===== */
  S.parapente=(()=>{
    const DEF={largo:190,aire:1,aves:1},PAR=[['largo','Distancia a la cruz',120,300,10,' m'],['aire','Fuerza de las corrientes',.5,1.6,.05],['aves','Cantidad de gaviotas',0,2,.1]];
    const R={X:8,v:9,sink:1.15,sube:3.4,T:50};
    function make(seed,P,n){const r=rng(seed),L=P.largo,c=[],ob=[];for(let d=20,s=1;d<L-26;d+=15+r()*6){const x=(r()*2-1)*5;c.push({d,x,y:0});if(r()<.35)c.push({d,x:x>0?x-6:x+6,y:0});if(r()<.75*P.aves)ob.push({d:d+7+r()*3,x:(r()*2-1)*3,a:1.5+r()*2.5,f:1+r()*1.3,p:r()*6});if(r()<.35*P.aves)ob.push({d:d+10,x:(r()*2-1)*4,a:2,f:1.6,p:r()*6});s++;}
      return{P,rng:r,time:0,over:false,fx:[],c,ob,L,r:gente(n,i=>({x:(i-(n-1)/2)*3.4,y:14,d:0,v:R.v,g:-1,imp:0,inm:0,done:false,dist:99}))};}
    const ox=(b,t)=>b.x+Math.sin(t*b.f+b.p)*b.a;
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;for(const o of pr(w)){if(o.done)continue;const q=ins[o.id]||NIL,pi=q.a?1:0,fr=q.b&&!q.a?1:0;o.inm=Math.max(0,o.inm-dt);o.stun=Math.max(0,o.stun-dt);
        o.v+=((R.v+4*pi-3.2*fr)-o.v)*Math.min(1,dt*3);o.vx+=(clamp(q.x,-1,1)*5.6*(o.stun?.25:1)-o.vx)*Math.min(1,dt*5);o.x=clamp(o.x+o.vx*dt,-R.X,R.X);const d0=o.d,su=Math.min(o.imp,9*dt);o.imp-=su;o.d+=o.v*dt;o.y=Math.min(17,o.y+su-(R.sink+3.4*pi-.42*fr)*dt);
        w.c.forEach((g,k)=>{if(k>o.g&&d0<g.d&&o.d>=g.d&&Math.abs(o.x-g.x)<1.45){o.g=k;o.imp+=R.sube*w.P.aire;w.fx.push({k:'sube',i:o.id});}});
        if(!o.inm)for(const b of w.ob)if(Math.abs(b.d-o.d)<.7&&Math.abs(ox(b,w.time)-o.x)<.95){o.inm=1.2;o.stun=.6;o.imp=0;o.y-=.9;o.v*=.5;w.fx.push({k:'ave',i:o.id});break;}
        if(o.y<=0){o.y=0;o.done=true;o.dist=Math.hypot(o.d-w.L,o.x);o.score=Math.max(0,Math.round(100-7*o.dist));w.fx.push({k:'aterriza',i:o.id,p:o.score});}}
      /* dos velas no caben en el mismo sitio: se empujan de costado */
      const VV=pr(w);for(let i=0;i<VV.length;i++)for(let j=i+1;j<VV.length;j++){const a=VV[i],b=VV[j];if(a.done||b.done||Math.abs(a.d-b.d)>2.6||Math.abs(a.y-b.y)>3)continue;const x=b.x-a.x,f=2.7-Math.abs(x);if(f>0){const s=(x>=0?1:-1)*Math.min(f*.5,3.2*dt);a.x=clamp(a.x-s,-R.X,R.X);b.x=clamp(b.x+s,-R.X,R.X);}}
      if(pr(w).every(o=>o.done)||w.time>R.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill),e=(r()*2-1)*(1.1-b)*9;let des=0,re=0;return w=>{const o=w.r[i];q.x=0;q.a=q.b=false;if(o.done)return q;const f=w.L+e-o.d,ne=f/7.8,g=w.c.find((g,k)=>k>o.g&&g.d>o.d+1&&g.d<o.d+24);if(w.time>re){re=w.time+.6;des=(r()*2-1)*(1-b)*2;}let tx=0;if(g&&o.y<ne+1)tx=g.x+des*.5;else if(f<40)tx=des*.4;else tx=o.x;
        for(const a of w.ob)if(a.d>o.d&&a.d-o.d<8){const x=ox(a,w.time+(a.d-o.d)/9);if(Math.abs(x-o.x)<1.4&&r()<b)tx=o.x+(o.x>x?2.5:-2.5);}
        q.x=clamp((tx-o.x)*1.2,-1,1);if(o.y>ne+(f<45?.3:1.2))q.a=f<80||o.y>ne+4;else if(o.y<ne-.5)q.b=true;return q;};}
    return{DEF,PAR,R,ox,DT:1/60,make,step,bot,rank:w=>orden(w,o=>o.done?1e3-o.dist:0,o=>o.done?'A '+o.dist.toFixed(1)+' m de la cruz':'Se lo llevó el viento')};
  })();

  /* ===== 13. Pescador ===== */
  S.pesca=(()=>{
    const DEF={T:45,pesca:1,bromas:1},PAR=[['T','Duración',20,90,5,' s'],['pesca','Fuerza de los peces',.5,1.6,.05],['bromas','Botas y llantas',0,2,.1]];
    const K=[{p:10,m:3,w:.75},{p:20,m:6,w:.65},{p:45,m:10,w:.5},{p:-8,m:0,w:1.1},{p:-8,m:0,w:1.1}];
    function make(seed,P,n){const r=rng(seed),c=Array.from({length:60},(_,i)=>({w:.9+r()*1.9,k:i&&r()<.36*P.bromas?3+(r()<.5?1:0):r()<.13?2:r()<.45?1:0}));return{P,rng:r,time:0,over:false,fx:[],c,r:gente(n,()=>({st:'agua',t:0,n:0,m:0,kg:-1,peces:0,botas:0}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;for(const o of pr(w)){const q=ins[o.id]||NIL,e=w.c[o.n%60],K0=K[e.k];o.t+=dt;const sig=()=>{o.n++;o.st='agua';o.t=0;};
        if(o.st==='agua'){if(q.aP){o.t=Math.max(-.4,o.t-.9);w.fx.push({k:'wrong',i:o.id});}if(o.t>e.w){o.st='pica';o.t=0;w.fx.push({k:'pica',i:o.id,b:e.k});}}
        else if(o.st==='pica'){if(q.aP){o.kg=e.k;if(e.k>2){o.st='saca';o.t=0;o.score+=K0.p;o.botas++;w.fx.push({k:'bota',i:o.id,b:e.k});}else{o.st='jala';o.t=0;o.m=K0.m*w.P.pesca;w.fx.push({k:'ok',i:o.id});}}else if(o.t>K0.w){if(e.k<3)w.fx.push({k:'fuga',i:o.id});sig();}}
        else if(o.st==='jala'){if(q.aP){o.m-=1;w.fx.push({k:'key',i:o.id});}o.m=Math.min(K0.m*w.P.pesca+1,o.m+dt*1.15*w.P.pesca);if(o.m<=0){o.st='saca';o.t=0;o.score+=K0.p;o.peces++;w.fx.push({k:'pez',i:o.id,b:e.k,p:K0.p});}else if(o.t>5){w.fx.push({k:'fuga',i:o.id});sig();}}
        else if(o.t>(o.kg>2?1.5:.8))sig();}
      if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,re=0,cae=false,pr=0;return w=>{const o=w.r[i],e=w.c[o.n%60];q.aP=false;if(o.st==='pica'){if(n!==o.n){n=o.n;re=.18+r()*(.75-.5*b);cae=r()<.05+.3*(1-b);}if(o.t>re&&(e.k<3||cae))q.aP=true;}else if(o.st==='jala'&&w.time>pr){pr=w.time+1/(4+3.2*b+r());q.aP=true;}return q;};}
    return{DEF,PAR,K,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.peces+(o.peces===1?' pez':' peces')+(o.botas?', '+o.botas+' de broma':''))};
  })();

  /* ===== 14. Aplausómetro ===== */
  S.ritmo=(()=>{
    const DEF={T:34,vel:1,dif:1},PAR=[['T','Duración',20,60,2,' s'],['vel','Velocidad del baile',.7,1.4,.05],['dif','Cantidad de pasos',.5,1.6,.05]],W=.18;
    function make(seed,P,n){const r=rng(seed),b=.5/P.vel,c=[];let v=-1;for(let k=4;k*b<P.T;k++){const p=k*b/P.T,put=(t,g)=>{let x;do x=Math.floor(r()*4);while(x===v&&r()<.6);v=x;c.push({t,v:x,g});};if(r()<(.62+.38*p)*P.dif)put(k*b,p>.85);if(p>.3&&r()<.34*p*P.dif)put((k+.5)*b,p>.85);}
      return{P,rng:r,time:0,over:false,fx:[],c,r:gente(n,()=>({n:0,co:0,mx:0,ok:0,poseT:-9,pose:-1,res:''}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;for(const o of pr(w)){const q=ins[o.id]||NIL;while(o.n<w.c.length&&w.time-w.c[o.n].t>W){o.n++;o.co=0;o.res='mal';w.fx.push({k:'miss',i:o.id});}
        if(q.pose>=0){o.pose=q.pose;o.poseT=w.time;const e=w.c[o.n],d=e?Math.abs(e.t-w.time):9;if(d<W){o.n++;if(e.v===q.pose){o.co++;o.ok++;o.mx=Math.max(o.mx,o.co);const p=((d<.075?10:6)+Math.min(6,Math.floor(o.co/6)*2))*(e.g?2:1);o.score+=p;o.res=d<.075?'per':'ok';w.fx.push({k:'ok',i:o.id,p,v:q.pose,f:d<.075});}else{o.co=0;o.res='mal';w.fx.push({k:'wrong',i:o.id});}}else if(d<.5){o.co=0;o.score=Math.max(0,o.score-2);o.res='mal';w.fx.push({k:'wrong',i:o.id});}}}
      if(w.time>w.P.T+1)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,at=0,v=0;return w=>{const o=w.r[i],e=w.c[o.n];q.pose=-1;if(!e)return q;if(n!==o.n){n=o.n;at=e.t+(r()-.5)*(.34-.24*b);v=r()<.05+.2*(1-b)?Math.floor(r()*4):e.v;if(r()<.03+.1*(1-b))at=99;}if(w.time>=at){at=99;q.pose=v;}return q;};}
    return{DEF,PAR,W,NAMES:['△','□','✕','○'],DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.ok+' de '+w.c.length+', racha de '+o.mx)};
  })();

  /* ===== 15. Pasa el pasaje ===== */
  S.pasaje=(()=>{
    const DEF={T:42,prisa:1},PAR=[['T','Duración',20,80,2,' s'],['prisa','Apuro del cobrador',.6,1.6,.05]];
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],m:[],r:gente(n,()=>({ok:0,cae:0,poseT:-9,pose:-1}))};nueva(w,0);return w;}
    function nueva(w,k){w.m.push({id:k,a:pr(w)[Math.floor(w.rng()*pr(w).length)].id,de:-1,st:'va',t:0,need:0,lim:9,k:k%3});}
    const lim=w=>Math.max(.8,1.9-.026*w.time)/w.P.prisa,mia=(w,i)=>w.m.filter(m=>m.a===i&&m.st==='es').sort((a,b)=>b.t/b.lim-a.t/a.lim)[0];
    function pasa(w,m){m.de=m.a;do m.a=(m.a+1)%w.r.length;while(w.r[m.a].aus);m.st='va';m.t=0;}
    function step(w,ins,dt){w.fx.length=0;const t0=w.time;w.time+=dt;for(const[k,t]of[[1,11],[2,22]])if(t0<t&&w.time>=t){nueva(w,k);w.fx.push({k:'otra'});}
      for(const o of pr(w)){const q=ins[o.id]||NIL;if(q.pose<0)continue;o.pose=q.pose;o.poseT=w.time;const m=mia(w,o.id);if(!m)continue;if(m.need===q.pose){const p=8+Math.round(8*(1-m.t/m.lim));o.score+=p;o.ok++;w.fx.push({k:'ok',i:o.id,p});pasa(w,m);}else{o.score=Math.max(0,o.score-5);o.cae++;w.fx.push({k:'wrong',i:o.id});m.st='cae';m.t=0;}}
      for(const m of w.m){m.t+=dt;if(m.st==='va'&&m.t>.42){m.st='es';m.t=0;m.lim=lim(w);m.need=Math.floor(w.rng()*4);w.fx.push({k:'llega',i:m.a});}else if(m.st==='es'&&m.t>m.lim){const o=w.r[m.a];o.score=Math.max(0,o.score-5);o.cae++;w.fx.push({k:'cae',i:o.id});m.st='cae';m.t=0;}else if(m.st==='cae'&&m.t>.6)pasa(w,m);}
      if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let k='',at=0,v=0;return w=>{const m=mia(w,i);q.pose=-1;if(!m){k='';return q;}const s=m.id+'|'+m.de+'|'+m.need+Math.round((w.time-m.t)*20);if(k!==s&&m.t<.05||!k){k=s;at=w.time+.35+r()*(1.05-.7*b);v=r()<.04+.14*(1-b)?Math.floor(r()*4):m.need;}if(w.time>=at){at=w.time+.5;q.pose=v;v=m.need;}return q;};}
    return{DEF,PAR,mia,NAMES:['△','□','✕','○'],DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.ok+' pasadas'+(o.cae?', '+o.cae+' al piso':''))};
  })();

  /* ===== 16. Lluvia de Vector ===== */
  S.lluvia=(()=>{
    const DEF={T:42,ritmo:1,malo:1},PAR=[['T','Duración',20,80,2,' s'],['ritmo','Cantidad de cosas',.5,1.8,.05],['malo','Cosas que duelen',0,2,.1]],PT=[10,15,30,-10,-10,-10],R={v:5.2,X:6.6,Z0:-2.6,Z1:3.4,dv:9.5,dcd:1.1,hit:6.5};
    function make(seed,P,n){return{P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,sig:.6,r:gente(n,i=>({x:(i-(n-1)/2)*1.9,z:1,ok:0,au:0}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const r=w.rng;corre(w,pr(w),ins,dt,R);
      if(w.time>w.sig&&w.time<w.P.T-1.7){w.sig=w.time+lerp(.8,.34,w.time/w.P.T)*(.6+r()*.8)/w.P.ritmo;const m=r()<.36*w.P.malo,k=m?3+Math.floor(r()*3):r()<.1?2:r()<.35?1:0;w.o.push({id:w.nid++,k,x:(r()*2-1)*(R.X-.4),z:R.Z0+.3+r()*(R.Z1-R.Z0-.6),t:0,T:1.75-.35*w.time/w.P.T});if(w.nid%9===8)w.fx.push({k:'tira'});}
      for(const e of w.o){e.t+=dt;if(e.t>=e.T){let b=null,bd=.82;for(const o of pr(w)){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;b=o;}}if(b){b.score=Math.max(0,b.score+PT[e.k]);if(e.k<3)b.ok++;else{b.stun=.75;b.au++;}w.fx.push({k:e.k<3?'coge':'auch',i:b.id,b:e.k,p:PT[e.k]});}else w.fx.push({k:'piso',b:e.k,x:e.x,z:e.z});e.ya=1;}}
      w.o=w.o.filter(e=>!e.ya);if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let re=0,tg=-1,tx=0,tz=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(w.time>re){re=w.time+.25+r()*(.9-.6*b);let B=null,bd=99;for(const e of w.o){if(e.k>2&&r()>.12*(1-b))continue;const d=Math.hypot(e.x-o.x,e.z-o.z),f=e.T-e.t;if(d/5>f+.15)continue;const v=d-(e.k===2?4:e.k)+r()*2*(1-b)+f;if(v<bd){bd=v;B=e;}}if(B){tg=B.id;tx=B.x+(r()-.5)*(1-b);tz=B.z+(r()-.5)*(1-b);}else tg=-1;}
        const mal=w.o.find(e=>e.k>2&&e.T-e.t<.6&&Math.hypot(e.x-o.x,e.z-o.z)<1);if(mal&&b>.35){va(q,o,o.x+(o.x-mal.x||.5)*4,o.z+(o.z-mal.z||.5)*4);}else if(tg>=0)va(q,o,tx,tz,1.6);if(r()<.004)q.aP=true;return q;};}
    return{DEF,PAR,R,PT,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.ok+' atrapadas'+(o.au?', '+o.au+(o.au===1?' golpe':' golpes'):''))};
  })();

  /* ===== 17. Pedidos en orden ===== */
  S.pedidos=(()=>{
    const DEF={T:42,trick:1},PAR=[['T','Duración',20,80,2,' s'],['trick','Cambios de Vector',0,2,.1]];
    function make(seed,P,n){const r=rng(seed),c=Array.from({length:50},(_,k)=>Array.from({length:Math.min(6,3+Math.floor(k/3))},()=>Math.floor(r()*4)));return{P,rng:r,time:0,over:false,fx:[],c,mp:[0,1,2,3],cam:P.trick?9/P.trick:1e9,r:gente(n,()=>({n:0,k:0,lock:0,poseT:-9,pose:-1,mal:0}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;if(w.time>w.cam){w.cam=w.time+(6+w.rng()*3)/w.P.trick;const a=w.mp.slice();let b;do{b=a.map(v=>[w.rng(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);}while(b.filter((v,i)=>v===a[i]).length>1);w.mv=a;w.mt=w.time;w.mp=b;w.fx.push({k:'swap'});}
      for(const o of pr(w)){const q=ins[o.id]||NIL;o.lock=Math.max(0,o.lock-dt);if(q.pose<0||o.lock)continue;o.pose=q.pose;o.poseT=w.time;const L=w.c[o.n%50];if(w.mp[q.pose]===L[o.k]||w.mt!==undefined&&w.time-w.mt<.45&&w.mv[q.pose]===L[o.k]){o.k++;w.fx.push({k:'key',i:o.id,v:q.pose});if(o.k>=L.length){const p=L.length*5;o.score+=p;o.n++;o.k=0;w.fx.push({k:'plate',i:o.id,p});}}else{o.k=0;o.lock=.8;o.mal++;w.fx.push({k:'wrong',i:o.id});}}
      if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let at=1,sw=0;return w=>{const o=w.r[i];q.pose=-1;if(o.lock){at=w.time+o.lock+.25+r()*.4;return q;}if(sw!==w.cam){sw=w.cam;at=Math.max(at,w.time+.5+r()*(1-b));}if(w.time>at){at=w.time+.34+r()*(.75-.5*b);q.pose=r()<.02+.08*(1-b)?Math.floor(r()*4):w.mp.indexOf(w.c[o.n%50][o.k]);}return q;};}
    return{DEF,PAR,DT:1/60,make,step,bot,rank:w=>orden(w,o=>o.score+o.k*.1-o.id*1e-5,o=>o.n+(o.n===1?' pedido':' pedidos')+(o.mal?', '+o.mal+' mal':''))};
  })();

  /* ===== 18. Preguntas rápidas ===== */
  S.preguntas=(()=>{
    /* la primera respuesta es la correcta; al jugar se mezclan */
    const Q=[['¿Quién es el más mentiroso del grupo?','Rabo','Rabo, pero dice que no','Un primo de Rabo','Nadie, todos son santos'],['¿Cuál es la capital del Perú?','Lima','Cusco','Arequipa','La casa de Vector'],['¿Qué pescado… digo, qué ingrediente cocina el ceviche?','El limón','La hornilla','El microondas','La fe'],['¿Cuánto es 7 por 8?','56','54','63','Depende del día'],['¿En qué océano está la Costa Verde?','Pacífico','Atlántico','Índico','La tina de Vector'],
      ['¿Qué animal sale en el escudo del Perú?','La vicuña','La llama','La alpaca','El cuy'],['¿Cuántos lados tiene un hexágono?','6','5','8','7'],['¿Qué se grita para bajar de la combi?','¡Baja en la esquina!','¡Gol!','¡Salud!','¡Bingo!'],['¿Quién escribe el reglamento de esta fiesta?','Vector','La FIFA','El que gana','Rabo, según él'],['¿De qué está hecha la causa?','Papa','Arroz','Yuca','Problemas'],
      ['¿Cuál es el planeta más grande del sistema solar?','Júpiter','Saturno','La Tierra','El ego de Vector'],['¿En qué ciudad queda Machu Picchu más cerca?','Cusco','Trujillo','Tacna','Piura'],['¿Qué día se celebra la independencia del Perú?','28 de julio','15 de setiembre','4 de julio','8 de octubre'],['¿Cuántos minutos tiene una hora y media?','90','75','100','80'],['Si Rabo dice “ya estoy llegando”, ¿dónde está?','En su cama','En la esquina','Tocando la puerta','En el taxi'],
      ['¿Qué gas necesitamos para respirar?','Oxígeno','Helio','Neón','El de la gaseosa'],['¿Cuál es el metal que se pega al imán?','Hierro','Oro','Plata','Cobre'],['¿Qué fruta lleva el pisco sour?','Limón','Naranja','Piña','Maracuyá'],['¿Cuántos jugadores entran a la cancha por equipo en fútbol?','11','10','12','9'],['¿Qué color sale de mezclar azul y amarillo?','Verde','Morado','Naranja','Marrón'],
      ['¿Cuál es el lago navegable más alto del mundo?','Titicaca','Victoria','Baikal','La pileta de la plaza'],['¿Qué se usa para tapar el sol con un dedo?','Un dedo','Un muro','Una sombrilla','Un abogado'],['Rabo jura que ganó. ¿Qué significa?','Que perdió','Que ganó','Que empató','Que durmió bien'],['¿Cuántas patas tiene una araña?','8','6','10','4'],['¿Quién es más guapo?','Vector','Vector de perfil','Vector dormido','Nadie más'],
      ['¿Qué moneda se usa en el Perú?','El sol','El peso','El real','El bolívar'],['¿Qué pesa más: un kilo de plomo o uno de plumas?','Pesan igual','El plomo','Las plumas','El que carga'],['¿Cuál es el río más caudaloso del mundo?','Amazonas','Nilo','Rímac','Danubio'],['¿Cuántos meses tienen 28 días?','Los doce','Uno','Dos','Ninguno'],['¿En qué continente está Egipto?','África','Asia','Europa','Oceanía'],
      ['¿Qué parte de la planta es la papa?','El tallo','La raíz','La hoja','La flor'],['¿Qué número romano es la C?','100','50','500','1000'],['¿Qué come un cuy?','Alfalfa','Pollo','Pescado','Combos'],['¿Qué cosa no se presta nunca?','El cargador','La hora','El saludo','La opinión'],['¿Qué se le dice al cobrador que no te da vuelto?','¡Mi vuelto!','Gracias','Quédese','Te amo'],
      ['¿Cuántos segundos hay en dos minutos?','120','100','60','200'],['¿Cuál de estos es un mamífero?','El delfín','El tiburón','El pulpo','La trucha'],['¿Qué línea imaginaria divide la Tierra en norte y sur?','El ecuador','El meridiano','El trópico','La Javier Prado'],['¿Quién encontró las monedas que se perdieron?','Vector, y son suyas','La policía','Nadie','El perro'],['¿Qué estación empieza en Lima en diciembre?','Verano','Invierno','Otoño','Primavera']];
    const DEF={rounds:7,time:9},PAR=[['rounds','Cantidad de preguntas',3,15,1,''],['time','Segundos para responder',4,15,1,' s']];
    function make(seed,P,n){const r=rng(seed),ix=Q.map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,P.rounds),c=ix.map(([,q])=>({q,o:[0,1,2,3].map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(e=>e[1])}));return{P,rng:r,time:0,over:false,fx:[],c,n:0,ph:'go',pt:0,pri:-1,r:gente(n,()=>({a:-1,at:0,ok:0,poseT:-9,pose:-1,g:0}))};}
    const bien=w=>w.c[w.n].o.indexOf(0);
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;if(w.ph==='go'){for(const o of pr(w)){const q=ins[o.id]||NIL;if(q.pose<0||o.a>=0||w.pt<.5)continue;o.a=o.pose=q.pose;o.at=w.pt;o.poseT=w.time;w.fx.push({k:'key',i:o.id});if(q.pose===bien(w)&&w.pri<0)w.pri=o.id;}
          if(w.pt>w.P.time||pr(w).every(o=>o.a>=0)&&w.pt>w.r.reduce((m,o)=>Math.max(m,o.at),0)+.35){w.ph='ver';w.pt=0;const b=bien(w);for(const o of pr(w)){o.g=o.a<0?0:o.a===b?10+Math.round(10*(1-o.at/w.P.time))+(w.pri===o.id?5:0):-5;o.score=Math.max(0,o.score+o.g);if(o.a===b)o.ok++;w.fx.push({k:o.a===b?'bien':'mal',i:o.id,p:o.g});}w.fx.push({k:'ver'});}}
      else if(w.pt>2.5){if(w.n+1>=w.c.length)w.over=true;else{w.n++;w.ph='go';w.pt=0;w.pri=-1;for(const o of pr(w))o.a=-1;w.fx.push({k:'nueva'});}}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,at=0,v=0;return w=>{q.pose=-1;const o=w.r[i];if(w.ph!=='go'||o.a>=0)return q;if(n!==w.n){n=w.n;at=1.9+r()*(6-3.5*b);v=r()<.3+.5*b?bien(w):Math.floor(r()*4);}if(w.pt>at)q.pose=v;return q;};}
    return{DEF,PAR,Q,bien,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.ok+' de '+w.P.rounds+' correctas')};
  })();

  /* ===== 19. Penales con Vector ===== */
  S.penales=(()=>{
    const DEF={rounds:5,tapa:1,trick:1},PAR=[['rounds','Cantidad de tiros',3,10,1,''],['tapa','Qué tan bien tapa Vector',.5,1.6,.05],['trick','Trampas de Vector',0,1,.1]],R={T:4.6,G:2.4};
    function ronda(w){const r=w.rng;w.n++;w.ph='apunta';w.pt=0;w.lado=Math.floor(r()*3)-1;w.mira=r()<.6?w.lado:Math.floor(r()*3)-1;const t=w.n===1?0:r()<w.P.trick?1+Math.floor(r()*4):0;w.gig=t===1||t===4;w.rue=t===2||t===4;w.car=t===3;w.gc=0;for(const o of pr(w)){o.tx=0;o.ty=.35;o.lk=false;o.pw=0;o.res='';}w.fx.push({k:'ronda',t});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],n:0,r:gente(n,()=>({tx:0,ty:.35,lk:false,pw:0,res:'',goles:0}))};ronda(w);w.fx=[];return w;}
    const pot=(w,o)=>{const u=(w.pt*1.15+o.id*.13)%2;return u<1?u:2-u;},arco=(w,t)=>w.rue?Math.sin(t*2.1)*1.5:0;
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;if(w.ph==='apunta'){w.gc=arco(w,w.pt);let todos=true;for(const o of pr(w)){const q=ins[o.id]||NIL;if(!o.lk){o.tx=clamp(o.tx+q.x*dt*1.7,-1.25,1.25);o.ty=clamp(o.ty+q.y*dt*1.5,0,1);if(q.aP&&w.pt>.35){o.lk=true;o.pw=pot(w,o);w.fx.push({k:'ok',i:o.id});}}todos=todos&&o.lk;}
          if(w.pt>R.T||todos){for(const o of pr(w))if(!o.lk){o.lk=true;o.pw=.15;}w.ph='tiro';w.pt=0;w.fx.push({k:'pito'});}}
      else if(w.ph==='tiro'&&w.pt>.62){w.ph='ver';w.pt=0;for(const o of pr(w)){const x=o.tx*2.6-w.gc,ab=Math.abs(x),g=(w.gig?1.35:.8)*w.P.tapa+(o.pw<.35?.9:0)-(o.ty>.72?.3:0),ang=ab>1.65&&ab<R.G;o.res=o.pw>.9||o.ty>.8&&o.pw>.78?'nubes':ab>R.G?'fuera':ab>R.G-.13?'palo':Math.abs(x-w.lado*1.55)<g?'tapa':ang?'angulo':'gol';if(o.res==='gol'||o.res==='angulo'){o.goles++;o.score+=o.res==='angulo'?15:10;}w.fx.push({k:'res',i:o.id,r:o.res});}}
      else if(w.ph==='ver'&&w.pt>1.9){if(w.n>=w.P.rounds)w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,tx=0,ty=0,pw=0,mi=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(w.ph!=='apunta')return q;if(n!==w.n){n=w.n;const l=r()<.55?(w.mira<=0?1:-1):r()<.5?1:-1;tx=l*(.5+r()*.42)+(r()-.5)*(1-b)*.5;ty=.15+r()*.6;pw=.5+r()*.28+(r()<.3*(1-b)?.25:0);mi=.9+r()*2.2;}
        const X=tx+(w.rue?w.gc/2.6*b:0);q.x=clamp((X-o.tx)*4,-1,1);q.y=clamp((ty-o.ty)*4,-1,1);if(!o.lk&&w.pt>mi&&Math.abs(pot(w,o)-pw)<.05+.05*(1-b))q.aP=true;return q;};}
    return{DEF,PAR,R,pot,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.goles+(o.goles===1?' gol':' goles')+' de '+w.P.rounds)};
  })();

  /* ===== 20. ¿Quién es Vector? ===== */
  S.impostor=(()=>{
    const DEF={T:30,meta:24},PAR=[['T','Tiempo para juntar',15,60,5,' s'],['meta','Meta del cofre',10,50,2,'']],R={v:5,X:6.8,Z0:-3.4,Z1:4,dv:0},C={x:0,z:-.6},VZ=2.4,VX=i=>(i-2)*2.5;
    const nueva=w=>{const r=w.rng;let x,z;do{x=(r()*2-1)*6.4;z=-3+r()*6.6;}while(Math.hypot(x-C.x,z-C.z)<2.2);w.o.push({id:w.nid++,x,z});};
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,ph:'junta',pt:0,pot:0,pd:[],imp:0,r:gente(n,i=>({x:(i-(n-1)/2)*1.8,z:3.2,c:0,voto:-1,rob:0,dep:0}))};w.imp=pr(w)[Math.floor(w.rng()*pr(w).length)].id;for(let i=0;i<5;i++)nueva(w);return w;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;if(w.ph==='ver'){if(w.pt>4.6)w.over=true;return;}corre(w,pr(w),ins,dt,R);
      for(const p of w.pd)p.t-=dt;for(const p of w.pd)if(p.t<=0){w.pot=Math.max(0,w.pot+p.v);w.fx.push({k:p.v>0?'suma':'resta',n:Math.abs(p.v)});}w.pd=w.pd.filter(p=>p.t>0);
      if(w.ph==='junta'){for(const o of pr(w)){if(o.c<3){const e=w.o.find(e=>!e.ya&&Math.hypot(e.x-o.x,e.z-o.z)<.7);if(e){e.ya=1;o.c++;w.fx.push({k:'coge',i:o.id});}}if(o.c&&Math.hypot(o.x-C.x,o.z-C.z)<1.35){const m=o.id===w.imp;w.pd.push({t:.25+w.rng()*1.5,v:m?-o.c:o.c});o.score+=o.c*(m?3:2);if(m)o.rob+=o.c;else o.dep+=o.c;w.fx.push({k:'deja',i:o.id,n:o.c});o.c=0;}}
        if(w.o.some(e=>e.ya)){w.o=w.o.filter(e=>!e.ya);}if(w.o.length<6&&w.rng()<dt*1.7)nueva(w);if(w.pt>w.P.T){w.ph='vota';w.pt=0;w.o=[];for(const p of w.pd)w.pot=Math.max(0,w.pot+p.v);w.pd=[];w.fx.push({k:'vota'});}}
      else{for(const o of pr(w)){o.voto=-1;for(let i=0;i<w.r.length;i++)if(i!==o.id&&!w.r[i].aus&&Math.hypot(o.x-VX(i),o.z-VZ)<1.15)o.voto=i;}
        if(w.pt>8){w.ph='ver';w.pt=0;let mal=0;for(const o of pr(w)){if(o.id===w.imp)continue;if(w.pot>=w.P.meta)o.score+=8;if(o.voto===w.imp)o.score+=18;else mal++;}w.r[w.imp].score+=mal*9;w.fx.push({k:'final'});}}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let v=-2,tx=0,tz=0,tg=-1,re=0,lim=3;return w=>{const o=w.r[i];q.x=q.y=0;if(w.ph==='junta'){if(o.c>=lim||o.c&&w.P.T-w.pt<2.5){if(va(q,o,C.x,C.z)<1.3)lim=1+Math.floor(r()*3);return q;}if(w.time>re||!w.o.some(e=>e.id===tg)){re=w.time+1+r();let bd=99;for(const e of w.o){const d=Math.hypot(e.x-o.x,e.z-o.z)+r()*3*(1.1-b);if(d<bd){bd=d;tg=e.id;tx=e.x;tz=e.z;}}}va(q,o,tx,tz);}
        else if(w.ph==='vota'){if(v===-2){v=i!==w.imp&&r()<.22+.38*b?w.imp:-1;while(v<0||v===i||w.r[v].aus)v=Math.floor(r()*w.r.length);re=w.pt+.4+r()*2.5;}if(w.pt>re&&Math.hypot(o.x-VX(v),o.z-VZ)>.55)va(q,o,VX(v)+(i-2)*.12,VZ+(i%2?.3:-.3));}return q;};}
    return{DEF,PAR,R,C,VX,VZ,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.id===w.imp?'Era Vector: robó '+o.rob:'Puso '+o.dep+(o.voto===w.imp?' y lo descubrió':' y no lo vio'))};
  })();

  /* ===== 21. Todos contra Vector ===== */
  S.gigante=(()=>{
    const DEF={hp:290,rabia:1,T:60},PAR=[['hp','Vida de Vector',100,600,10,''],['rabia','Rabia de Vector',.5,1.6,.05],['T','Tiempo',30,120,5,' s']],DM=[2,3,5],R={v:5.1,X:7.4,Z0:-2.4,Z1:4.6,dv:10,dcd:1.2,hit:0},CAT={x:0,z:3.6};
    const cosa=w=>{const r=w.rng;w.o.push({id:w.nid++,k:r()<.55?0:r()<.6?1:2,x:(r()*2-1)*6.8,z:-1.6+r()*5.6});};
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,hp:P.hp,gol:[],tiros:[],sig:3,cub:0,cat:0,cae:0,r:gente(n,i=>({x:(i-(n-1)/2)*2,z:3,m:-1,dano:0,pis:0}))};/* con menos gente, Vector aguanta menos */{const k=pr(w).length/n;if(k<1){w.P={...P,hp:Math.round(P.hp*k)};w.hp=w.P.hp;}}for(let i=0;i<7;i++)cosa(w);return w;}
    function dana(w,o,d){if(w.cae)return;if(w.cub>0){w.fx.push({k:'rebota',i:o.id});return;}d=Math.min(d,w.hp);w.hp-=d;o.dano+=d;o.score+=d;w.cat=Math.min(20,w.cat+d);w.fx.push({k:'daño',i:o.id,p:d});if(w.hp<=0){w.cae=.01;o.score+=5;w.fx.push({k:'cae',i:o.id});}}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const r=w.rng,ra=w.P.rabia*(1+.6*(1-w.hp/w.P.hp));if(w.cae){w.cae+=dt;if(w.cae>3)w.over=true;}
      const an=w.r.map(o=>{const q=ins[o.id]||NIL;return o.m>=0&&q.aP&&!o.stun?1:0;}),ii=w.r.map((o,i)=>o.m>=0?{...(ins[i]||NIL),aP:false}:ins[i]);corre(w,pr(w),ii,dt,R);
      for(const o of pr(w)){if(an[o.id]){w.tiros.push({id:w.nid++,i:o.id,k:o.m,x:o.x,z:o.z,t:0});w.fx.push({k:'tira',i:o.id});o.m=-1;}
        if(o.m<0&&!o.stun){const e=w.o.find(e=>!e.ya&&Math.hypot(e.x-o.x,e.z-o.z)<.75);if(e){e.ya=1;o.m=e.k;w.fx.push({k:'coge',i:o.id});}}
        if(w.cat>=20&&o.m>=0&&Math.hypot(o.x-CAT.x,o.z-CAT.z)<1.3&&!w.cae){w.cat=0;o.m=-1;w.fx.push({k:'catapulta',i:o.id});w.tiros.push({id:w.nid++,i:o.id,k:3,x:CAT.x,z:CAT.z,t:-.15});}}
      for(const t of w.tiros){t.t+=dt;if(t.t>.62){t.ya=1;dana(w,w.r[t.i],t.k===3?14:DM[t.k]);}}w.tiros=w.tiros.filter(t=>!t.ya);if(w.o.some(e=>e.ya))w.o=w.o.filter(e=>!e.ya);if(w.o.length<6&&r()<dt*2.4)cosa(w);
      w.cub=Math.max(0,w.cub-dt);if(!w.cae&&w.time>w.sig){w.sig=w.time+(2.3+r()*1.6)/ra;if(r()<.26&&w.cub<=0){w.cub=1.9;w.fx.push({k:'cubre'});}else{const n=1+(w.hp<w.P.hp*.6?1:0)+(w.hp<w.P.hp*.3?1:0);for(let i=0;i<n;i++){const V=pr(w),o=V[Math.floor(r()*V.length)];w.gol.push({id:w.nid++,x:clamp(o.x+o.vx*.4,-6.6,6.6),z:clamp(o.z+o.vz*.4,-1.6,4),t:0,T:1.25/Math.sqrt(ra)});}w.fx.push({k:'alza'});}}
      for(const g of w.gol){g.t+=dt;if(g.t>g.T&&!g.h){g.h=1;w.fx.push({k:'pisa',x:g.x,z:g.z});for(const o of pr(w))if(Math.hypot(o.x-g.x,o.z-g.z)<1.6&&!o.dash){o.stun=1.3;o.m=-1;o.pis++;o.score=Math.max(0,o.score-2);w.fx.push({k:'aplasta',i:o.id});}}}w.gol=w.gol.filter(g=>g.t<g.T+.35);
      if(w.time>w.P.T&&!w.cae)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let tg=-1,at=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;const g=w.gol.find(g=>!g.h&&Math.hypot(g.x-o.x,g.z-o.z)<2&&g.t>.25+.5*(1-b));if(g){va(q,o,o.x+(o.x-g.x||.4)*5,o.z+(o.z-g.z||.4)*5);if(g.T-g.t<.3&&r()<b*.2)q.aP=o.m<0;return q;}
        if(o.m<0){let e=w.o.find(e=>e.id===tg);if(!e){let bd=99;for(const c of w.o){const d=Math.hypot(c.x-o.x,c.z-o.z)-c.k*.6+r()*2*(1-b);if(d<bd){bd=d;e=c;tg=c.id;}}}if(e)va(q,o,e.x,e.z);at=w.time+.3+r()*(1.3-b);}else if(w.cat>=20&&(i+Math.floor(w.time))%2)va(q,o,CAT.x,CAT.z);else if(w.time>at&&(w.cub<=0||r()<.02*(1-b)))q.aP=true;return q;};}
    return{DEF,PAR,R,CAT,DM,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.dano+' de daño'+(o.pis?', '+o.pis+(o.pis===1?' pisotón':' pisotones'):''))};
  })();

  /* ===== 22. Un, dos, tres, Vector ===== */
  S.luz=(()=>{
    const DEF={speed:1,ojo:1},PAR=[['speed','Velocidad al correr',.6,1.6,.05],['ojo','Mañas de Vector',.5,1.6,.05]],R={v:2.05,ac:4.5,X:6.6,Z0:-6,Z1:6.4,T:65,dv:7.5,dcd:2.2,hit:5};
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],ph:'canta',pt:0,dur:1.8,am:0,fin:0,r:gente(n,i=>({x:(i-(n-1)/2)*2.1,z:6,done:0,caido:0,tf:0}))};return w;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const r=w.rng,L=w.r.filter(o=>!o.done);corre(w,L,ins,dt,{...R,v:R.v*w.P.speed});
      if(w.ph==='canta'){if(w.am&&w.pt>w.am){w.am=0;w.fx.push({k:'amago'});}if(w.pt>w.dur){w.ph='gira';w.pt=0;w.fx.push({k:'gira'});}}
      else if(w.ph==='gira'){if(w.pt>.42/Math.sqrt(w.P.ojo)){w.ph='mira';w.pt=0;w.dur=.9+r()*1.3;w.fx.push({k:'mira'});}}
      else{for(const o of L)if(Math.hypot(o.vx,o.vz)>.55&&o.z<5.9&&!o.pil){o.pil=1;o.caido++;o.stun=1;o.z=Math.min(6,o.z+4.2);o.vx=o.vz=0;w.fx.push({k:'pillado',i:o.id});}if(w.pt>w.dur){w.ph='canta';w.pt=0;w.dur=(.5+r()*1.6)/Math.sqrt(w.P.ojo);w.am=r()<.4?w.dur*(.35+r()*.3):0;for(const o of pr(w))o.pil=0;w.fx.push({k:'canta'});}}
      for(const o of L)if(o.z<-4.7){o.done=++w.fin;o.tf=w.time;w.fx.push({k:'meta',i:o.id,p:o.done});}
      if(w.time>R.T||w.fin>=pr(w).length-1)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let k='',para=0,x0=null,cie=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(x0===null)x0=o.x;if(o.done||o.stun)return q;const s=w.ph+w.dur;if(k!==s){k=s;if(w.ph==='canta')para=w.dur*(.55+.45*b+r()*.5);if(w.ph==='gira')cie=r()<.1+.35*(1-b)?.35+r()*.4:r()*.12;}
        if(w.ph==='canta'){if(w.pt<para){q.y=1;q.x=clamp((x0*.6-o.x)*.5,-.4,.4);}}else if(w.ph==='gira'&&w.pt<cie)q.y=1;else if(w.ph==='mira'){if(w.pt<cie-.42)q.y=1;else if(!o.dcd&&r()<.004){const p=w.r.find(p=>p!==o&&!p.done&&Math.hypot(p.x-o.x,p.z-o.z)<1.2);if(p&&(p.x-o.x)*o.fx+(p.z-o.z)*o.fz>.6)q.aP=true;}}return q;};}
    return{DEF,PAR,R,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>o.done?1e4-o.tf:6-o.z,o=>o.done?'Tocó a Vector a los '+Math.round(o.tf)+' s':(o.caido?'Pillado '+o.caido+(o.caido===1?' vez':' veces'):'Fue muy lento'))};
  })();

  /* ===== 23. Infla el globo ===== */
  S.globo=(()=>{
    const DEF={rounds:4,fuelle:1},PAR=[['rounds','Cantidad de rondas',2,8,1,''],['fuelle','Fuerza del soplido',.6,1.6,.05]],PT=[12,8,5,3,1];
    function ronda(w){const r=w.rng;w.n++;w.ph='infla';w.pt=0;w.b=.42+r()*.58;w.mien=r()<.5?w.b*(.45+r()*.35):0;for(const o of pr(w)){o.s=.08;o.st='';o.g=0;}}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],n:0,b:1,mien:0,r:gente(n,()=>({s:.08,st:'',g:0,rev:0}))};ronda(w);return w;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;if(w.ph==='infla'){let fin=true;for(const o of pr(w)){const q=ins[o.id]||NIL;if(o.st===''&&q.a&&w.pt>.3)o.st='sopla';if(o.st==='sopla'){if(!q.a){o.st='para';w.fx.push({k:'ok',i:o.id});}else{o.s+=dt*(.105+.05*o.s)*w.P.fuelle;if(o.s>=w.b){o.st='pum';o.rev++;w.fx.push({k:'pum',i:o.id});}}}if(o.st===''||o.st==='sopla')fin=false;}
          if(fin||w.pt>11){w.ph='ver';w.pt=0;const L=w.r.filter(o=>o.st!=='pum'&&o.s>.1).sort((a,b)=>b.s-a.s);L.forEach((o,k)=>{o.g=PT[k];o.score+=o.g;});for(const o of pr(w))w.fx.push({k:'res',i:o.id,p:o.g});}}
      else if(w.pt>2.2){if(w.n>=w.P.rounds)w.over=true;else{ronda(w);w.fx.push({k:'nueva'});}}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,m=0,d=0;return w=>{const o=w.r[i];q.a=false;if(w.ph!=='infla'||o.st==='para'||o.st==='pum')return q;if(n!==w.n){n=w.n;m=.4+r()*.4;d=.35+r()*.6;if(r()<.35*b)m=Math.max(.3,w.b-.03-r()*.16);}if(w.pt>d&&o.s<m)q.a=true;return q;};}
    return{DEF,PAR,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.rev?o.rev+(o.rev===1?' reventado':' reventados'):'No reventó ninguno')};
  })();

  /* ===== 24. Carnaval ===== */
  S.carnaval=(()=>{
    const DEF={T:42,speed:1,agua:1},PAR=[['T','Duración',20,80,2,' s'],['speed','Velocidad al correr',.6,1.6,.05],['agua','Velocidad del globazo',.6,1.6,.05]],R={v:4.8,X:7,Z0:-3.6,Z1:4,dv:0},TI=[{x:-5.6,z:.2},{x:5.6,z:.2}],MURO=[{x:-2.4,z:.4,hx:.95,hz:.4},{x:2.4,z:.4,hx:.95,hz:.4}];
    function make(seed,P,n){return{P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,r:gente(n,i=>{const a=i/n*6.283+.4;return{x:Math.cos(a)*4.2,z:Math.sin(a)*2.8,fx:-Math.cos(a),fz:-Math.sin(a),g:3,cd:0,moj:0,ti:0,car:0};})};}
    const libre=o=>{for(const m of MURO){const dx=o.x-m.x,dz=o.z-m.z,px=m.hx+.42-Math.abs(dx),pz=m.hz+.42-Math.abs(dz);if(px>0&&pz>0){if(px<pz)o.x+=Math.sign(dx||1)*px;else o.z+=Math.sign(dz||1)*pz;}}};
    function aim(w,o){let b=null,bd=99;for(const p of pr(w)){if(p===o||p.stun)continue;const x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||1,c=(x*o.fx+z*o.fz)/l;if(c>.78&&l-c*3<bd){bd=l-c*3;b=p;}}if(!b)return[o.fx,o.fz];const l0=Math.hypot(b.x-o.x,b.z-o.z)/(13*w.P.agua),x=b.x+b.vx*l0*.8-o.x,z=b.z+b.vz*l0*.8-o.z,l=Math.hypot(x,z)||1;return[x/l,z/l];}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;corre(w,pr(w),ins,dt,{...R,v:R.v*w.P.speed});for(const o of pr(w)){libre(o);const q=ins[o.id]||NIL;o.cd=Math.max(0,o.cd-dt);
        if(q.aP&&!o.stun&&!o.cd){if(o.g>0){const[a,b]=aim(w,o);o.g--;o.cd=.35;o.ti++;o.fx=a;o.fz=b;w.o.push({id:w.nid++,i:o.id,x:o.x+a*.55,z:o.z+b*.55,vx:a*13*w.P.agua,vz:b*13*w.P.agua,t:0});w.fx.push({k:'lanza',i:o.id});}else w.fx.push({k:'wrong',i:o.id});}
        if(o.g<3&&TI.some(t=>Math.hypot(t.x-o.x,t.z-o.z)<1.25)){o.car+=dt;if(o.car>.32){o.car=0;o.g++;w.fx.push({k:'llena',i:o.id});}}else o.car=0;}
      for(const e of w.o){e.t+=dt;e.x+=e.vx*dt;e.z+=e.vz*dt;if(e.t>.85||MURO.some(m=>Math.abs(e.x-m.x)<m.hx&&Math.abs(e.z-m.z)<m.hz)){e.ya=1;w.fx.push({k:'splash',x:e.x,z:e.z});continue;}for(const o of pr(w))if(o.id!==e.i&&o.stun<=.15&&Math.hypot(o.x-e.x,o.z-e.z)<.62){e.ya=1;o.stun=.6;o.moj++;o.vx=e.vx*.35;o.vz=e.vz*.35;o.score=Math.max(0,o.score-3);const a=w.r[e.i];a.score+=10;w.fx.push({k:'moja',i:o.id,j:e.i,x:o.x,z:o.z});break;}}
      w.o=w.o.filter(e=>!e.ya);if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let re=0,tx=0,tz=0,th=0,la=1;return w=>{const o=w.r[i];q.aP=false;q.x=q.y=0;if(o.stun)return q;if(!o.g||o.car&&o.g<3){const t=TI[o.x<0?0:1];va(q,o,t.x+(o.x<0?.7:-.7),t.z+.6);return q;}let p=null,bd=99;for(const e of pr(w))if(e!==o){const d=Math.hypot(e.x-o.x,e.z-o.z)+(e.stun?3:0);if(d<bd){bd=d;p=e;}}
        if(w.time>re){re=w.time+.5+r()*.8;la=r()<.5?-1:1;tx=(r()*2-1)*5;tz=(r()*2-1)*3;}if(p){const x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||1;if(l>4)va(q,o,p.x,Math.abs(p.x-o.x)>2.4?.4+(o.z>.4?1.8:-1.8):p.z);else if(w.time>th&&!p.stun){q.x=x/l;q.y=-z/l;}else{q.x=(x/l*.45-z/l*la*.8);q.y=-(z/l*.45+x/l*la*.8);}if(w.time>th&&l<5.5&&(x*o.fx+z*o.fz)/l>.72){th=w.time+2.4+r()*(3.4-1.4*b);q.aP=true;}}return q;};}
    return{DEF,PAR,R,TI,MURO,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>'Te mojaron '+o.moj+(o.moj===1?' vez':' veces'))};
  })();
  S.NUEVOS=['pista','parapente','pesca','ritmo','pasaje','lluvia','pedidos','preguntas','penales','impostor','gigante','luz','globo','carnaval'];
})();
if(typeof module!=='undefined')module.exports=Sims;
