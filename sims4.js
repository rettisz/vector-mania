/* QUINTA TANDA: box y la pared. Mismo contrato que sims.js. */
(()=>{
  const S=Sims,{clamp,lerp,rng,NIL,pr}=S,{gente,va,puesto,ruido,mk,PTS}=S.util,alive=w=>w.r.filter(o=>!o.out);
  const baraja=(L,r)=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};

  /* ===== 35. Box: siempre uno contra uno. Con más gente, torneo. Tres botones: mover, golpe, cubrirse.
     El único truco: cubrirse cuando el guante del otro brilla lo deja mareado, y a un mareado se le pega fuerte.
     Las direcciones son las de la pantalla (cámara fija de costado): x a la derecha, z hacia la cámara.
     Las peleas de una ronda van a la vez, cada una en su mundo: solo te tocas con tu rival (ob). Los que miran tiran tomates */
  S.box=(()=>{
    const DEF={T:40,dano:1,vector:1},PAR=[['T','Segundos por pelea',20,90,5,' s'],['dano','Fuerza de los golpes',.5,2,.1],['vector','Vector mete mano',0,1,1,'']];
    /* pre: lo que tarda en salir el golpe (el guante brilla). justo: cuánto antes hay que cubrirse. otra: descanso para que repetir el botón no sirva */
    const R={v:3,X:2.8,Z:1.1,al:1.55,pre:.32,cd:.22,justo:.34,otra:.45,mar:1.35,cuenta:7,toques:9,kd:3,entra:2.6,fin:2.6,tom:3.5};
    const vivos=w=>pr(w).filter(o=>!o.el);
    function ronda(w){const V=baraja(vivos(w),w.rng).sort((a,b)=>b.bye-a.bye);w.ro++;w.fi=V.length<3?1:0;w.lim=w.fi?R.kd:R.kd-1;w.tp=w.fi?w.P.T:w.P.T*.6;w.ph='entra';w.pt=0;w.pe=[];w.to=[];for(const o of pr(w)){o.en=0;o.ob=-1;o.vx=o.vz=0;o.cu=0;o.stun=o.mar=0;o.ca=-1;o.b=0;}
      while(V.length>1){const a=V.shift(),b=V.shift();w.pe.push({a:a.id,b:b.id,g:-1,no:0,gx:0,gz:0,gy:-1,ng:8+w.rng()*5});[[a,b,-1],[b,a,1]].forEach(([o,p,k])=>{o.en=1;o.ob=p.id;o.la=k;o.hp=100;o.gu=1;o.kd=0;o.gig=0;o.cd=o.inv=o.bu=0;o.sb=9;o.tb=-9;o.ult=-1;o.dp=0;o.x=k*1.7;o.z=0;o.fx=-k;o.fz=0;});}
      if(V.length)V[0].bye++;w.fx.push({k:'ronda'});}
    const total=n=>n<3?1:n<5?2:3;
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],ro:0,ph:'entra',pt:0,pe:[],to:[],r:gente(n,()=>({hp:100,gu:1,b:0,tb:-9,sb:9,ca:-1,cd:0,bu:0,man:0,mar:0,kd:0,cu:0,tq:0,gig:0,ult:-1,sac:0,dio:0,dp:0,inv:0,la:-1,ob:-1,en:0,el:0,bye:0}))};w.nr=total(pr(w).length);ronda(w);w.fx=[];return w;}
    const pelea=(w,o)=>w.pe.findIndex(p=>p.a===o.id||p.b===o.id);
    /* la pelea que mira quien no pelea: la primera que siga */
    const mirada=w=>{const k=w.pe.findIndex(p=>p.g<0);return k<0?0:k;};
    function acaba(w,p,g,de){if(p.g>=0)return;const G=w.r[g],L=w.r[p.a===g?p.b:p.a];p.g=g;p.no=de;L.el=w.ro;G.sac++;w.fx.push({k:'gana',i:g,j:L.id,x:L.x,z:L.z,de});}
    const marea=o=>{o.stun=o.mar=R.mar;o.ca=-1;o.b=0;o.bu=0;};
    function pega(w,o,p,k){const gi=o.gig>0,al=gi?2.4:p.mar>0?2.3:R.al,x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||.01,fu=p.mar>0||gi;o.cd=R.cd;o.man=1-o.man;o.gig=0;o.vx+=o.fx*(p.mar>0?6.5:2.4);w.fx.push({k:'jab',i:o.id,g:gi?1:0,f:fu?1:0});
      if(p.cu||p.inv||l>al)return;const s=Math.sign(x)||o.fx,X=(o.x+p.x)/2,Z=(o.z+p.z)/2;
      if(p.b&&w.time-p.tb<R.justo){marea(o);o.vx=-s*2.2;p.cd=0;w.fx.push({k:'devuelve',i:p.id,j:o.id,x:X,z:Z});return;}
      if(p.b){p.gu-=gi?1:.2;p.vx+=s*1.8;if(p.gu<=0){p.gu=0;marea(p);w.fx.push({k:'rompe',i:p.id,j:o.id,x:p.x,z:p.z});}else w.fx.push({k:'tapa',i:p.id,j:o.id,x:X,z:Z});return;}
      const d=(gi?38:fu?27:9)*w.P.dano*(w.fi?1:1.25);p.hp-=d;p.ult=o.id;o.dio+=d;o.dp+=d;p.ca=-1;p.mar=0;p.vx=s*(gi?11:fu?8:2.6);p.stun=fu?.5:.2;w.fx.push({k:'da',i:p.id,j:o.id,x:p.x,z:p.z,f:gi?3:fu?2:.8});
      if(p.hp<=0){p.hp=0;p.kd++;p.stun=0;p.b=0;p.cu=R.cuenta;p.tq=0;w.fx.push({k:'lona',i:p.id,j:o.id,x:p.x,z:p.z});if(p.kd>=w.lim)acaba(w,k,o.id,1);}}
    const falta=o=>R.toques+(o.kd-1)*5;
    function mueve(w,o,p,q,dt,k){const on=w.ph==='pelea'&&k.g<0;for(const c of['cd','stun','mar','inv','bu'])o[c]=Math.max(0,o[c]-dt);
      if(o.cu>0){o.vx*=Math.exp(-5*dt);o.vz*=Math.exp(-5*dt);if(k.g<0){const a=Math.ceil(o.cu);o.cu-=dt;if(q.aP){o.tq++;w.fx.push({k:'toque',i:o.id});}if(Math.abs(o.x)>1.5)o.x+=(Math.sign(o.x)*1.5-o.x)*Math.min(1,dt*4);if(Math.ceil(o.cu)<a&&o.cu>0)w.fx.push({k:'cuenta',i:o.id,n:R.cuenta-a+1});if(o.tq>=falta(o)){o.cu=0;o.hp=o.kd>1?45:60;o.gu=1;o.inv=1;w.fx.push({k:'para',i:o.id,x:o.x,z:o.z});}else if(o.cu<=0){o.cu=.01;acaba(w,k,p.id,1);}}}
      else{const cae=p.cu>0||k.g>=0,li=on&&!o.stun&&!cae;o.fx=-o.la;o.fz=0;let x=q.x,z=-q.y*.8;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
        /* el que queda en pie se aparta solo, para que se vea la cuenta */
        if(cae){x=Math.abs(p.x-o.x)<2.1?o.la*.7:0;z=0;}
        const b=li&&q.b&&o.gu>.05&&o.ca<0?1:0;if(b&&!o.b)o.tb=o.sb>R.otra?w.time:-9;o.sb=b?0:o.sb+dt;o.b=b;
        o.gu=clamp(o.gu+(b?-.3:.4)*dt,0,1);if(b&&o.gu<=.05){marea(o);w.fx.push({k:'rompe',i:o.id,j:p.id,x:o.x,z:o.z});}
        if(li&&!o.b){if(q.aP)o.bu=.2;if(o.bu&&o.ca<0&&!o.cd){o.ca=0;o.bu=0;w.fx.push({k:'carga',i:o.id});}if(o.ca>=0){o.ca+=dt;if(o.ca>=R.pre){o.ca=-1;pega(w,o,p,k);}}}else o.ca=-1;
        const v=R.v*(o.b?.4:o.ca>=0?.6:1),kk=Math.min(1,dt*(o.stun?3.2:11)),m=li||cae&&!o.stun;o.vx+=((m?x*v:0)-o.vx)*kk;o.vz+=((m?z*v:0)-o.vz)*kk;}
      o.x+=o.vx*dt;o.z+=o.vz*dt;if(Math.abs(o.z)>R.Z){o.z=Math.sign(o.z)*R.Z;o.vz=0;}if(Math.abs(o.x)>R.X){const s=Math.sign(o.x);o.x=s*R.X;if(o.vx*s>4)w.fx.push({k:'cuerda',i:o.id,x:o.x,z:o.z});o.vx*=-.85;}}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;
      for(const k of w.pe){const a=w.r[k.a],b=w.r[k.b];mueve(w,a,b,ins[a.id]||NIL,dt,k);mueve(w,b,a,ins[b.id]||NIL,dt,k);
        /* nunca se cruzan ni se tapan: a siempre a la izquierda, y de cerca se ponen en la misma línea */
        const l=b.x-a.x;if(l<1.05&&!a.cu&&!b.cu){const m=(1.05-l)/2;a.x-=m;b.x+=m;for(const[o,p]of[[a,b],[b,a]])if(Math.abs(o.x)>R.X){const e=o.x-Math.sign(o.x)*R.X;o.x-=e;p.x-=e;}}
        if(l<2.4){const m=(a.z+b.z)/2,t=Math.min(1,dt*3.5);a.z+=(m-a.z)*t;b.z+=(m-b.z)*t;}
        if(w.ph!=='pelea'||k.g>=0)continue;
        /* Vector tira un guante gigante, siempre del lado del que va perdiendo */
        if(w.P.vector&&k.gy<0&&w.pt>k.ng&&w.pt<w.tp-5&&!a.cu&&!b.cu){const o=(a.hp-a.kd*100)<(b.hp-b.kd*100)?a:b;k.gx=clamp(o.x+o.la*1.1,-2.4,2.4);k.gz=o.z;k.gy=5;w.fx.push({k:'guante',i:a.id,j:b.id});}
        if(k.gy>=0){k.gy=Math.max(0,k.gy-6*dt);if(k.gy<.6)for(const o of[a,b])if(!o.cu&&k.gy>=0&&Math.abs(o.x-k.gx)<.7){o.gig=1;k.gy=-1;k.ng=w.pt+13;w.fx.push({k:'agarra',i:o.id,j:o.ob});}}
        if(w.pt>w.tp&&!a.cu&&!b.cu||w.pt>w.tp+9){const va=-a.kd*1e3+a.hp+a.dp*.01-(a.cu?500:0),vb=-b.kd*1e3+b.hp+b.dp*.01-(b.cu?500:0);acaba(w,k,va>=vb?a.id:b.id,0);}}
      /* la tribuna: tomates */
      for(const o of pr(w))if(!o.en){const q=ins[o.id]||NIL;o.cd=Math.max(0,o.cd-dt);const k=w.pe[mirada(w)];if(q.aP&&!o.cd&&w.ph==='pelea'&&k&&k.g<0){o.cd=R.tom;const p=q.x<-.3?k.a:q.x>.3?k.b:w.rng()<.5?k.a:k.b;w.to.push({i:o.id,p,t:0});w.fx.push({k:'tomate',i:o.id});}}
      for(const t of w.to){t.t+=dt;if(t.t>.7){t.fin=1;const p=w.r[t.p];if(!p.cu&&!p.b&&p.en&&!p.inv){p.stun=Math.max(p.stun,.32);p.ca=-1;p.hp=Math.max(1,p.hp-2);w.fx.push({k:'plaf',i:t.p,j:t.i,x:p.x,z:p.z});}else w.fx.push({k:'plaf',j:t.i,x:p.x+.4,z:p.z});}}w.to=w.to.filter(t=>!t.fin);
      if(w.ph==='entra'){if(w.pt>R.entra){w.ph='pelea';w.pt=0;w.fx.push({k:'pelea'});}}
      else if(w.ph==='pelea'){if(w.pe.every(p=>p.g>=0)){w.ph='fin';w.pt=0;}}
      else if(w.pt>R.fin){if(vivos(w).length<2||w.ro>5)w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let tk=0,sig=0,tm=0,vio=0,cub=0,sue=0,atr=0,pz=0;return w=>{const o=w.r[i],T=w.time;q.x=q.y=0;q.a=q.aP=q.b=q.bP=false;
        if(!o.en){if(T>tm&&w.ph==='pelea'){if(tm)q.aP=true;q.x=r()<.5?-1:1;tm=T+5+r()*9;}return q;}
        if(w.ph!=='pelea')return q;
        if(o.cu>0){if(T>tk){tk=T+.32-.12*b+r()*.14;q.a=q.aP=true;}return q;}
        const p=w.r[o.ob],k=w.pe[pelea(w,o)],d=Math.abs(p.x-o.x),ha=-o.la;if(p.cu||o.stun)return q;
        /* ve venir el guante: a veces reacciona a tiempo, a veces se cubre desde antes */
        if(p.ca>=0&&!vio&&d<1.9){vio=1;if(r()<.12+.3*b){cub=T+.06+r()*.14;sue=cub+.4;}}if(p.ca<0)vio=0;
        if(T>=cub&&T<sue){q.b=true;return q;}
        if(k.gy>=0&&k.gy<3){q.x=Math.sign(k.gx-o.x);return q;}
        if(p.mar>0){if(d>2)q.x=ha;else if(!o.cd&&o.ca<0&&T>sig){q.a=q.aP=true;sig=T+.12;}return q;}
        if(T<atr){q.x=-ha*.8;return q;}
        if(T>pz){pz=T+.8+r()*1.4;q.y=0;}q.x=d>1.35?ha:0;q.y=Math.sin(T*1.7+i)*.25;
        if(d<1.5&&T>sig&&!o.cd&&o.ca<0){q.a=q.aP=true;sig=T+.6+r()*(1.1-.7*b);if(r()<.25)atr=T+.4+r()*.5;else if(r()<.2){cub=T+.45;sue=cub+.3+r()*.7;}}
        return q;};}
    return{DEF,PAR,R,pelea,mirada,falta,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>(o.el||99)*1e4+o.dio,o=>!o.el?'Campeón del ring'+(o.sac>1?', ganó '+o.sac+' peleas':''):(o.el===w.nr?'Perdió la final':'Cayó en la ronda '+o.el)+(o.sac?', ganó '+o.sac:''))};
  })();

  /* ===== 36. La pared: un dúo pinta, el otro malogra. Un minuto =====
     Cada pedazo: 0 ladrillo, 1 pintado, 2 barro (una pasada), 3 mancha de Vector, 4 mancha a medio borrar (falta la segunda pasada) */
  S.pared=(()=>{
    const DEF={T:60,meta:85,vector:1},PAR=[['T','Tiempo para pintar',30,90,5,' s'],['meta','Pared que hay que pintar',60,100,5,'%'],['vector','Vector mete mano',0,1,1,'']];
    const C=16,F=6,R={W:12.8,H:4.2,ZP:-3.1,v:4.6,X:7,Z0:-3.1,Z1:3.6,al:.62,tanque:26,bar:3,des:28,dv:9.5,BA:[{x:-3.2,z:2.7},{x:3.2,z:2.7}],LO:[{x:-6.4,z:1},{x:6.4,z:1}],/* Vector: aviso antes de tirar, cada cuánto vuelve, tamaño de la mancha, espera entre pasadas y final sin manchas */av:1.7,cada:17,rm:.76,pasa:.22,paz:5.2};
    const cx=c=>(c+.5)*R.W/C-R.W/2,cy=f=>(f+.5)*R.H/F+.35;
    const pct=w=>{let n=0;for(const c of w.m)if(c==='1')n++;return n/w.m.length*100;};
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],m:'0'.repeat(C*F),pc:0,b:[],v:null,nv:13,uv:-1,ho:{},zo:[],gana:-1,r:gente(n,()=>({e:0,ry:.2,pi:0,ta:R.tanque,ba:R.bar,cd:0,ap:0,pin:0,des:0,car:0}))};
      const L=baraja(pr(w).map(o=>o.id),w.rng),m=L.length,np=m<4?1:2;L.forEach((id,k)=>{const o=w.r[id];o.e=k<np?0:m%2&&k===m-1?2:1;});let a=0,b=0;for(const o of pr(w)){if(o.e===0){o.x=-1.6+3.2*a++;o.z=-1.6;}else{o.x=o.e===2?0:-3+6*b++;o.z=1.4;}o.fz=-1;}w.np=np;w.ns=m-np;w.zo=pr(w).filter(o=>o.e===0).map(o=>o.id);return w;}
    /* la zona de cada pintor: media pared si son dos. Devuelve de 0 a 1 */
    const zona=(w,i)=>{const k=w.zo.indexOf(i);return k<0?null:w.zo.length<2?[0,C]:k?[C/2,C]:[0,C/2];},lleva=(w,i)=>{const z=zona(w,i);if(!z)return 0;let n=0;for(let f=0;f<F;f++)for(let c=z[0];c<z[1];c++)if(w.m[f*C+c]==='1')n++;return n/F/(z[1]-z[0]);};
    /* a quién mancha Vector: al que va ganando, nunca dos veces seguidas al mismo ni al que va último */
    function elige(w){const L=w.zo.map(i=>[lleva(w,i),i]);if(L.length<2)return L.length?L[0][1]:-1;const mx=Math.max(...L.map(e=>e[0])),q=L.filter(e=>e[1]!==w.uv&&e[0]>=mx-.03).sort((a,b)=>b[0]-a[0])[0];return q?q[1]:-1;}
    function apunta(w,i){const z=zona(w,i);let B=null,bn=2;for(let f=0;f<F;f++)for(let c=z[0];c<z[1];c++){let n=w.rng()*.9;for(let a=0;a<F;a++)for(let e=z[0];e<z[1];e++)if(w.m[a*C+e]==='1'&&Math.hypot(cx(e)-cx(c),cy(a)-cy(f))<R.rm)n++;if(n>bn){bn=n;B=[cx(c),cy(f)];}}return B;}
    /* cuánto hay que pintar según cuántos malogran */
    const META={2:58,3:39,4:93,5:77},meta=w=>clamp((META[w.np+w.ns]||80)+w.P.meta-85,30,100);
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
          if(o.pi){o.ry=clamp(o.ry+q.y*dt*1.15,0,1);const y=lerp(cy(0),cy(F-1),o.ry);for(let f=0;f<F;f++)for(let c=0;c<C;c++)if(o.ta>0&&w.m[f*C+c]!=='1'&&Math.hypot(cx(c)-o.x,(cy(f)-y)*1.15)<R.al){const ix=f*C+c,ch=w.m[ix];/* la mancha de Vector pide dos pasadas: la primera la deja burbujeando */if(ch==='3'){pone(w,c,f,'4');w.ho[ix]=w.time+R.pasa;w.fx.push({k:'burbuja',i:o.id,x:cx(c),y:cy(f)});continue;}if(ch==='4'){if(w.time<(w.ho[ix]||0))continue;delete w.ho[ix];}const su=ch==='2';pone(w,c,f,'1');o.pin++;o.ta=Math.max(0,o.ta-(su?1.6:1));o.score+=1;w.fx.push({k:'pinta',i:o.id,x:cx(c),y:cy(f)});if(!o.ta)w.fx.push({k:'seco',i:o.id});}}
          o.car=0;for(const b of R.BA)if(Math.hypot(o.x-b.x,o.z-b.z)<1.1&&o.ta<R.tanque){o.car=1;const a=o.ta;o.ta=Math.min(R.tanque,o.ta+dt*52);if(o.ta===R.tanque&&a<R.tanque)w.fx.push({k:'llena',i:o.id});}}
        else{o.car=0;for(const b of R.LO)if(Math.hypot(o.x-b.x,o.z-b.z)<1.2&&o.ba<R.bar){o.car+=1;o.ba=Math.min(R.bar,o.ba+dt*3.4);if(o.ba===R.bar)w.fx.push({k:'llena',i:o.id});}
          if(q.aP&&!o.stun){if(o.ba>=1&&!o.cd){o.ba-=1;o.cd=.5;/* apunta al costado con la dirección; siempre va a la pared */w.b.push({i:o.id,x:o.x,y:1.3,z:o.z-.4,vx:x*4,tx:0,t:0,vy:3.6+w.rng()*1.6});w.fx.push({k:'lanza',i:o.id});}else if(o.ba<1)w.fx.push({k:'wrong',i:o.id});}}}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>=.86)continue;x/=l;z/=l;const m=(.86-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;
        for(const[p,q,s]of[[a,b,1],[b,a,-1]])if(p.dash&&(p.vx*x+p.vz*z)*s>2){const pi=q.pi;q.vx=x*s*8;q.vz=z*s*8+(q.z<-2?2.5:0);q.stun=Math.max(q.stun,.75);q.pi=0;p.dash=0;p.vx*=.2;p.vz*=.2;if(p.e&&q.e===0){p.des++;p.score+=pi?3:2;/* el empujón embarra lo que estaba pintando */if(pi)mancha(w,q.x,lerp(cy(0),cy(F-1),q.ry),1,'2');}w.fx.push({k:'empuja',i:q.id,j:p.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2});}}
      for(const b of w.b){b.t+=dt;b.x+=b.vx*dt;b.vy-=5.2*dt;b.y+=b.vy*dt;b.z-=8.2*dt;const o=w.r[b.i];for(const p of L)if(!b.fin&&p.id!==b.i&&p.e===0&&Math.hypot(p.x-b.x,p.z-b.z)<.55&&b.y<2.1){b.fin=1;p.stun=Math.max(p.stun,.8);o.des++;o.score+=2;w.fx.push({k:'embarra',i:p.id,j:b.i,x:b.x,y:b.y,z:b.z});}
        if(!b.fin&&b.z<R.ZP-.7){b.fin=1;const y=clamp(b.y,.5,R.H+.2),n=Math.abs(b.x)<R.W/2+.4?mancha(w,b.x,y,1.02,'2'):0;if(n){o.des++;o.score+=n;}w.fx.push({k:'plaf',i:b.i,x:b.x,y,n});}}
      w.b=w.b.filter(b=>!b.fin&&b.t<3);
      /* Vector aparece con un balde, lo sacude y una sombra marca dónde cae. Un brochazo o un empujón a tiempo, y se lo echa encima */
      if(w.P.vector&&!w.v&&w.gana<0&&w.time>w.nv&&w.time+R.av<w.P.T-R.paz){const i=elige(w),B=i<0?null:apunta(w,i);if(B){const s=B[0]>0?-1:1;w.v={i,x:B[0]+s*1.9,z:R.ZP+1.25,tx:B[0],ty:B[1],d:-s,t:0,h:0,f:0};w.fx.push({k:'vector',x:w.v.x,z:w.v.z});}else w.nv=w.time+2;}
      const v=w.v;if(v){v.t+=dt;if(v.h){v.h+=dt;v.x-=v.d*4.5*dt;v.z+=2.2*dt;if(v.h>1.3){w.v=null;w.nv=w.time+R.cada*(w.np<2?3:1);}}
        else if(!v.f){for(const o of L)if(o.e===0&&!o.stun&&v.t>.25&&(o.dash&&Math.hypot(o.x-v.x,o.z-v.z)<1.25||(ins[o.id]||NIL).aP&&Math.hypot(o.x-v.x,o.z-v.z)<2.4)){v.h=.01;o.score+=6;/* el balde de Vector le llena el tanque a todos los que pintan */for(const p of L)if(p.e===0)p.ta=R.tanque;w.uv=v.i;w.fx.push({k:'bota',i:o.id,x:v.x,z:v.z});break;}
          if(!v.h&&v.t>R.av){v.f=1;w.uv=v.i;let n=0;const z=zona(w,v.i);for(let f=0;f<F;f++)for(let c=z[0];c<z[1];c++)if(w.m[f*C+c]!=='0'&&Math.hypot(cx(c)-v.tx,cy(f)-v.ty)<(w.np<2?.72:R.rm)){pone(w,c,f,'3');delete w.ho[f*C+c];n++;}w.fx.push({k:'mancha',j:v.i,x:v.tx,y:v.ty,n});}}
        else if(v.t>R.av+1){w.v=null;w.nv=w.time+R.cada*(w.np<2?3:1);}}
      w.pc=pct(w);if(w.gana<0){if(w.pc>=meta(w)){w.gana=0;w.tg=w.time;w.fx.push({k:'fin',e:0});}else if(w.time>=w.P.T){w.gana=1;w.tg=w.time;w.fx.push({k:'fin',e:1});}}else if(w.time-w.tg>1.6)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let ob=null,re=0,fl=0,t=-1,ap=0,pa=0,vio=0,ira=0;return w=>{const o=w.r[i],T=w.time;q.x=q.y=0;q.a=q.aP=q.bP=false;if(w.gana>=0)return q;
        if(o.e===0){const V=w.v&&!w.v.h&&!w.v.f?w.v:null;if(!V)vio=ira=0;else if(!vio&&V.t>.35){vio=1;ira=Math.hypot(V.x-o.x,V.z-o.z)<4&&r()<.12+.45*b;}if(V&&ira){const d=va(q,o,V.x,V.z,4);if(d<1.6)q.aP=true;return q;}if(o.ta<=0||(fl&&o.ta<R.tanque)){fl=1;let B=R.BA[0];for(const c of R.BA)if(Math.hypot(c.x-o.x,c.z-o.z)<Math.hypot(B.x-o.x,B.z-o.z))B=c;va(q,o,B.x,B.z,3);if(o.ta>=R.tanque-.5)fl=0;return q;}fl=0;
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
    return{DEF,PAR,R,C,F,cx,cy,meta,lleva,zona,DT:1/60,make,step,bot,rank:w=>{const L=puesto(w,o=>llave(w,o),o=>o.e===0?'Pintó '+o.pin+(o.pin===1?' pedazo':' pedazos'):o.e===2?'Ayudante de Vector: '+o.des+' desastres':'Hizo '+o.des+(o.des===1?' desastre':' desastres'));/* el dúo cobra lo mismo */const g=L.filter(e=>w.r[e.i].e!==2&&((w.gana===0)===(w.r[e.i].e===0))),m=g.length?Math.max(...g.map(e=>e.score)):0;for(const e of g)e.score=m;return L;}};
  })();

  S.NUEVOS5=['box','pared'];
})();
