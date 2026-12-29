/* QUINTA TANDA: box y la pared. Mismo contrato que sims.js. */
(()=>{
  const S=Sims,{clamp,lerp,rng,NIL,pr}=S,{gente,va,puesto,ruido,mk,PTS}=S.util,alive=w=>w.r.filter(o=>!o.out);
  const baraja=(L,r)=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};

  /* ===== 35. Box: siempre uno contra uno. Con más gente, torneo. Toque = golpe, mantener = gancho, B = guardia, B y un lado = esquivar =====
     Las peleas de una ronda van a la vez, cada una en su mundo: solo te tocas con tu rival (ob). Los que miran tiran tomates */
  S.box=(()=>{
    const DEF={T:40,dano:1,vector:1},PAR=[['T','Segundos por pelea',20,90,5,' s'],['dano','Fuerza de los golpes',.5,2,.1],['vector','Vector mete mano',0,1,1,'']];
    const R={v:3.6,X:3.6,al:1.35,ac:11,carga:.42,cd:.3,cuenta:6,toques:9,kd:3,entra:2.6,fin:2.6,tom:3.5};
    const vivos=w=>pr(w).filter(o=>!o.el);
    function ronda(w){const V=baraja(vivos(w),w.rng).sort((a,b)=>b.bye-a.bye);w.ro++;w.fi=V.length<3?1:0;w.lim=w.fi?R.kd:R.kd-1;w.tp=w.fi?w.P.T:w.P.T*.6;w.ph='entra';w.pt=0;w.pe=[];w.to=[];for(const o of pr(w)){o.en=0;o.ob=-1;o.vx=o.vz=0;o.cu=0;o.stun=0;o.ca=-1;o.b=0;}
      while(V.length>1){const a=V.shift(),b=V.shift();w.pe.push({a:a.id,b:b.id,g:-1,no:0,gx:0,gz:0,gy:-1,ng:7+w.rng()*7});[[a,b,1],[b,a,-1]].forEach(([o,p,k])=>{o.en=1;o.ob=p.id;o.hp=100;o.gu=1;o.kd=0;o.gig=0;o.com=0;o.cd=o.es=o.dcd=o.inv=0;o.ult=-1;o.dp=0;o.x=0;o.z=k*1.7;o.fx=0;o.fz=-k;});}
      if(V.length)V[0].bye++;w.fx.push({k:'ronda'});}
    const total=n=>n<3?1:n<5?2:3;
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],ro:0,ph:'entra',pt:0,pe:[],to:[],r:gente(n,()=>({hp:100,gu:1,b:0,tb:0,ca:-1,cd:0,man:0,com:0,tc:-9,kd:0,cu:0,tq:0,gig:0,ult:-1,sac:0,dio:0,dp:0,inv:0,es:0,ob:-1,en:0,el:0,bye:0}))};w.nr=total(pr(w).length);ronda(w);w.fx=[];return w;}
    const pelea=(w,o)=>w.pe.findIndex(p=>p.a===o.id||p.b===o.id);
    /* la pelea que mira quien no pelea: la primera que siga */
    const mirada=w=>{const k=w.pe.findIndex(p=>p.g<0);return k<0?0:k;};
    function acaba(w,p,g,de){if(p.g>=0)return;const G=w.r[g],L=w.r[p.a===g?p.b:p.a];p.g=g;p.no=de;L.el=w.ro;G.sac++;w.fx.push({k:'gana',i:g,j:L.id,x:L.x,z:L.z,de});}
    function pega(w,o,p,f,k){const gan=f===1,gi=gan&&o.gig>0,al=gi?2.5:gan?1.65:R.al;o.cd=gan?.62:R.cd;o.man=1-o.man;w.fx.push({k:gan?'gancho':'jab',i:o.id,g:gi?1:0});if(gi)o.gig=0;let dio=0;
      o.vx+=o.fx*(gan?4.2:1.9);o.vz+=o.fz*(gan?4.2:1.9);
      const x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||.01;if(!p.cu&&!p.inv&&l<al&&(x*o.fx+z*o.fz)/l>.45){const ux=x/l,uz=z/l,X=(o.x+p.x)/2,Z=(o.z+p.z)/2;
        if(p.es>0){o.cd=Math.max(o.cd,.75);p.cd=0;w.fx.push({k:'esquiva',i:p.id,j:o.id,x:p.x,z:p.z});}
        /* guardia: levantarla justo antes del golpe lo devuelve; el gancho la gasta */
        else if(p.b&&!gi){if(w.time-p.tb<.2){o.stun=.85;o.ca=-1;o.vx=-ux*4;o.vz=-uz*4;w.fx.push({k:'devuelve',i:p.id,j:o.id,x:X,z:Z});}else{p.gu-=gan?.7:.17;p.vx+=ux*(gan?4:1.6);p.vz+=uz*(gan?4:1.6);if(p.gu<=0){p.gu=0;p.b=0;p.stun=1.05;w.fx.push({k:'rompe',i:p.id,j:o.id,x:p.x,z:p.z});}else w.fx.push({k:'tapa',i:p.id,j:o.id,x:X,z:Z});}}
        else{dio=1;const com=gan?0:(o.com>=2?1:0),d=(gi?40:gan?19:com?11:6)*w.P.dano*(w.pt>w.tp-10?1.4:1)*(w.fi?1:1.3),e=gi?11:gan?7.5:com?4.6:1.8;p.hp-=d;p.ult=o.id;o.dio+=d;o.dp+=d;p.ca=-1;p.vx=ux*e;p.vz=uz*e;p.stun=Math.max(p.stun,gi?.8:gan?.5:com?.4:.17);w.fx.push({k:'da',i:p.id,j:o.id,x:p.x,z:p.z,f:gi?3:gan?2:com?1.4:.7});
          if(p.hp<=0){p.hp=0;p.kd++;p.stun=0;p.b=0;p.cu=R.cuenta;p.tq=0;w.fx.push({k:'lona',i:p.id,j:o.id,x:p.x,z:p.z});if(p.kd>=w.lim)acaba(w,k,o.id,1);}}}
      if(!gan){o.com=dio&&w.time-o.tc<.75?o.com+1:dio?1:0;if(o.com>2)o.com=0;if(dio)o.tc=w.time;}}
    const falta=o=>R.toques+(o.kd-1)*5;
    function mueve(w,o,p,q,dt,k){const on=w.ph==='pelea'&&k.g<0;o.cd=Math.max(0,o.cd-dt);o.stun=Math.max(0,o.stun-dt);o.inv=Math.max(0,o.inv-dt);o.es=Math.max(0,o.es-dt);o.dcd=Math.max(0,o.dcd-dt);
      if(o.cu>0){o.vx*=Math.exp(-5*dt);o.vz*=Math.exp(-5*dt);if(k.g<0){const a=Math.floor(o.cu);o.cu-=dt;if(q.aP){o.tq++;w.fx.push({k:'toque',i:o.id});}if(Math.floor(o.cu)<a&&o.cu>0)w.fx.push({k:'cuenta',i:o.id,n:R.cuenta-a});if(o.tq>=falta(o)){o.cu=0;o.hp=o.kd>1?40:60;o.gu=1;o.inv=1.1;w.fx.push({k:'para',i:o.id,x:o.x,z:o.z});}else if(o.cu<=0){o.cu=.01;acaba(w,k,p.id,1);}}}
      else{const li=on&&!o.stun,X=p.x-o.x,Z=p.z-o.z,m=Math.hypot(X,Z)||.01;if(!o.stun){const t=Math.min(1,dt*(o.ca>=0||o.cd?7:12)),nx=lerp(o.fx,X/m,t),nz=lerp(o.fz,Z/m,t),n=Math.hypot(nx,nz);if(n>.05){o.fx=nx/n;o.fz=nz/n;}}
        /* la dirección va según hacia dónde miras: arriba acerca, a los lados rodea */
        const ix=q.x,iy=q.y;let x=o.fx*iy-o.fz*ix,z=o.fz*iy+o.fx*ix,l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
        if(q.bP&&li&&!o.dcd&&Math.abs(ix)>.5){const s=Math.sign(ix);o.es=.32;o.sd=s;o.dcd=.7;o.ca=-1;o.vx=-o.fz*s*6.5;o.vz=o.fx*s*6.5;w.fx.push({k:'finta',i:o.id});}
        const b=li&&!o.es&&q.b&&o.gu>.08&&o.ca<0&&o.cd<.2?1:0;if(b&&!o.b)o.tb=w.time;o.b=b;o.gu=clamp(o.gu+(b?-.1:.3)*dt,0,1);
        if(li&&!b){if(q.aP&&o.ca<0&&!o.cd)o.ca=0;if(o.ca>=0){if(q.a&&o.ca<1.6)o.ca+=dt;else{const f=o.ca>=R.carga?1:0;o.ca=-1;pega(w,o,p,f,k);}}}else o.ca=-1;
        const v=R.v*(b?.42:o.ca>R.carga*.5?.55:1),kk=Math.min(1,dt*(o.es?2:o.stun?3.2:o.cd>.25?5:R.ac));o.vx+=((li?x*v:0)-o.vx)*kk;o.vz+=((li?z*v:0)-o.vz)*kk;}
      o.x+=o.vx*dt;o.z+=o.vz*dt;for(const[c,vc]of[['x','vx'],['z','vz']])if(Math.abs(o[c])>R.X){const s=Math.sign(o[c]);o[c]=s*R.X;if(o[vc]*s>4)w.fx.push({k:'cuerda',i:o.id,x:o.x,z:o.z});o[vc]*=-.85;}}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;
      for(const k of w.pe){const a=w.r[k.a],b=w.r[k.b];mueve(w,a,b,ins[a.id]||NIL,dt,k);mueve(w,b,a,ins[b.id]||NIL,dt,k);
        if(!a.cu&&!b.cu){let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l<.95){x/=l;z/=l;const m=(.95-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;}}
        if(w.ph!=='pelea'||k.g>=0)continue;
        /* Vector tira un guante gigante al ring */
        if(w.P.vector&&k.gy<0&&w.pt>k.ng&&w.pt<w.tp-6){k.gx=(w.rng()*2-1)*2.4;k.gz=(w.rng()*2-1)*2.4;k.gy=6;w.fx.push({k:'guante',i:a.id,j:b.id});}
        if(k.gy>=0){k.gy=Math.max(0,k.gy-6*dt);if(k.gy<.6)for(const o of[a,b])if(!o.cu&&k.gy>=0&&Math.hypot(o.x-k.gx,o.z-k.gz)<.85){o.gig=1;k.gy=-1;k.ng=w.pt+13;w.fx.push({k:'agarra',i:o.id,j:o.ob});}}
        if(w.pt>w.tp&&!a.cu&&!b.cu||w.pt>w.tp+9){const va=-a.kd*1e3+a.hp+a.dp*.01-(a.cu?500:0),vb=-b.kd*1e3+b.hp+b.dp*.01-(b.cu?500:0);acaba(w,k,va>=vb?a.id:b.id,0);}}
      /* la tribuna: tomates */
      for(const o of pr(w))if(!o.en||o.el){const q=ins[o.id]||NIL;if(o.en)continue;o.cd=Math.max(0,o.cd-dt);const k=w.pe[mirada(w)];if(q.aP&&!o.cd&&w.ph==='pelea'&&k&&k.g<0){o.cd=R.tom;const p=q.x<-.3?k.a:q.x>.3?k.b:w.rng()<.5?k.a:k.b;w.to.push({i:o.id,p,t:0});w.fx.push({k:'tomate',i:o.id});}}
      for(const t of w.to){t.t+=dt;if(t.t>.7){t.fin=1;const p=w.r[t.p];if(!p.cu&&!p.es&&!p.b&&p.en&&!p.inv){p.stun=Math.max(p.stun,.32);p.ca=-1;p.hp=Math.max(1,p.hp-2);w.fx.push({k:'plaf',i:t.p,j:t.i,x:p.x,z:p.z});}else w.fx.push({k:'plaf',j:t.i,x:p.x+.4,z:p.z});}}w.to=w.to.filter(t=>!t.fin);
      if(w.ph==='entra'){if(w.pt>R.entra){w.ph='pelea';w.pt=0;w.fx.push({k:'pelea'});}}
      else if(w.ph==='pelea'){if(w.pe.every(p=>p.g>=0)){w.ph='fin';w.pt=0;}}
      else if(w.pt>R.fin){if(vivos(w).length<2||w.ro>5)w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let re=0,car=0,gd=0,lado=1,tk=0,sig=0,ret=0,tm=0;return w=>{const o=w.r[i],T=w.time;q.x=q.y=0;q.aP=q.b=q.bP=false;
        if(!o.en){q.a=false;if(T>tm&&w.ph==='pelea'){if(tm)q.aP=true;q.x=r()<.5?-1:1;tm=T+5+r()*9;}return q;}
        if(w.ph!=='pelea'){q.a=false;car=0;return q;}
        if(o.cu>0){q.a=false;if(T>tk){tk=T+.3-.12*b+r()*.14;q.aP=true;}return q;}
        if(T>re){re=T+.6+r()*1.3;lado=r()<.5?-1:1;}
        const p=w.r[o.ob],k=w.pe[pelea(w,o)],X=p.x-o.x,Z=p.z-o.z,d=Math.hypot(X,Z)||.01,ve=(x,z,m=1)=>{const a=x-o.x,c=z-o.z,l=Math.max(.3,Math.hypot(a,c));q.y=(a*o.fx+c*o.fz)/l*m;q.x=(-a*o.fz+c*o.fx)/l*m;};
        if(p.cu){q.a=false;car=0;q.y=d<2.4?-.7:0;return q;}
        if(k.gy>=0&&k.gy<3&&r()<.97){q.a=false;car=0;ve(k.gx,k.gz);return q;}
        if(car){q.a=T<car;q.y=d>1.2?.7:0;if(!q.a)car=0;return q;}q.a=false;
        const am=(p.ca>.12||p.cd>.5&&r()<.2)&&d<2.3;if(gd<T&&am&&!o.dcd&&r()<.02+.06*b){q.x=r()<.5?-1:1;q.bP=true;return q;}if(gd<T&&d<1.8&&o.gu>.4&&r()<(am?.05+.1*b:.008))gd=T+.3+r()*.5;if(T<gd){q.b=true;q.x=lado*.3;return q;}
        if(T<ret){q.y=-1;q.x=lado*.4;return q;}
        q.y=d>1.3?1:.2;q.x=lado*(d>1.6?.35:.6);
        if(!o.cd&&!o.stun&&T>sig&&d<1.9){if((o.gig||p.b||p.stun>.35)&&r()<.5||r()<.12){car=T+R.carga+.05+r()*.15;q.a=true;q.aP=true;sig=car+.4;}else if(d<1.4){q.a=true;q.aP=true;car=T+.03;sig=T+.26+r()*(.6-.3*b);if(r()<.22)ret=T+.35+r()*.4;}}
        return q;};}
    return{DEF,PAR,R,pelea,mirada,falta,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>(o.el||99)*1e4+o.dio,o=>!o.el?'Campeón del ring'+(o.sac>1?', ganó '+o.sac+' peleas':''):(o.el===w.nr?'Perdió la final':'Cayó en la ronda '+o.el)+(o.sac?', ganó '+o.sac:''))};
  })();

  /* ===== 36. La pared: un dúo pinta, el otro malogra. Un minuto ===== */
  S.pared=(()=>{
    const DEF={T:60,meta:85,vector:1},PAR=[['T','Tiempo para pintar',30,90,5,' s'],['meta','Pared que hay que pintar',60,100,5,'%'],['vector','Vector mete mano',0,1,1,'']];
    const C=16,F=6,R={W:12.8,H:4.2,ZP:-3.1,v:4.6,X:7,Z0:-3.1,Z1:3.6,al:.62,tanque:26,bar:3,des:28,dv:9.5,BA:[{x:-3.2,z:2.7},{x:3.2,z:2.7}],LO:[{x:-6.4,z:1},{x:6.4,z:1}]};
    const cx=c=>(c+.5)*R.W/C-R.W/2,cy=f=>(f+.5)*R.H/F+.35;
    const pct=w=>{let n=0;for(const c of w.m)if(c==='1')n++;return n/w.m.length*100;};
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],m:'0'.repeat(C*F),pc:0,b:[],v:null,nv:17,gana:-1,r:gente(n,()=>({e:0,ry:.2,pi:0,ta:R.tanque,ba:R.bar,cd:0,ap:0,pin:0,des:0,car:0}))};
      const L=baraja(pr(w).map(o=>o.id),w.rng),m=L.length,np=m<4?1:2;L.forEach((id,k)=>{const o=w.r[id];o.e=k<np?0:m%2&&k===m-1?2:1;});let a=0,b=0;for(const o of pr(w)){if(o.e===0){o.x=-1.6+3.2*a++;o.z=-1.6;}else{o.x=o.e===2?0:-3+6*b++;o.z=1.4;}o.fz=-1;}w.np=np;w.ns=m-np;return w;}
    /* cuánto hay que pintar según cuántos malogran */
    const META={2:52,3:38,4:93,5:77},meta=w=>clamp((META[w.np+w.ns]||80)+w.P.meta-85,30,100);
    const pone=(w,c,f,k)=>{const i=f*C+c;if(c<0||f<0||c>=C||f>=F||w.m[i]===k)return false;w.m=w.m.slice(0,i)+k+w.m.slice(i+1);return true;};
    function mancha(w,x,y,r,k,o){let n=0;for(let f=0;f<F;f++)for(let c=0;c<C;c++)if(Math.hypot(cx(c)-x,cy(f)-y)<r&&w.m[f*C+c]!==k){if(k!=='1'&&w.m[f*C+c]==='1')n++;pone(w,c,f,k);}return n;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const L=pr(w);
      for(const o of L){const q=ins[o.id]||NIL;let x=q.x,z=-q.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}o.stun=Math.max(0,o.stun-dt);o.dcd=Math.max(0,o.dcd-dt);o.dash=Math.max(0,o.dash-dt);o.cd=Math.max(0,o.cd-dt);o.ap=Math.max(0,o.ap-dt);
        const en=o.e===0&&o.z<R.ZP+.75;o.pi=en&&q.a&&!o.stun&&!o.dash&&o.ta>0?1:0;
        if(l>.25&&!o.stun&&!o.dash&&!o.pi){const m=Math.hypot(x,z);o.fx=x/m;o.fz=z/m;}if(o.pi){o.fx=0;o.fz=-1;}
        if(q.bP&&!o.dcd&&!o.stun){o.dash=.18;o.dcd=1.15;o.vx=o.fx*R.dv;o.vz=o.fz*R.dv;w.fx.push({k:'dash',i:o.id});}
        if(o.stun){const k=Math.exp(-4*dt);o.vx*=k;o.vz*=k;}else if(!o.dash){const v=o.pi?3.5:R.v,k=Math.min(1,dt*12);o.vx+=(x*v-o.vx)*k;o.vz+=((o.pi?0:z*v)-o.vz)*k;}
        o.x=clamp(o.x+o.vx*dt,-R.X,R.X);o.z=clamp(o.z+o.vz*dt,R.Z0,R.Z1);
        if(o.e===0){/* rodillo: con la acción apretada, arriba y abajo mueven el palo */
          if(o.pi){o.ry=clamp(o.ry+q.y*dt*1.15,0,1);const y=lerp(cy(0),cy(F-1),o.ry);for(let f=0;f<F;f++)for(let c=0;c<C;c++)if(o.ta>0&&w.m[f*C+c]!=='1'&&Math.hypot(cx(c)-o.x,(cy(f)-y)*1.15)<R.al){const su=w.m[f*C+c]!=='0';pone(w,c,f,'1');o.pin++;o.ta=Math.max(0,o.ta-(su?1.6:1));o.score+=1;w.fx.push({k:'pinta',i:o.id,x:cx(c),y:cy(f)});if(!o.ta)w.fx.push({k:'seco',i:o.id});}}
          o.car=0;for(const b of R.BA)if(Math.hypot(o.x-b.x,o.z-b.z)<1.1&&o.ta<R.tanque){o.car=1;const a=o.ta;o.ta=Math.min(R.tanque,o.ta+dt*52);if(o.ta===R.tanque&&a<R.tanque)w.fx.push({k:'llena',i:o.id});}}
        else{o.car=0;for(const b of R.LO)if(Math.hypot(o.x-b.x,o.z-b.z)<1.2&&o.ba<R.bar){o.car+=1;o.ba=Math.min(R.bar,o.ba+dt*3.4);if(o.ba===R.bar)w.fx.push({k:'llena',i:o.id});}
          if(q.aP&&!o.stun){if(o.ba>=1&&!o.cd){o.ba-=1;o.cd=.5;/* apunta al costado con la dirección; siempre va a la pared */w.b.push({i:o.id,x:o.x,y:1.3,z:o.z-.4,vx:x*4,tx:0,t:0,vy:3.6+w.rng()*1.6});w.fx.push({k:'lanza',i:o.id});}else if(o.ba<1)w.fx.push({k:'wrong',i:o.id});}}}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>=.86)continue;x/=l;z/=l;const m=(.86-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;
        for(const[p,q,s]of[[a,b,1],[b,a,-1]])if(p.dash&&(p.vx*x+p.vz*z)*s>2){const pi=q.pi;q.vx=x*s*8;q.vz=z*s*8+(q.z<-2?2.5:0);q.stun=Math.max(q.stun,.75);q.pi=0;p.dash=0;p.vx*=.2;p.vz*=.2;if(p.e&&q.e===0){p.des++;p.score+=pi?3:2;/* el empujón embarra lo que estaba pintando */if(pi)mancha(w,q.x,lerp(cy(0),cy(F-1),q.ry),1,'2');}w.fx.push({k:'empuja',i:q.id,j:p.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2});}}
      for(const b of w.b){b.t+=dt;b.x+=b.vx*dt;b.vy-=5.2*dt;b.y+=b.vy*dt;b.z-=8.2*dt;const o=w.r[b.i];for(const p of L)if(!b.fin&&p.id!==b.i&&p.e===0&&Math.hypot(p.x-b.x,p.z-b.z)<.55&&b.y<2.1){b.fin=1;p.stun=Math.max(p.stun,.8);o.des++;o.score+=2;w.fx.push({k:'embarra',i:p.id,j:b.i,x:b.x,y:b.y,z:b.z});}
        if(!b.fin&&b.z<R.ZP-.7){b.fin=1;const y=clamp(b.y,.5,R.H+.2),n=Math.abs(b.x)<R.W/2+.4?mancha(w,b.x,y,1.02,'2'):0;if(n){o.des++;o.score+=n;}w.fx.push({k:'plaf',i:b.i,x:b.x,y,n});}}
      w.b=w.b.filter(b=>!b.fin&&b.t<3);
      /* Vector pasa la mano por la pared. Un empujón lo bota */
      if(w.P.vector&&!w.v&&w.time>w.nv&&w.time<w.P.T-7){const d=w.rng()<.5?1:-1;w.v={x:-d*7.4,d,f:1+Math.floor(w.rng()*3),h:0,z:-2.6};w.fx.push({k:'vector'});}
      const v=w.v;if(v){if(v.h){v.h+=dt;v.x+=v.d*-1*7*dt;v.z+=4*dt;if(v.h>1.2){w.v=null;w.nv=w.time+17;}}else{v.x+=v.d*2.5*dt;const c=Math.floor((v.x+R.W/2)/R.W*C);for(let f=v.f;f<v.f+2;f++)if(c>=0&&c<C&&w.m[f*C+c]==='1'){pone(w,c,f,'3');w.fx.push({k:'mano',x:cx(c),y:cy(f)});}for(const o of L)if(o.dash&&Math.hypot(o.x-v.x,o.z-v.z)<1.15){v.h=.01;o.score+=o.e===0?6:1;w.fx.push({k:'bota',i:o.id,x:v.x,z:v.z});break;}if(Math.abs(v.x)>7.6&&v.x*v.d>0){w.v=null;w.nv=w.time+15;}}}
      w.pc=pct(w);if(w.gana<0){if(w.pc>=meta(w)){w.gana=0;w.tg=w.time;w.fx.push({k:'fin',e:0});}else if(w.time>=w.P.T){w.gana=1;w.tg=w.time;w.fx.push({k:'fin',e:1});}}else if(w.time-w.tg>1.6)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let ob=null,re=0,fl=0,t=-1,ap=0,pa=0;return w=>{const o=w.r[i],T=w.time;q.x=q.y=0;q.a=q.aP=q.bP=false;if(w.gana>=0)return q;
        if(o.e===0){if(o.ta<=0||(fl&&o.ta<R.tanque)){fl=1;let B=R.BA[0];for(const c of R.BA)if(Math.hypot(c.x-o.x,c.z-o.z)<Math.hypot(B.x-o.x,B.z-o.z))B=c;va(q,o,B.x,B.z,3);if(o.ta>=R.tanque-.5)fl=0;return q;}fl=0;
          if(w.v&&!w.v.h&&Math.abs(w.v.x-o.x)<2.4&&!o.dcd&&r()<.03+.05*b){va(q,o,w.v.x,w.v.z,4);if(Math.hypot(w.v.x-o.x,w.v.z-o.z)<1.8)q.bP=true;return q;}
          if(T<pa){return q;}
          if(!ob||w.m[ob[1]*C+ob[0]]==='1'||T>re){re=T+1.6+r();let bd=1e9;ob=null;const y0=lerp(0,F-1,o.ry),co=pr(w).find(p=>p.e===0&&p!==o);for(let f=0;f<F;f++)for(let c=0;c<C;c++)if(w.m[f*C+c]!=='1'){const d=Math.abs(cx(c)-o.x)*1.1+Math.abs(f-y0)*.75+(co&&Math.sign(cx(c)-(co.x+o.x)/2)===Math.sign(co.x-o.x)?2.5:0)+r()*1.2;if(d<bd){bd=d;ob=[c,f];}}if(r()<.2*(1-b))pa=T+.35;}
          if(!ob)return q;const x=cx(ob[0]);if(o.z>R.ZP+.6){va(q,o,x,R.ZP,3);return q;}q.a=true;const dy=ob[1]/(F-1)-o.ry;q.x=clamp((x-o.x)*3,-1,1);q.y=clamp(dy*7,-1,1);return q;}
        /* los que malogran: barro, empujón y a recargar */
        if(o.ba<1||fl&&o.ba<R.bar){fl=1;const B=R.LO[o.x<0?0:1];va(q,o,B.x,B.z,3);if(o.ba>=R.bar-.1)fl=0;return q;}fl=0;
        if(T>re){re=T+1.1+r()*1.6;const G=pr(w).filter(p=>p.e===0);t=r()<.45?G[Math.floor(r()*G.length)].id:-1;let B=null,bd=-1;for(let k=0;k<10;k++){const c=Math.floor(r()*C),f=1+Math.floor(r()*4);let n=0;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++)if(w.m[(f+e)*C+c+a]==='1')n++;if(n>bd){bd=n;B=c;}}ob=[cx(B),bd];}
        if(t>=0){const p=w.r[t],d=va(q,o,p.x,p.z+.1,3);if(d<1.7&&!o.dcd&&r()<.05+.09*b)q.bP=true;return q;}
        const d=va(q,o,ob?ob[0]:0,-.2,2);if(d<.8&&ob&&ob[1]>1&&!o.cd&&T>ap){ap=T+.55+r()*(1.1-.6*b);q.x*=.2;q.aP=true;re=Math.min(re,T+.3);}return q;};}
    /* gana el dúo; el que sobra ayuda a Vector y gana con R.des desastres */
    const llave=(w,o)=>o.e===2?(o.des>=R.des?3e4:1.5e4)+o.score:((w.gana===0)===(o.e===0)?2e4:0)+o.score;
    return{DEF,PAR,R,C,F,cx,cy,meta,DT:1/60,make,step,bot,rank:w=>{const L=puesto(w,o=>llave(w,o),o=>o.e===0?'Pintó '+o.pin+(o.pin===1?' pedazo':' pedazos'):o.e===2?'Ayudante de Vector: '+o.des+' desastres':'Hizo '+o.des+(o.des===1?' desastre':' desastres'));/* el dúo cobra lo mismo */const g=L.filter(e=>w.r[e.i].e!==2&&((w.gana===0)===(w.r[e.i].e===0))),m=g.length?Math.max(...g.map(e=>e.score)):0;for(const e of g)e.score=m;return L;}};
  })();

  S.NUEVOS5=['box','pared'];
})();
