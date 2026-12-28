/* TERCERA TANDA: penales por turnos y ocho juegos más. Mismo contrato que sims.js. */
(()=>{
  const S=Sims,{clamp,lerp,rng,NIL,pr,vidas}=S,{corre,gente,va,orden,puesto,ruido,mk,PTS}=S.util,alive=w=>w.r.filter(o=>!o.out);
  const baraja=(L,r)=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};
  const vaiven=(t,v)=>{const u=(t*v)%2;return u<1?u:2-u;};

  /* ===== 19. Penales: uno patea, otro tapa ===== */
  S.penales=(()=>{
    const DEF={vueltas:2,vector:1,tapa:1},PAR=[['vueltas','Veces que patea cada uno',1,4,1,''],['vector','Cuánto se mete Vector',0,1,.1],['tapa','Alcance del arquero',.6,1.6,.05]],R={T:5,G:2.4,F:.72,GX:2.1};
    function ronda(w){const r=w.rng;w.n++;const[k,g]=w.c[w.n-1];w.k=k;w.g=g;w.ph='apunta';w.pt=0;w.ve=w.n>1&&r()<.3*w.P.vector;w.vx=0;w.ser=0;w.bx=0;w.by=0;w.res='';for(const o of pr(w)){o.tx=0;o.ty=.35;o.pw=0;o.gx=0;o.sal=0;o.sd=0;o.tiro=1;}w.fx.push({k:'ronda',i:k,g});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],n:0,r:gente(n,()=>({tx:0,ty:.35,pw:0,gx:0,sal:0,sd:0,tiro:1,goles:0,ataj:0}))};const L=baraja(pr(w).map(o=>o.id),w.rng),m=L.length;w.c=[];for(let v=0;v<P.vueltas;v++)for(let i=0;i<m;i++)w.c.push([L[i],m>1?L[(i+1+v%(m-1))%m]:L[i]]);ronda(w);w.fx=[];return w;}
    const pot=w=>vaiven(w.pt,1.05);
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const K=w.r[w.k],A=w.r[w.g],k=ins[w.k]||NIL,g=ins[w.g]||NIL;
      if(w.ph==='apunta')for(const o of pr(w))if(o!==K&&o!==A&&o.tiro&&(ins[o.id]||NIL).aP&&w.pt>.5){o.tiro=0;w.ser++;w.fx.push({k:'serp',i:o.id});}
      if(w.ph==='apunta'||w.ph==='tiro'){const l=Math.sign(g.x)*(Math.abs(g.x)>.3?1:0);if(g.aP&&!A.sal&&w.ph==='tiro'){A.sal=.6;A.sd=l;w.fx.push({k:'vuela',i:A.id});}if(A.sal>0){A.sal=Math.max(.001,A.sal-dt);if(A.sal>.05)A.gx=clamp(A.gx+A.sd*6.2*dt,-R.GX,R.GX);}else A.gx=clamp(A.gx+g.x*3.1*dt,-R.GX,R.GX);w.vx=w.ve?Math.sin(w.time*2.3)*1.5:0;}
      if(w.ph==='apunta'){K.tx=clamp(K.tx+k.x*dt*1.5,-1.12,1.12);K.ty=clamp(K.ty+k.y*dt*1.4,0,1);
        if(k.aP&&w.pt>.6||w.pt>R.T){K.pw=k.aP?pot(w):.2;const j=w.ser*.11;w.bx=clamp(K.tx+Math.sin(w.pt*7+w.k)*j,-1.3,1.3);w.by=clamp(K.ty+Math.cos(w.pt*5)*j*.6,0,1.1);w.ph='tiro';w.pt=0;w.fx.push({k:'pito',i:w.k});}}
      else if(w.ph==='tiro'&&w.pt>R.F){w.ph='ver';w.pt=0;const x=w.bx*2.3,y=.3+w.by*1.75,ab=Math.abs(x),d=Math.abs(x-A.gx),re=(A.sal?1.02:.62)*w.P.tapa+(K.pw<.35?.35:0);
        w.res=K.pw>.93||w.by>1?'nubes':ab>R.G?'fuera':ab>R.G-.1?'palo':w.ve&&Math.abs(x-w.vx)<.55&&y<1.7?'vector':d<re&&(y<1.62||A.sal)?'tapa':ab>1.75?'angulo':'gol';
        if(w.res==='gol'||w.res==='angulo'){K.goles++;K.score+=w.res==='angulo'?15:10;}else if(w.res==='tapa'){A.ataj++;A.score+=15;}w.fx.push({k:'res',i:w.k,g:w.g,r:w.res});}
      else if(w.ph==='ver'&&w.pt>1.7){if(w.n>=w.c.length)w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,tx=0,ty=0,pw=0,mi=0,lee=0,se=0;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(n!==w.n){n=w.n;tx=(r()<.5?1:-1)*(.45+r()*.4)+(r()-.5)*(1-b)*.5;ty=.1+r()*.6;pw=.5+r()*.3+(r()<.25*(1-b)?.25:0);mi=1.1+r()*2;lee=r()<.35+.35*b?.16+r()*.22:9;se=r()<.5?1+r()*2.6:99;}
        if(w.k===i){if(w.ph==='apunta'){q.x=clamp((tx-o.tx)*4,-1,1);q.y=clamp((ty-o.ty)*4,-1,1);if(w.pt>mi&&Math.abs(pot(w)-pw)<.06)q.aP=true;}}
        else if(w.g===i){if(w.ph==='apunta')q.x=Math.sin(w.time*1.7+i)*.4-o.gx*.3;else if(w.ph==='tiro'){const x=w.bx*2.3,d=lee<9?x-o.gx:(tx>0?1:-1);if(w.pt>Math.min(lee,.25)){q.x=Math.abs(d)>.2?Math.sign(d):0;if(!o.sal&&Math.abs(d)>.5)q.aP=true;}}}
        else if(w.ph==='apunta'&&w.pt>se&&o.tiro)q.aP=true;return q;};}
    return{DEF,PAR,R,pot,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.goles+(o.goles===1?' gol, ':' goles, ')+o.ataj+(o.ataj===1?' tapada':' tapadas'))};
  })();

  /* ===== 25. Pisos que caen ===== */
  S.pisos=(()=>{
    const DEF={cae:.8,niv:3},PAR=[['cae','Cuánto aguanta cada piso',.3,1.4,.05,' s'],['niv','Pisos',1,3,1,'']],s=.8,DY=3.2,HX=[];for(let k=0;k<=4;k++)for(let q=-4;q<=4;q++)for(let r=-4;r<=4;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===k)HX.push([q,r,s*1.732*(q+r/2),s*1.5*r]);
    const IX={};HX.forEach((h,i)=>IX[h[0]+','+h[1]]=i);const R={v:4.3,ac:13,X:7,Z0:-7,Z1:7,s,DY,HX,VY:5.4,GR:15,T:80};
    /* a qué hexágono pertenece un punto */
    const en=(x,z)=>{const r=z/(s*1.5),q=x/(s*1.732)-r/2,y=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(y);const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-y);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;const i=IX[a+','+b];return i===undefined?-1:i;};
    const ido=w=>{const m={};for(const e of w.o)m[e.id]=e.t;return m;},hay=(w,m,lv,i)=>i>=0&&i<w.nh&&lv<w.P.niv&&!(w.time>(m[lv*100+i]??1e9));
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],o:[],sig:7,r:gente(n,i=>({x:Math.sin(i/n*6.28)*3,z:-Math.cos(i/n*6.28)*3,y:0,vy:0,lv:0,air:0,outT:0}))};w.nh=pr(w).length>3?61:37;return w;}
    const marca=(w,m,lv,i,t)=>{if(i<0||i>=w.nh||m[lv*100+i]!==undefined)return;const T=w.time+t;w.o.push({id:lv*100+i,t:T});m[lv*100+i]=T;};
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const m=ido(w),L=alive(w);corre(w,L,ins,dt,R);const rm=w.nh>40?6.3:4.9;
      for(const o of L){const l=Math.hypot(o.x,o.z);if(l>rm){o.x*=rm/l;o.z*=rm/l;}const q=ins[o.id]||NIL,suelo=-o.lv*DY,i=en(o.x,o.z);
        if(!o.air){if(hay(w,m,o.lv,i)){marca(w,m,o.lv,i,w.P.cae);if(q.aP&&!o.stun){o.vy=R.VY;o.air=1;w.fx.push({k:'jump',i:o.id});}}else{o.air=2;o.vy=0;}}
        if(o.air){const y0=o.y;o.vy-=R.GR*dt;o.y+=o.vy*dt;if(o.vy<0){if(y0>=suelo&&o.y<suelo&&hay(w,m,o.lv,i)){o.y=suelo;o.vy=0;if(o.air===2)w.fx.push({k:'cayo',i:o.id});o.air=0;}else if(o.y<suelo-.25){o.lv++;o.air=2;w.fx.push({k:'baja',i:o.id,lv:o.lv});}}
          if(o.lv>=w.P.niv&&o.y<-w.P.niv*DY-1){o.out=true;o.outT=w.time;w.fx.push({k:'out',i:o.id});}}}
      /* Vector pisa fuerte: se va una rueda de pisos donde hay gente */
      if(w.time>w.sig&&L.length){w.sig=w.time+Math.max(2.2,6-w.time*.07);const o=L[Math.floor(w.rng()*L.length)],c=en(clamp(o.x+(w.rng()-.5)*4,-4,4),clamp(o.z+(w.rng()-.5)*4,-4,4));if(c>=0&&o.lv<w.P.niv){const h=HX[c];for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]])marca(w,m,o.lv,IX[(h[0]+a)+','+(h[1]+b)]??-1,1.3);w.fx.push({k:'pisoton',x:h[2],z:h[3],lv:o.lv});}}
      const v=alive(w);if(v.length<=(pr(w).length>1?1:0)||w.time>R.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let re=0,tx=0,tz=0;return w=>{const o=w.r[i];q.aP=false;if(w.time>re){re=w.time+.1+r()*(.42-.3*b);const m=ido(w);let B=null,bv=-99;const y=en(o.x,o.z);for(let k=0;k<w.nh;k++){const h=HX[k],d=Math.hypot(h[2]-o.x,h[3]-o.z);if(k===y||d>3||m[o.lv*100+k]!==undefined)continue;let v=-d*1.1+r()*(2.2-1.6*b);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const j=IX[(h[0]+a)+','+(h[1]+c)];if(j!==undefined&&j<w.nh&&m[o.lv*100+j]===undefined)v+=.45;}if(v>bv){bv=v;B=h;}}if(B){tx=B[2];tz=B[3];if(!o.air&&Math.hypot(tx-o.x,tz-o.z)>1.9)q.aP=true;}}va(q,o,tx,tz,3);return q;};}
    return{DEF,PAR,R,hay,ido,en,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>o.out?o.outT:1e4-o.lv*100+o.y*.1,o=>o.out?'Aguantó '+o.outT.toFixed(0)+' s':'Último en pie')};
  })();

  /* ===== 26. Sube el cerro ===== */
  S.cerro=(()=>{
    const DEF={N:4,T:80,cosas:.85,obs:1},PAR=[['N','Pisos por subir',2,19,1,''],['obs','Obstáculos',0,1,1],['T','Tiempo',30,120,5,' s'],['cosas','Cuántos barriles',.3,2,.1]],R={X:6.4,B:5.5,DY:2.3,m:.075,v:3.3,sube:2.1,salto:5.7,g:16,rb:.3,vb:3.5};
    /* cada piso baja hacia un lado: el par hacia la derecha, el impar hacia la izquierda */
    const lado=f=>f%2?-1:1,Y=(f,x)=>f*R.DY-(f>0?lado(f)*x*R.m:0),borde=(w,f)=>f>0&&f<w.P.N?R.B:R.X;
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,sig:1.2,lleg:0,va:0,r:gente(n,i=>({x:-5+(i-(n-1)/2)*.7*(n>1?1:0),y:0,f:0,vy:0,air:0,lad:-1,inm:1,fin:0,mal:0,mir:1,h:0}))};const r=w.rng;
      /* dos escaleras por piso, siempre del lado contrario al que llegas */
      w.c=[];for(let f=0;f<P.N;f++){const s=lado(f);w.c.push([+(s*(3.9+r()*1)).toFixed(2),+(s*(1.9+r()*.7)).toFixed(2)]);}
      /* obstáculos fijos: hueco en la viga, fuego que prende y apaga, y una cabeza de Vector que patrulla. Se calculan con el reloj */
      w.ob=[];for(let f=0;f<P.N&&P.obs;f++){const s=lado(f);if(f)w.ob.push(f%2?{f,k:'hueco',x:+((r()-.5)*1.6).toFixed(2)}:{f,k:'fuego',x:+((r()-.5)*1.6).toFixed(2),d:+(r()*3).toFixed(2)});if(f>1)w.ob.push({f,k:f%2?'fuego':'hueco',x:+(-s*(3+r()*.8)).toFixed(2),d:+(r()*3).toFixed(2)});if(f%2)w.ob.push({f,k:'cabeza',x:-s*.6,a:2.5+r()*1.2,v:.9+r()*.35,d:+(r()*6).toFixed(2)});}return w;}
    const arde=(b,t)=>{const u=(t+b.d)%3;return u<1.3?1:u>2.5?.5:0;},cx=(b,t)=>b.x+Math.sin(t*b.v+b.d)*b.a,HU=.62;
    const enHueco=(w,f,x)=>w.ob.some(b=>b.k==='hueco'&&b.f===f&&Math.abs(b.x-x)<HU);
    const suelo=(w,o)=>{if(enHueco(w,o.f,o.x))return null;if(o.f===0||Math.sign(o.x)!==lado(o.f)||Math.abs(o.x)<=borde(w,o.f)+.1)return Y(o.f,o.x);return null;};
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const r=w.rng,N=w.P.N;w.va=Math.max(0,w.va-dt);
      for(const o of pr(w)){const q=ins[o.id]||NIL;o.inm=Math.max(0,o.inm-dt);o.stun=Math.max(0,o.stun-dt);if(o.fin)continue;const qx=o.stun?0:Math.abs(q.x)>.3?Math.sign(q.x):0,qy=o.stun?0:Math.abs(q.y)>.45?Math.sign(q.y):0;if(qx)o.mir=qx;
        if(o.lad>=0){/* en la escalera: solo arriba y abajo; el salto la suelta */const x=w.c[o.f][o.lad],a=Y(o.f,x),b=Y(o.f+1,x);o.x=x;o.vx=0;o.y+=qy*R.sube*dt;if(qy)w.fx.push({k:'trepa',i:o.id});if(o.y>=b){o.y=b;o.f++;o.lad=-1;w.fx.push({k:'piso',i:o.id,f:o.f});if(o.f>=N){o.fin=w.time;w.lleg++;w.lim=w.lim||w.time+25;w.fx.push({k:'fin',i:o.id,p:w.lleg});}}else if(o.y<=a){o.y=a;o.lad=-1;}else if(o.stun&&!qy){o.y-=3*dt;if(o.y<=a){o.y=a;o.lad=-1;}}continue;}
        o.vx+=(qx*R.v-o.vx)*Math.min(1,dt*(o.air?4:14));o.x=clamp(o.x+o.vx*dt,-R.X,R.X);let g=suelo(w,o);
        if(!o.air){if(g===null){o.air=1;o.vy=0;}else{o.y=g;if(q.aP&&!o.stun){o.air=1;o.vy=R.salto;w.fx.push({k:'jump',i:o.id});}
            else if(qy>0&&o.f<N){const k=w.c[o.f].findIndex(x=>Math.abs(x-o.x)<.48);if(k>=0){o.lad=k;o.y+=.05;}}
            else if(qy<0&&o.f>0){const k=w.c[o.f-1].findIndex(x=>Math.abs(x-o.x)<.48);if(k>=0){o.f--;o.lad=k;o.y=Y(o.f+1,w.c[o.f][k])-.05;}}}}
        if(o.air){o.vy-=R.g*dt;o.y+=o.vy*dt;g=suelo(w,o);if(g===null){if(o.y<Y(o.f,o.x)-.3&&o.f>0){o.f--;}}else if(o.vy<=0&&o.y<=g){o.y=g;o.vy=0;o.air=0;w.fx.push({k:'cae',i:o.id});}}}
      /* Vector suelta barriles desde arriba */
      if(w.time>w.sig){const n=pr(w).length;w.sig=w.time+lerp(1.9,1.15,clamp(w.time/w.P.T,0,1))*(.75+r()*.5)/w.P.cosas;w.va=.5;const s=lado(N);w.o.push({id:w.nid++,f:N,x:-s*4,y:Y(N,-s*4)+R.rb,vy:0,lad:-1,k:r()<.16?1:0,p:-1});w.fx.push({k:'tira'});}
      for(const e of w.o){const v=R.vb*(e.k?1.35:1)*(1+w.time/w.P.T*.25);
        if(e.lad>=0){e.y-=2.6*dt;const x=w.c[e.f][e.lad],b=Y(e.f,x)+R.rb;if(e.y<=b){e.y=b;e.lad=-1;}}
        else if(e.air){e.vy-=R.g*dt;e.y+=e.vy*dt;e.x+=lado(e.f+1)*v*.35*dt;const g=Y(e.f,e.x)+R.rb;if(e.y<=g){e.y=g;e.air=0;w.fx.push({k:'bote',x:e.x,y:e.y});}}
        else{const x0=e.x,s=lado(e.f);e.x+=s*v*dt;e.y=Y(e.f,e.x)+R.rb;
          if(e.f>0){const L=w.c[e.f-1],k=L.findIndex(x=>(x0-x)*(e.x-x)<=0);if(k>=0&&e.p!==e.f*2+k){e.p=e.f*2+k;if(r()<.16){e.f--;e.lad=k;e.x=L[k];continue;}}
            if(Math.abs(e.x)>(e.f===N?R.X:R.B)+.25&&Math.sign(e.x)===s){e.f--;e.air=1;e.vy=0;}}
          else if(Math.abs(e.x)>R.X+.5)e.ya=1;}
        for(const o of pr(w)){if(o.inm||o.fin||Math.abs(o.x-e.x)>.52||e.y<o.y-.28||e.y>o.y+1.25)continue;o.inm=2;o.stun=.8;o.mal++;w.fx.push({k:'golpe',i:o.id});if(o.lad>=0){o.lad=-1;o.air=1;o.vy=0;}else{o.air=1;o.vy=3;o.vx=lado(e.f)*2.5;}if(o.f>0&&!o.fin){o.f--;o.y=Math.min(o.y,Y(o.f+1,o.x)-.9);o.vy=0;}e.ya=1;break;}}
      for(const b of w.ob){if(b.k==='hueco'||b.k==='fuego'&&arde(b,w.time)<1)continue;const X=b.k==='fuego'?b.x:cx(b,w.time),y=Y(b.f,X);for(const o of pr(w)){if(o.inm||o.fin||o.lad>=0||Math.abs(o.x-X)>.5||o.y-y>.62||o.y-y<-.6)continue;o.inm=2;o.stun=.8;o.mal++;w.fx.push({k:b.k==='fuego'?'quema':'golpe',i:o.id});o.air=1;o.vy=0;o.vx=0;if(o.f>0){o.f--;o.y=Y(o.f+1,o.x)-.9;}else o.x=clamp(o.x+(o.x<X?-1.2:1.2),-R.X,R.X);}}
      w.o=w.o.filter(e=>!e.ya);const F=pr(w).filter(o=>!o.fin);if(w.time>(w.lim||w.P.T)||w.time>w.P.T||F.length<=(pr(w).length>2?1:0))w.over=true;}
    const alto=o=>o.fin?1e4-o.fin:o.f*R.DY+Math.max(0,o.y-Y(o.f,o.x))*.9;
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let vis=-1,va=0,k=0,f=-1,es=r()*.8;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(o.fin||w.time<es)return q;if(f!==o.f){f=o.f;const L=w.c[Math.min(f,w.P.N-1)];k=Math.abs(L[0]-o.x)<Math.abs(L[1]-o.x)?0:1;if(r()<.2*(1-b))k=1-k;}
        const cer=w.o.find(e=>e.f===o.f&&e.lad<0&&!e.air&&(o.x-e.x)*lado(e.f)>0&&Math.abs(o.x-e.x)<1.45+.15*b&&Math.abs(o.x-e.x)>.3);
        if(o.lad>=0){const m=w.o.find(e=>e.f===o.f&&e.lad===o.lad&&e.y>o.y);q.y=m?-1:1;return q;}
        const X=w.c[Math.min(o.f,w.P.N-1)][k],d=X-o.x;q.x=Math.abs(d)>.12?Math.sign(d)*Math.min(1,Math.max(.4,Math.abs(d)*3)):0;
        /* huecos, fuego y cabezas */
        if(!o.air&&q.x){const s=Math.sign(q.x);for(const h of w.ob){if(h.f!==o.f)continue;const hx=h.k==='cabeza'?cx(h,w.time+.12):h.x,m=(hx-o.x)*s;if(h.k==='hueco'&&m>0&&m<HU+.34+.12*b){q.aP=r()<.55+.43*b;if(!q.aP)q.x=0;}if(h.k==='fuego'&&m>-.2&&m<1.05&&(arde(h,w.time+.25)>.4||arde(h,w.time)>.4)&&r()<.75+.25*b)q.x=m<.75?-s*.5:0;if(h.k==='cabeza'&&m>0&&m<1.15&&r()<.09+.3*b)q.aP=true;}}
        if(cer&&!o.air){if(vis!==cer.id){vis=cer.id;va=r()<.5+.48*b?1:0;}if(va){q.aP=true;va=0;}}
        if(Math.abs(d)<.3&&!o.air){const m=w.o.some(e=>e.f===o.f&&e.lad===k||e.f===o.f+1&&Math.abs(e.x-X)<1.6&&(X-e.x)*lado(e.f)>0);if(!m||r()<.02)q.y=1;}return q;};}
    return{DEF,PAR,R,Y,lado,borde,alto,arde,cx,HU,DT:1/60,make,step,bot,rank:w=>puesto(w,alto,o=>o.fin?'Llegó en '+o.fin.toFixed(1)+' s':'Piso '+(o.f+1)+' de '+(w.P.N+1))};
  })();

  /* ===== 27. Frutas Vector ===== */
  S.frutas=(()=>{
    const DEF={T:40,ritmo:1,cab:1},PAR=[['T','Duración',20,80,5,' s'],['ritmo','Cantidad de fruta',.5,2,.1],['cab','Cabezas de Vector',0,2,.1]],R={X:6.8,Y:7.4,g:7.2,v:5.5},PT=[10,10,10,30,-15],RAD=[.75,.82,.68,.6,.8];
    const pos=(e,t)=>{const u=t-e.t;return[e.x+e.vx*u,-.9+e.vy*u-.5*R.g*u*u];};
    function make(seed,P,n){return{P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,sig:.7,r:gente(n,i=>({ax:(i-2)*2,ay:3.5,v:0,ct:-9,cn:0,fr:0,cab:0,mejor:0}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const r=w.rng;
      if(w.time>w.sig&&w.time<w.P.T-1.6){const u=w.time/w.P.T,m=1+Math.floor(r()*(1.6+u*2.6)*w.P.ritmo),cx=(r()*2-1)*4;for(let i=0;i<m;i++){const k=r()<.17*w.P.cab?4:r()<.07?3:Math.floor(r()*3),x=clamp(cx+(r()*2-1)*2.4,-5.8,5.8);w.o.push({id:w.nid++,k,x,vx:-x*.16+(r()*2-1)*1.1,vy:8.6+r()*1.7,t:w.time+i*.11});}w.sig=w.time+lerp(1.5,.95,u)*(.75+r()*.5);w.fx.push({k:'lanza'});}
      const n=w.r.length,s=Math.floor(w.time*60)%n;for(let j=0;j<n;j++){const o=w.r[(j+s)%n];if(o.aus)continue;const q=ins[o.id]||NIL,x=clamp(q.ax,-R.X-.6,R.X+.6),y=clamp(q.ay,-.6,R.Y+.4),x0=o.ax,y0=o.ay,l=q.aP?0:Math.hypot(x-x0,y-y0);o.ax=x;o.ay=y;o.stun=Math.max(0,o.stun-dt);o.v=lerp(o.v,l/dt,.35);if(o.v<R.v||o.stun||l<.02)continue;
        for(const e of w.o){if(e.ya||w.time<e.t)continue;const[ex,ey]=pos(e,w.time),a=clamp(((ex-x0)*(x-x0)+(ey-y0)*(y-y0))/(l*l),0,1),d=Math.hypot(x0+(x-x0)*a-ex,y0+(y-y0)*a-ey);if(d>RAD[e.k]+(q.as||0)*.5)continue;e.ya=1;let p=PT[e.k];
          if(e.k===4){o.stun=.9;o.cab++;o.cn=0;w.fx.push({k:'cabeza',i:o.id,x:ex,y:ey,p});}else{o.fr++;o.cn=w.time-o.ct<.55?o.cn+1:1;o.ct=w.time;if(o.cn>=3)p+=10;o.mejor=Math.max(o.mejor,o.cn);w.fx.push({k:'corta',i:o.id,x:ex,y:ey,b:e.k,p,c:o.cn,a:Math.atan2(y-y0,x-x0)});}
          o.score=Math.max(0,o.score+p);}}
      w.o=w.o.filter(e=>!e.ya&&(w.time-e.t<1||pos(e,w.time)[1]>-1.3));if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);q.ax=(i-2)*2;q.ay=3;let id=-1,sg=.5+r(),dx=0,dy=0,pa=0;return w=>{const o=w.r[i];if(w.time<sg){q.ax+=((i-2)*1.7-q.ax)*.02;return q;}let e=w.o.find(e=>e.id===id&&!e.ya);if(!e&&!pa){const L=w.o.filter(e=>!e.ya&&w.time>e.t+.35&&pos(e,w.time)[1]>1&&(e.k<4||r()<.03*(1-b)));if(!L.length)return q;e=L[Math.floor(r()*L.length)];id=e.id;const a=r()*6.28;dx=Math.cos(a)*1.3;dy=Math.sin(a)*1.3;}
        if(e){const p=pos(e,w.time+.06),tx=p[0]+dx,ty=p[1]+dy,x=tx-q.ax,y=ty-q.ay,l=Math.hypot(x,y),m=(9+9*b)/60;q.ax+=l>m?x/l*m:x;q.ay+=l>m?y/l*m:y;if(l<.4){dx=-dx;dy=-dy;if(++pa>2){pa=0;id=-1;sg=w.time+.15+r()*(.9-.6*b);}}}else{pa=0;id=-1;sg=w.time+.12+r()*(.7-.45*b);}return q;};}
    return{DEF,PAR,R,PT,pos,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.fr+(o.fr===1?' fruta':' frutas')+(o.mejor>2?', combo de '+o.mejor:'')+(o.cab?', '+o.cab+(o.cab===1?' Vector':' Vectores'):''))};
  })();

  /* ===== 28. Bowling: los que esperan también son pinos ===== */
  S.bolos=(()=>{
    const DEF={vueltas:2,vel:1},PAR=[['vueltas','Tiros de cada uno',1,4,1,''],['vel','Velocidad de la bola',.7,1.5,.05]],R={T:4.5,W:1.45,Z0:5.2,ZP:-5.4,ZG:-8.4,rb:.36,rp:.17},PIN=[[0,0],[-.32,-.55],[.32,-.55],[-.64,-1.1],[0,-1.1],[.64,-1.1],[-.96,-1.65],[-.32,-1.65],[.32,-1.65],[.96,-1.65]];
    function ronda(w){w.n++;w.k=w.c[(w.n-1)%w.c.length];w.ph='apunta';w.pt=0;w.b={x:0,z:R.Z0,vx:0,vz:0,on:0};w.o=PIN.map(([x,z],i)=>({id:i,x,z:R.ZP+z,vx:0,vz:0,c:0}));w.cae=0;w.gen=0;const E=pr(w).filter(o=>o.id!==w.k);E.forEach((o,j)=>{o.x=(j-(E.length-1)/2)*.95;o.z=R.ZG;o.stun=0;o.tum=0;o.y=0;o.vy=0;});const K=w.r[w.k];K.x=0;K.z=R.Z0+.7;K.tum=0;K.y=0;w.fx.push({k:'ronda',i:w.k});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],n:0,r:gente(n,()=>({tum:0,y:0,vy:0,pin:0,gent:0,chu:0}))};w.c=baraja(pr(w).map(o=>o.id),w.rng);ronda(w);w.fx=[];return w;}
    const pot=w=>vaiven(w.pt,1.1);
    function tumba(w,p,x,z,v){if(!p.c){p.c=1;w.cae++;w.fx.push({k:'pin',id:p.id});}const l=Math.hypot(x,z)||1;p.vx+=x/l*v;p.vz+=z/l*v;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const K=w.r[w.k],k=ins[w.k]||NIL,b=w.b;
      /* los de atrás se mueven y saltan */
      const E=pr(w).filter(o=>o.id!==w.k);for(const o of E){const q=ins[o.id]||NIL;if(o.tum)continue;o.vx+=(q.x*2.6-o.vx)*Math.min(1,dt*10);o.x=clamp(o.x+o.vx*dt,-1.9,1.9);if(q.aP&&!o.y){o.vy=4.4;w.fx.push({k:'jump',i:o.id});}if(o.vy||o.y){o.vy-=13*dt;o.y=Math.max(0,o.y+o.vy*dt);if(!o.y)o.vy=0;}}
      for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],c=E[j],d=c.x-a.x,f=.72-Math.abs(d);if(f>0){const s=(d>=0?1:-1)*f/2;a.x-=s;c.x+=s;}}
      if(w.ph==='apunta'){K.x=clamp(K.x+k.x*2*dt,-1.1,1.1);b.x=K.x+.25;if(k.aP&&w.pt>.5||w.pt>R.T){const p=k.aP?pot(w):.45;b.x=K.x;b.vz=-(7+7.5*p)*w.P.vel;b.vx=(p>.9?(w.rng()-.5)*2.4:0);b.on=1;K.pw=p;w.ph='rueda';w.pt=0;w.fx.push({k:'tiro',i:w.k});}}
      else if(w.ph==='rueda'){if(b.on){if(b.z>R.ZP+1)b.vx+=k.x*3.4*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;if(Math.abs(b.x)>R.W&&b.on===1){b.on=2;w.fx.push({k:'canal',i:w.k});}if(b.on===2){b.x=Math.sign(b.x)*(R.W+.2);b.vx=0;}
          if(b.on===1)for(const p of w.o){const x=p.x-b.x,z=p.z-b.z;if(!p.c&&Math.hypot(x,z)<R.rb+R.rp){tumba(w,p,x,z,Math.abs(b.vz)*.42);b.vx-=x*.9;b.vz*=.965;}}
          for(const o of E)if(!o.tum&&o.y<.45&&b.on===1&&Math.abs(o.x-b.x)<R.rb+.3&&Math.abs(o.z-b.z)<.4){o.tum=1;w.gen++;b.vz*=.8;w.fx.push({k:'tumba',i:o.id,j:w.k});}
          if(b.z<R.ZG-1.6)b.on=0;}
        for(const p of w.o)if(p.vx||p.vz){p.x+=p.vx*dt;p.z+=p.vz*dt;const f=Math.exp(-2.6*dt);p.vx*=f;p.vz*=f;const v=Math.hypot(p.vx,p.vz);if(v<.3){p.vx=p.vz=0;continue;}for(const t of w.o)if(t!==p&&!t.c&&Math.hypot(t.x-p.x,t.z-p.z)<.36){tumba(w,t,t.x-p.x,t.z-p.z,v*.6);p.vx*=.5;p.vz*=.5;}}
        if(w.pt>3.4||!b.on&&w.pt>1&&w.o.every(p=>!p.vx)){const ch=w.cae===10;K.pin+=w.cae;K.gent+=w.gen;K.chu+=ch?1:0;w.pg=w.cae*5+w.gen*10+(ch?25:0);K.score+=w.pg;w.ph='ver';w.pt=0;w.fx.push({k:'res',i:w.k,n:w.cae,g:w.gen,p:w.pg});}}
      else if(w.pt>1.6){if(w.n>=w.c.length*w.P.vueltas)w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,x=0,p=0,mi=0,ya=0,ef=0;return w=>{const o=w.r[i];q.x=0;q.aP=false;if(n!==w.n){n=w.n;x=(r()-.5)*(1.5-1.1*b)+.12;p=.55+r()*.3;mi=.9+r()*1.6;ya=0;ef=(r()-.5)*(1-b);}
        if(w.k===i){if(w.ph==='apunta'){q.x=clamp((x-o.x)*4,-1,1);if(w.pt>mi&&Math.abs(pot(w)-p)<.07)q.aP=true;}else if(w.ph==='rueda')q.x=clamp(-w.b.x*2*b+ef,-1,1);}
        else if(w.ph==='rueda'&&w.b.on===1&&w.b.z<R.ZP+2){const d=o.x-w.b.x;if(Math.abs(d)<.8)q.x=(d>=0?1:-1)*(r()<.9?1:0);if(!ya&&w.b.z<R.ZG+1.4+r()*.8){ya=1;if(Math.abs(d)<.75&&r()<.25+.5*b)q.aP=true;}}else q.x=Math.sin(w.time*1.3+i*2)*.4;return q;};}
    return{DEF,PAR,R,pot,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.pin+' pinos'+(o.gent?' y '+o.gent+(o.gent===1?' amigo':' amigos'):'')+(o.chu?', '+o.chu+(o.chu===1?' chuza':' chuzas'):''))};
  })();

  /* ===== 29. Tenis ===== */
  S.tenis=(()=>{
    const DEF={a:4,T:55,vel:1},PAR=[['a','Puntos para ganar',3,9,1,''],['T','Tiempo máximo',30,120,5,' s'],['vel','Velocidad de la bola',.7,1.5,.05]],R={v:5.4,ac:14,X:4.1,Z:6.2,g:9,al:1.55,hit:4};
    function saque(w){w.sq=1-w.sq;w.b={x:0,y:2.3,z:0,vx:0,vy:0,vz:0,l:1-w.sq,bo:0,on:0,u:-1};w.pt=0;w.ph='saca';w.pel=0;}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],pu:[0,0],sq:1,pt:0,r:gente(n,()=>({e:0,cd:0,gol:0,pts:0}))};const L=baraja(pr(w).map(o=>o.id),w.rng);L.forEach((id,k)=>{w.r[id].e=k%2;});w.v=L.length%2?{e:1,x:0,z:-4,cd:0}:null;for(const e of[0,1]){const G=pr(w).filter(o=>o.e===e),s=e?-1:1,m=G.length+(w.v&&w.v.e===e?1:0);G.forEach((o,j)=>{o.x=(j-(m-1)/2)*2.6;o.z=s*4;o.fz=-s;});if(w.v&&w.v.e===e)w.v.x=(m-1)/2*2.6;}saque(w);return w;}
    /* manda la bola al otro lado: tx manda el costado, prof la profundidad */
    function pega(w,o,qx,prof,esVec){const b=w.b,s=o.e?1:-1,hi=b.y>1.75,t=Math.max(.52,(hi?.68:1)-w.pel*.02)/w.P.vel,tx=clamp(qx*3.3+(w.rng()-.5)*1.2,-3.7,3.7),tz=s*clamp(3.6+prof*1.7+(w.rng()-.5)*.8,1.6,5.8);b.y=Math.max(.5,b.y);b.vx=(tx-b.x)/t;b.vz=(tz-b.z)/t;b.vy=(.1-b.y)/t+.5*R.g*t;const tn=-b.z/b.vz;if(tn>0){const yn=b.y+b.vy*tn-.5*R.g*tn*tn;if(yn<1.15)b.vy+=(1.15-yn)/tn*.9;}b.l=o.e;b.bo=0;b.on=1;b.u=esVec?-1:o.id;w.pel++;o.cd=.42;w.fx.push({k:'pega',i:esVec?-1:o.id,m:hi?1:0,x:b.x,y:b.y,z:b.z});}
    const cae=b=>{const t=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*R.g*b.y)))/R.g;return[b.x+b.vx*t,b.z+b.vz*t,t];};
    function punto(w,e){w.pu[e]++;for(const o of pr(w))if(o.e===e){o.score+=10;if(w.b.u===o.id){o.score+=5;o.pts++;}}w.ph='punto';w.pt=0;w.fx.push({k:'punto',e,u:w.b.u});}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const L=pr(w),b=w.b;const I=L.map(o=>o);/* el equipo del fondo ve la cancha al revés: su "arriba" es hacia la red */
      const inv={};for(const o of I){const q=ins[o.id]||NIL;inv[o.id]=o.e?{...q,x:-q.x,y:-q.y}:q;}corre(w,L,inv,dt,R);for(const o of L){o.z=o.e?clamp(o.z,-R.Z,-.7):clamp(o.z,.7,R.Z);o.cd=Math.max(0,o.cd-dt);}
      const v=w.v;if(v){v.cd=Math.max(0,v.cd-dt);const m=b.on&&b.l!==v.e?cae(b):null,tx=m?m[0]:0,tz=m?clamp(m[1]-1,-5.8,-.9):-4,lz=w.pu[v.e]-w.pu[1-v.e],sp=(lz>1?2.4:lz<-1?5.4:4)*dt,x=tx-v.x,z=tz-v.z,l=Math.hypot(x,z);if(l>.1&&(!m||L.filter(o=>o.e===v.e).every(o=>Math.abs(o.x-tx)>Math.abs(v.x-tx)))){v.x+=x/l*Math.min(l,sp);v.z+=z/l*Math.min(l,sp);}
        if(m&&!v.cd&&b.z<-.3&&Math.hypot(b.x-v.x,b.z-v.z)<1.2&&b.y<2.2&&b.vy<0)pega(w,{e:v.e,id:-1,cd:0},w.rng()*2-1,w.rng(),true),v.cd=.6;}
      if(w.ph==='saca'){b.y=2.3+Math.sin(w.pt*5)*.05;if(w.pt>1.1){const e=w.sq,G=L.filter(o=>o.e===e),o=G.length?G[Math.floor(w.rng()*G.length)]:null;b.l=1-e;const t=1.05,tx=o?clamp(o.x*.7,-3,3):0,tz=(e?-1:1)*3.6;b.vx=(tx-b.x)/t;b.vz=(tz-b.z)/t;b.vy=(.1-b.y)/t+.5*R.g*t;b.on=1;b.bo=0;w.ph='juega';w.fx.push({k:'saque',e});}}
      else if(w.ph==='juega'){b.vy-=R.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
        for(const o of L){const q=inv[o.id];if(!q.aP||o.cd||o.stun)continue;const my=o.e?b.z<.4:b.z>-.4;if(b.l!==o.e&&my&&Math.hypot(b.x-o.x,b.z-o.z)<R.al&&b.y<2.7){const s=o.e?1:-1;pega(w,o,q.x,clamp(.5+(-q.y*s)*.5,0,1));o.gol++;break;}o.cd=.4;w.fx.push({k:'aire',i:o.id});}
        if(b.y<=.1&&b.vy<0){b.bo++;b.y=.1;b.vy*=-.76;b.vx*=.82;b.vz*=.82;w.fx.push({k:'bote',x:b.x,z:b.z});if(b.bo>=2)punto(w,b.l);}else if(Math.abs(b.z)>9||Math.abs(b.x)>7)punto(w,b.bo?b.l:b.l);}
      else if(w.pt>1.3){if(Math.max(...w.pu)>=w.P.a||w.time>w.P.T)w.over=true;else saque(w);}
      if(w.time>w.P.T+12)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let ya=-1,fa=0,er=0,la=0;return w=>{const o=w.r[i],B=w.b,s=o.e?-1:1,inv=o.e?-1:1;q.x=q.y=0;q.aP=false;const mio=B.on&&B.l!==o.e&&w.ph==='juega';if(mio){if(ya!==w.pel){ya=w.pel;fa=r()<.16*(1.35-b);er=(r()-.5)*(1.5-1.1*b);la=.1+r()*(.3-.2*b);}const[cx,cz]=cae(B),bz=B.bo?B.z+B.vz*.25:cz,bx=(B.bo?B.x+B.vx*.25:cx)+er,G=pr(w).filter(p=>p.e===o.e),C=G.sort((a,c)=>Math.hypot(a.x-bx,a.z-bz)-Math.hypot(c.x-bx,c.z-bz))[0];if(C===o){va(q,o,bx,clamp(bz+s*.5,-6,6),2.5);q.x*=inv;q.y*=inv;const d=Math.hypot(B.x-o.x,B.z-o.z);if(!fa&&d<1.35&&B.y<1.5&&(B.vy<0||B.bo)&&(o.e?B.z<0:B.z>0)&&!o.cd&&r()<.35){q.aP=true;q.x=r()*2-1;q.y=r();}return q;}}
        va(q,o,((i%3)-1)*2.2,s*4,1);q.x*=inv;q.y*=inv;return q;};}
    return{DEF,PAR,R,cae,DT:1/60,make,step,bot,rank:w=>orden(w,o=>w.pu[o.e]*1e3+o.score+o.gol*.01-o.id*1e-5,o=>'Equipo '+(o.e?'azul':'rojo')+' '+w.pu[o.e]+', '+o.gol+(o.gol===1?' golpe':' golpes'))};
  })();

  /* ===== 30. Sapo Vector ===== */
  S.sapo=(()=>{
    const DEF={vueltas:2,mon:2,boca:1},PAR=[['vueltas','Turnos de cada uno',1,4,1,''],['mon','Monedas por turno',1,5,1,''],['boca','Tamaño de la boca',.6,1.6,.05]],R={X:3.1,F:.8,T:5,M:.66,H:[[-1.55,.42],[1.55,.42],[0,.3]]};
    /* un solo tirador a la vez. Los demás pueden golpear la mesa una vez por turno: Vector cierra la boca del susto */
    const boca=(w,t)=>{const v=1.5+w.n*.09,s=Math.sin(t*v)+.35*Math.sin(t*3.7);return{x:w.n>w.c.length?Math.sin(t*1.1)*1.5:0,a:t<w.cer?0:clamp(s*1.5+.5,0,1)};};
    function ronda(w){w.n++;w.k=w.c[(w.n-1)%w.c.length];w.q=w.P.mon;w.ph='apunta';w.pt=0;w.o=[];w.gan=0;w.res='';for(const o of pr(w)){o.tx=0;o.gol=1;}w.fx.push({k:'ronda',i:w.k});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,n:0,cer:0,r:gente(n,i=>({tx:0,gol:1,bo:0,hu:0,ti:0}))};w.c=baraja(pr(w).map(o=>o.id),w.rng);ronda(w);w.fx=[];return w;}
    const pot=w=>vaiven(w.pt,.8);
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const o=w.r[w.k],q=ins[w.k]||NIL;
      for(const p of pr(w)){if(p===o)continue;const z=ins[p.id]||NIL;if(z.aP&&p.gol&&w.ph!=='ver'&&w.pt>.4){p.gol=0;w.cer=Math.max(w.cer,w.time+.7);w.fx.push({k:'golpe',i:p.id});}}
      if(w.ph==='apunta'){o.tx=clamp(o.tx+q.x*3*dt,-R.X,R.X);if(q.aP&&w.pt>.35||w.pt>R.T){o.ti++;w.q--;w.o=[{id:w.nid++,i:o.id,x:o.tx,p:q.aP?pot(w):.5,t:0,r:''}];w.ph='vuela';w.pt=0;w.fx.push({k:'tira',i:o.id});}}
      else{const e=w.o[0];if(e)e.t+=dt;
        if(w.ph==='vuela'&&e.t>=R.F){const m=boca(w,w.time),dx=Math.abs(e.x-m.x),dp=Math.abs(e.p-R.M);let g=0;if(dx<.64*w.P.boca&&dp<.12){if(m.a>.4){g=30;o.bo++;e.r='boca';}else{g=5;e.r='dientes';}}else{const h=R.H.find(h=>Math.abs(e.x-h[0])<.42&&Math.abs(e.p-h[1])<.1);if(h){g=10;o.hu++;e.r='hueco';}else e.r=e.p>.9?'lejos':'mesa';}o.score+=g;w.gan=g;w.res=e.r;w.ph='ver';w.pt=0;w.fx.push({k:'cae',i:e.i,r:e.r,p:g,x:e.x});}
        else if(w.ph==='ver'&&w.pt>(w.q?.85:1.25)){if(w.q){w.ph='apunta';w.pt=0;w.o=[];w.res='';}else if(w.n>=w.c.length*w.P.vueltas)w.over=true;else ronda(w);}}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let v='',ob=0,x=0,p=0,go=0,mi=0;return w=>{const o=w.r[i];q.x=0;q.aP=false;const id=w.n+'-'+w.q;if(v!==id){v=id;ob=r()<.4+.4*b?1:2;const h=R.H[Math.floor(r()*3)],e=1.15-b;x=ob===1?(r()-.5)*e*1.9:h[0]+(r()-.5)*e*1.3;p=(ob===1?R.M:h[1])+(r()-.5)*.36*e;go=r()<.4?.5+r()*2.4:99;mi=.7+r()*.9;}
        if(w.k!==i){if(w.pt>go&&w.ph!=='ver'){q.aP=true;go=99;}return q;}if(w.ph!=='apunta')return q;const m=boca(w,w.time+R.F),X=ob===1?m.x+x:x;q.x=clamp((X-o.tx)*3,-1,1);if(w.pt>mi&&Math.abs(X-o.tx)<.25&&Math.abs(pot(w)-p)<.03&&(ob===2||m.a>.5||w.pt>4))q.aP=true;return q;};}
    return{DEF,PAR,R,pot,boca,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.bo+(o.bo===1?' en la boca, ':' en la boca, ')+o.hu+(o.hu===1?' en hueco':' en huecos'))};
  })();

  /* ===== 31. Sillas musicales ===== */
  S.sillas=(()=>{
    const DEF={min:3,max:7.5},PAR=[['min','Música: mínimo',1.5,6,.5,' s'],['max','Música: máximo',4,14,.5,' s']],R={v:4.8,ac:13,X:6.4,Z0:-5.4,Z1:5.4,dv:9.5,dcd:1.2,hit:6.5,ri:3,rs:1.75};
    function ronda(w){const L=alive(w),n=Math.max(1,L.length-1);w.n++;w.ph='musica';w.pt=0;w.tm=lerp(w.P.min,w.P.max,w.rng());w.o=Array.from({length:n},(_,i)=>{const a=i/n*6.283+w.n*.5;return{id:i,x:Math.sin(a)*(n>1?R.rs:0),z:Math.cos(a)*(n>1?R.rs:0),q:-1};});for(const o of w.r)o.si=-1;w.fx.push({k:'ronda',n});}
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],n:0,r:gente(n,i=>({x:Math.sin(i/n*6.28)*4,z:Math.cos(i/n*6.28)*4,si:-1,outT:0,won:0}))};vidas(w);ronda(w);w.fx=[];return w;}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;w.pt+=dt;const L=alive(w),M=L.filter(o=>o.si<0);
      if(w.ph==='musica'||w.ph==='para'){corre(w,M,ins,dt,R);
        if(w.ph==='musica'){for(const o of M){const l=Math.hypot(o.x,o.z)||.01;if(l<R.ri){const f=R.ri/l;o.x*=f;o.z*=f;if(!o.stun&&(ins[o.id]||NIL).aP){o.stun=.5;}const q=ins[o.id]||NIL;if(!o.stun&&(q.x*-o.x+ -q.y*-o.z)/l>.75&&w.pt>.8){o.ade=(o.ade||0)+dt;if(o.ade>.7){o.ade=0;o.stun=.8;o.vx=o.x/l*7;o.vz=o.z/l*7;w.fx.push({k:'adelanta',i:o.id});}}else o.ade=0;}}if(w.pt>w.tm){w.ph='para';w.pt=0;w.fx.push({k:'para'});}}
        else{for(const s of w.o)if(s.q<0){let b=null,bd=.72;for(const o of M){if(o.stun||o.si>=0)continue;const d=Math.hypot(o.x-s.x,o.z-s.z);if(d<bd){bd=d;b=o;}}if(b){s.q=b.id;b.si=s.id;b.x=s.x;b.z=s.z;b.vx=b.vz=0;b.won++;w.fx.push({k:'sienta',i:b.id});}}
          if(w.o.every(s=>s.q>=0)||w.pt>6){for(const o of alive(w))if(o.si<0){if(o.vid>1){o.vid--;w.fx.push({k:'vida',i:o.id});}else{o.out=true;o.outT=w.time;w.fx.push({k:'out',i:o.id});}}w.ph='ver';w.pt=0;}}}
      else if(w.pt>1.5){if(alive(w).length<=(pr(w).length>1?1:0))w.over=true;else ronda(w);}}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let n=-1,re=0,la=1;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(o.out||o.si>=0)return q;if(n!==w.n){n=w.n;re=.12+r()*(.55-.35*b);la=1;}if(w.ph==='musica'){const a=Math.atan2(o.x,o.z)+.35*la,R0=3.35+(i%3)*.2;va(q,o,Math.sin(a)*R0,Math.cos(a)*R0,3);}else if(w.ph==='para'&&w.pt>re){let B=null,bd=99;for(const s of w.o)if(s.q<0){const d=Math.hypot(s.x-o.x,s.z-o.z);if(d<bd){bd=d;B=s;}}if(B){va(q,o,B.x,B.z,4);if(bd<2.4&&r()<.02+.03*b)q.aP=true;}}return q;};}
    return{DEF,PAR,R,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>o.out?o.outT:1e4,o=>o.out?'Se sentó '+o.won+(o.won===1?' vez':' veces'):'Se quedó con la última silla')};
  })();

  /* ===== 32. Carritos chocones ===== */
  S.choques=(()=>{
    const DEF={T:55,emp:1,vector:1},PAR=[['T','Tiempo máximo',25,90,5,' s'],['emp','Fuerza del choque',.5,2,.1],['vector','Vector maneja',0,1,1,'']],R={v:6.4,R0:6.6,R1:2.9};
    const radio=(w,t=w.time)=>lerp(R.R0,R.R1,clamp((t-8)/(w.P.T-16),0,1));
    function make(seed,P,n){const w={P,rng:rng(seed),time:0,over:false,fx:[],v:null,r:gente(n,i=>({x:Math.sin(i/n*6.28)*4.4,z:Math.cos(i/n*6.28)*4.4,a:Math.atan2(-Math.sin(i/n*6.28),-Math.cos(i/n*6.28)),tu:0,cd:0,ult:-1,sac:0,outT:0}))};vidas(w);return w;}
    function choca(w,a,b,ma,mb){let x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)||.01;if(l>1.25)return;x/=l;z/=l;const m=(1.25-l)/2;a.x-=x*m;a.z-=z*m;b.x+=x*m;b.z+=z*m;const va0=a.vx*x+a.vz*z,vb0=b.vx*x+b.vz*z,rel=va0-vb0;if(rel<=0)return;const J=(1.15*rel+1.6)*w.P.emp,ka=(b.tu>0?1.5:1)*mb/(ma+mb),kb=(a.tu>0?1.5:1)*ma/(ma+mb);a.vx-=x*J*ka;a.vz-=z*J*ka;b.vx+=x*J*kb;b.vz+=z*J*kb;if(a.id!==undefined&&b.id!==undefined){if(va0>-vb0)b.ult=a.id;else a.ult=b.id;}w.fx.push({k:'choca',i:a.id??-1,j:b.id??-1,x:(a.x+b.x)/2,z:(a.z+b.z)/2,f:rel});}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const L=alive(w),rr=radio(w);
      for(const o of L){const q=ins[o.id]||NIL;let x=q.x,z=-q.y,l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}o.cd=Math.max(0,o.cd-dt);o.tu=Math.max(0,o.tu-dt);if(q.aP&&!o.cd){o.cd=2;o.tu=.45;o.vx+=Math.sin(o.a)*5.4;o.vz+=Math.cos(o.a)*5.4;w.fx.push({k:'turbo',i:o.id});}const k=1-Math.exp(-(l>.2?1.9:1.1)*dt);o.vx+=(x*R.v-o.vx)*k;o.vz+=(z*R.v-o.vz)*k;o.x+=o.vx*dt;o.z+=o.vz*dt;if(l>.25){let d=Math.atan2(x,z)-o.a;d=Math.atan2(Math.sin(d),Math.cos(d));o.a+=d*Math.min(1,dt*7);}}
      if(w.P.vector&&!w.v&&w.time>9){w.v={x:0,z:0,vx:0,vz:0,a:0};w.fx.push({k:'vector'});}const v=w.v;if(v){let B=null,bd=99;for(const o of L){const d=Math.hypot(o.x-v.x,o.z-v.z);if(d<bd){bd=d;B=o;}}const tx=B&&Math.sin(w.time*.8)>-.5?B.x:0,tz=B&&Math.sin(w.time*.8)>-.5?B.z:0,x=tx-v.x,z=tz-v.z,l=Math.hypot(x,z)||1,k=1-Math.exp(-1.1*dt);v.vx+=(x/l*4.6-v.vx)*k;v.vz+=(z/l*4.6-v.vz)*k;v.x+=v.vx*dt;v.z+=v.vz*dt;const lv=Math.hypot(v.x,v.z);if(lv>rr-.7){v.x*=(rr-.7)/lv;v.z*=(rr-.7)/lv;}v.a=Math.atan2(v.vx,v.vz);for(const o of L)choca(w,v,o,2.2,1);}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)choca(w,L[i],L[j],1,1);
      for(const o of L)if(Math.hypot(o.x,o.z)>rr+.35){const a=o.ult>=0?w.r[o.ult]:null;if(a&&a!==o){a.sac++;}if(o.vid>1){o.vid--;o.x=o.z=0;o.vx=o.vz=0;o.ult=-1;w.fx.push({k:'vida',i:o.id});}else{o.out=true;o.outT=w.time;w.fx.push({k:'out',i:o.id,x:o.x,z:o.z});}}
      if(alive(w).length<=(pr(w).length>1?1:0)||w.time>w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let re=0,t=-1;return w=>{const o=w.r[i];q.x=q.y=0;q.aP=false;if(o.out)return q;const l=Math.hypot(o.x,o.z),rr=radio(w);if(l>rr-1.15-.5*b&&(o.x*o.vx+o.z*o.vz)>-1){va(q,o,0,0,3);return q;}if(w.time>re){re=w.time+.4+r()*1.2;let bd=99;t=-1;for(const p of alive(w))if(p!==o){const d=Math.hypot(p.x-o.x,p.z-o.z)-Math.hypot(p.x,p.z)*.6*b+r()*2;if(d<bd){bd=d;t=p.id;}}}const p=w.r[t];if(!p||p.out)return q;va(q,o,p.x+p.vx*.25*b,p.z+p.vz*.25*b,3);const d=Math.hypot(p.x-o.x,p.z-o.z);if(!o.cd&&d<2.6&&Math.hypot(p.x,p.z)>l*.8&&r()<.03+.05*b)q.aP=true;return q;};}
    return{DEF,PAR,R,radio,DT:1/60,make,step,bot,rank:w=>puesto(w,o=>o.out?o.outT:1e4+o.sac-Math.hypot(o.x,o.z)*.1,o=>(o.out?'Aguantó '+o.outT.toFixed(0)+' s':'Se quedó en la pista')+(o.sac?', sacó a '+o.sac:''))};
  })();
  /* ===== 33. Básquet: cada uno en su aro; mantén, suelta en verde ===== */
  S.basket=(()=>{
    const DEF={T:42,vector:1,verde:1},PAR=[['T','Duración',20,80,2,' s'],['vector','Cuánto estorba Vector',0,2,.1],['verde','Tamaño de lo verde',.6,1.6,.05]],R={F:.85,carga:.95,cd:.35};
    const meta=o=>.6+o.d*.1,anc=(w,o)=>(.13-.016*o.d)*w.P.verde;
    const tapa=(w,i)=>w.v&&w.v.i===i&&w.v.t>.55&&w.v.t<2.1;
    function make(seed,P,n){return{P,rng:rng(seed),time:0,over:false,fx:[],o:[],nid:0,sv:4,v:null,r:gente(n,()=>({ch:0,cg:0,cd:0,d:0,ra:0,me:0,tt:0,bl:0,mej:0}))};}
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const L=pr(w);
      if(w.v){w.v.t+=dt;if(w.v.t>2.5){w.v=null;w.sv=w.time+(1.2+w.rng()*2.2)/Math.max(.1,w.P.vector);}}else if(w.P.vector&&w.time>w.sv){const M=[...L].sort((a,b)=>b.score-a.score),o=w.rng()<.4?M[0]:M[Math.floor(w.rng()*M.length)];w.v={i:o.id,t:0};w.fx.push({k:'vector',i:o.id});}
      for(const o of L){const q=ins[o.id]||NIL;o.cd=Math.max(0,o.cd-dt);
        if(!o.cg){if(q.aP&&!o.cd&&w.time<w.P.T-R.F){o.cg=1;o.ch=0;w.fx.push({k:'carga',i:o.id});}}
        else{o.ch+=dt/R.carga;if(!q.a&&o.ch>.06||o.ch>=1.15){const e=o.ch-meta(o),a=anc(w,o),bl=tapa(w,o.id),pf=Math.abs(e)<a*.38,en=Math.abs(e)<a;o.cg=0;o.cd=R.cd;o.tt++;const re=bl&&!pf?'tapa':pf?'limpia':en?'entra':e<0?'corto':'largo';w.o.push({id:w.nid++,i:o.id,t:0,r:re,d:o.d});w.fx.push({k:'tira',i:o.id});if(bl&&!pf)o.bl++;}}}
      for(const e of w.o){e.t+=dt;if(e.t>=R.F&&!e.ya){e.ya=1;const o=w.r[e.i];let p=0;if(e.r==='limpia'||e.r==='entra'){o.ra++;o.me++;o.mej=Math.max(o.mej,o.ra);p=(e.d>=2?3:2)+(e.r==='limpia'?1:0);if(o.ra>=3)p*=2;o.d=(o.d+1)%4;}else{o.ra=0;}o.score+=p*5;w.fx.push({k:'cae',i:e.i,r:e.r,p:p*5,ra:o.ra});}}
      w.o=w.o.filter(e=>e.t<R.F+.6);if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let sg=.5+r(),er=0,on=0;return w=>{const o=w.r[i];q.a=q.aP=false;if(!o.cg){if(on){on=0;sg=w.time+.35+r()*(1.1-.6*b);}if(w.time>sg&&!o.cd&&(!tapa(w,i)||r()<.01)){q.a=q.aP=true;on=1;er=(r()+r()-1)*(.42-.24*b);sg=w.time+.4;}}else q.a=o.ch<meta(o)+er-.01;return q;};}
    return{DEF,PAR,R,meta,anc,tapa,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.me+' de '+o.tt+' tiros'+(o.mej>2?', racha de '+o.mej:''))};
  })();

  /* ===== 34. Tiroteo de pintura ===== */
  S.tiros=(()=>{
    /* primera persona. Entrada: x,y se mueven según a dónde miras; ax = giro, ay = altura de la mirada; a dispara, bP salta, pose 0 recarga; as = ayuda de puntería */
    const DEF={T:80,vida:4,vector:1},PAR=[['T','Duración',30,180,5,' s'],['vida','Manchas para caer',1,8,1,''],['vector','Vector armado',0,1,1]],R={X:13,Z0:-10,Z1:10,v:5.4,ac:13,vb:30,al:1.3,cd:.15,bal:14,rec:1.25,rad:.45,ojo:1.55,salto:5.6,g:15};
    /* cajas: x, z, medio ancho, medio fondo, alto */
    const MAPA=[[[0,0,2.2,.5,2.5],[0,0,.5,2.2,2.5],[-6,-4,1.6,.5,1.1],[6,4,1.6,.5,1.1],[-6,4,.5,1.6,2.5],[6,-4,.5,1.6,2.5],[-10,0,.6,1.4,1.1],[10,0,.6,1.4,1.1],[0,-6.6,1.2,.6,1.1],[0,6.6,1.2,.6,1.1],[-9.6,-7,1.3,.5,2.5],[9.6,7,1.3,.5,2.5]],
      [[-3.6,0,.5,3,2.5],[3.6,0,.5,3,2.5],[0,0,.8,.8,1.1],[0,-5.6,2.4,.5,1.1],[0,5.6,2.4,.5,1.1],[-8,-4,1.4,.5,2.5],[8,4,1.4,.5,2.5],[-8.4,3.6,.6,1.3,1.1],[8.4,-3.6,.6,1.3,1.1],[-4.6,-7.6,.6,1,2.5],[4.6,7.6,.6,1,2.5]],
      [[-2.6,-2.6,1.5,.5,2.5],[2.6,2.6,1.5,.5,2.5],[-2.6,2.8,.5,1.4,1.1],[2.6,-2.8,.5,1.4,1.1],[-7.4,0,.5,2.4,2.5],[7.4,0,.5,2.4,2.5],[-6.6,-6.4,1.5,.6,1.1],[6.6,6.4,1.5,.6,1.1],[0,-7.6,.6,1,2.5],[0,7.6,.6,1,2.5],[0,0,.6,.6,1.1]]];
    const SAL=[[-11.5,-8.6],[11.5,8.6],[11.5,-8.6],[-11.5,8.6],[-3,-8.8],[3,8.8]];
    const choca=(c,x,z,m,y=0)=>c.some(b=>y<b[4]&&Math.abs(x-b[0])<b[2]+m&&Math.abs(z-b[1])<b[3]+m);
    /* ¿hay paso? alto=1 mira solo muros altos (se ve por encima de las cajas bajas) */
    const libre=(c,x,z,X,Z,m=.08,y=0)=>{const n=Math.ceil(Math.hypot(X-x,Z-z)/.35);for(let i=1;i<n;i++)if(choca(c,x+(X-x)*i/n,z+(Z-z)*i/n,m,y))return false;return true;};
    const saca=(c,o,m=R.rad)=>{for(const b of c){const x=o.x-b[0],z=o.z-b[1],a=b[2]+m-Math.abs(x),d=b[3]+m-Math.abs(z);if(a>0&&d>0){if(a<d)o.x+=(x<0?-1:1)*a;else o.z+=(z<0?-1:1)*d;}}},dif=a=>Math.atan2(Math.sin(a),Math.cos(a));
    function make(seed,P,n){const r=rng(seed),S0=baraja([0,1,2,3,4],r);return{P,rng:r,time:0,over:false,fx:[],o:[],nid:0,c:MAPA[Math.floor(r()*3)],v:null,sv:20,p:null,sp:9,r:gente(n,i=>{const s=SAL[S0[i%5]];return{x:s[0],z:s[1],y:0,vy:0,a:Math.atan2(-s[0],-s[1]),p:0,hp:P.vida,cd:.6,ba:R.bal,re:0,mu:0,inm:1.5,tri:0,ko:0,cai:0,vec:0,por:-2};})};}
    const vivos=w=>pr(w).filter(o=>!o.mu);
    const bala=(w,i,x,y,z,a,p)=>{w.o.push({id:w.nid++,i,x:+(x+Math.sin(a)*.35).toFixed(2),y:+y.toFixed(2),z:+(z+Math.cos(a)*.35).toFixed(2),a:+a.toFixed(3),p:+p.toFixed(3),t:+w.time.toFixed(3)});};
    const pos=(e,t)=>{const u=Math.max(0,t-e.t),h=Math.cos(e.p)*R.vb*u;return[e.x+Math.sin(e.a)*h,e.y+Math.sin(e.p)*R.vb*u-1.6*u*u,e.z+Math.cos(e.a)*h];};
    const apunta=(o,e,h=1.05)=>{const x=e.x-o.x,z=e.z-o.z,l=Math.hypot(x,z);return[Math.atan2(x,z),Math.atan2((e.y||0)+h-(o.y||0)-R.ojo+.12+l*l*.0018,l),l];};
    function step(w,ins,dt){w.fx.length=0;w.time+=dt;const r=w.rng,L=vivos(w);
      const mv=ins.map((q,i)=>{const o=w.r[i];if(!q||!o)return NIL;const s=Math.sin(o.a),c=Math.cos(o.a);return{...NIL,x:s*q.y-c*q.x,y:-(c*q.y+s*q.x)};});corre(w,L,mv,dt,R);
      for(const o of pr(w)){const q=ins[o.id]||NIL;o.inm=Math.max(0,o.inm-dt);o.cd=Math.max(0,o.cd-dt);o.tri=Math.max(0,o.tri-dt);
        if(o.mu){o.mu-=dt;if(o.mu<=0){o.mu=0;let s=SAL[0],d=-1;for(const p of SAL){const m=Math.min(...L.map(e=>Math.hypot(e.x-p[0],e.z-p[1])),99)+r();if(m>d){d=m;s=p;}}o.x=s[0];o.z=s[1];o.y=o.vy=0;o.a=Math.atan2(-s[0],-s[1]);o.vx=o.vz=0;o.hp=w.P.vida;o.ba=R.bal;o.re=0;o.inm=1.6;w.fx.push({k:'vuelve',i:o.id});}continue;}
        saca(w.c,o);o.a=dif(q.ax);o.p=clamp(q.ay,-1.2,1.2);
        if(q.bP&&!o.y){o.vy=R.salto;w.fx.push({k:'jump',i:o.id});}if(o.vy||o.y){o.vy-=R.g*dt;o.y=Math.max(0,o.y+o.vy*dt);if(!o.y)o.vy=0;}
        if(o.re){o.re-=dt;if(o.re<=0){o.re=0;o.ba=R.bal;}}else if(o.ba<=0||q.pose===0&&o.ba<R.bal){o.re=R.rec;w.fx.push({k:'recarga',i:o.id});}
        else if(q.a&&!o.cd){o.cd=R.cd;o.ba--;let a=o.a,p=o.p;if(q.as>.05){let m=null,d=q.as*.55;const E=L.filter(e=>e!==o&&!e.mu&&!e.inm);if(w.v)E.push(w.v);for(const e of E){const[A,B,l]=apunta(o,e);const k=Math.hypot(dif(A-a),(B-p)*.7);if(k<d&&l<22&&libre(w.c,o.x,o.z,e.x,e.z,.05,1.3)){d=k;m=[A,B];}}if(m)[a,p]=m;}
          const co=.012+Math.min(.03,Math.hypot(o.vx,o.vz)*.004)+(o.y?.03:0);for(const d of o.tri?[-.07,0,.07]:[0])bala(w,o.id,o.x,o.y+R.ojo-.12,o.z,a+d+(r()-.5)*2*co,p+(r()-.5)*2*co);w.fx.push({k:'tiro',i:o.id});}
        if(w.p&&Math.hypot(o.x-w.p.x,o.z-w.p.z)<.95){w.p=null;w.sp=w.time+11;o.tri=7;o.ba=R.bal;o.re=0;w.fx.push({k:'poder',i:o.id});}}
      if(!w.p&&w.time>w.sp&&w.time<w.P.T-6){let x,z,n=0;do{x=(r()*2-1)*9;z=(r()*2-1)*7;}while(choca(w.c,x,z,.8)&&++n<30);w.p={x,z};w.fx.push({k:'cajita'});}
      if(!w.v&&w.P.vector&&w.time>w.sv&&w.time<w.P.T-12){w.v={x:0,z:-9,y:0,hp:12,cd:1.6,a:0,vx:0,vz:0,wx:0,wz:0,t:0};if(choca(w.c,0,-9,.7))w.v.x=2.2;w.fx.push({k:'vector'});}
      const v=w.v;if(v){v.t-=dt;if(v.t<=0){v.t=1.4+r()*1.6;let n=0;do{v.wx=(r()*2-1)*10;v.wz=(r()*2-1)*7.5;}while((choca(w.c,v.wx,v.wz,.7)||!libre(w.c,v.x,v.z,v.wx,v.wz,.5))&&++n<30);}const x=v.wx-v.x,z=v.wz-v.z,l=Math.hypot(x,z)||1;v.vx=l>.3?x/l*2.8:0;v.vz=l>.3?z/l*2.8:0;v.x=clamp(v.x+v.vx*dt,-R.X,R.X);v.z=clamp(v.z+v.vz*dt,R.Z0,R.Z1);saca(w.c,v,.6);let e=null,d=14;for(const o of vivos(w)){const m=Math.hypot(o.x-v.x,o.z-v.z);if(m<d&&!o.inm&&libre(w.c,v.x,v.z,o.x,o.z,.08,1.3)){d=m;e=o;}}if(e)v.a=Math.atan2(e.x-v.x,e.z-v.z);else if(l>.3)v.a=Math.atan2(x,z);v.cd-=dt;if(e&&v.cd<=0){v.cd=1.3;const B=apunta(v,e);for(const k of[-.12,0,.12])bala(w,-1,v.x,R.ojo-.12,v.z,B[0]+k+(r()-.5)*.08,B[1]);w.fx.push({k:'tiro',i:-1});}}
      for(const e of w.o){const[x,y,z]=pos(e,w.time);if(w.time-e.t>R.al||Math.abs(x)>R.X+.8||z<R.Z0-.8||z>R.Z1+.8){e.ya=1;if(y<1.6&&y>0)w.fx.push({k:'mancha',i:e.i,x,y,z,m:1});continue;}if(y<=.03){e.ya=1;w.fx.push({k:'mancha',i:e.i,x,y:.03,z,m:0});continue;}if(choca(w.c,x,z,.02,y)){e.ya=1;const[X,,Z]=pos(e,w.time-dt);w.fx.push({k:'mancha',i:e.i,x:X,y,z:Z,m:1,a:e.a});continue;}
        if(w.v&&e.i>=0&&Math.hypot(v.x-x,v.z-z)<.7&&y<2.5){e.ya=1;const ca=y>1.7;v.hp-=ca?2:1;w.fx.push({k:'daV',i:e.i,x,y,z,ca});if(v.hp<=0){const o=w.r[e.i];o.score+=25;o.vec++;w.fx.push({k:'caeV',i:e.i,x:v.x,z:v.z});w.v=null;w.sv=w.time+18;}continue;}
        for(const o of L){if(o.id===e.i||o.mu||o.inm||y<o.y||y>o.y+1.95||Math.hypot(o.x-x,o.z-z)>.5)continue;e.ya=1;const ca=y>o.y+1.3?1:0;o.hp-=ca?2:1;o.por=e.i;w.fx.push({k:'toca',i:o.id,j:e.i,x,y,z,a:e.a,ca});if(o.hp<=0){o.hp=0;o.mu=2.6;o.cai++;if(e.i>=0){const a=w.r[e.i];a.score+=10;a.ko++;}w.fx.push({k:'cae',i:o.id,j:e.i,x:o.x,z:o.z,ca});}break;}}
      w.o=w.o.filter(e=>!e.ya);if(w.time>=w.P.T)w.over=true;}
    function bot(seed,skill,i){const r=rng(seed),q=mk(),b=ruido(r,skill);let wx=0,wz=0,t=0,te=0,er=0,ep=0,px=0,pz=0,ya=null,pi=0,ve0=0,raf=0,lt=0;return w=>{const o=w.r[i],dt=1/60;q.a=q.bP=false;q.pose=-1;q.x=q.y=0;q.as=0;if(ya===null||o.mu){ya=o.a;pi=0;q.ax=ya;q.ay=0;t=0;return q;}t-=dt;te-=dt;raf-=dt;if(te<=0){te=.3+r()*.25;er=(r()+r()-1)*(.24-.17*b);ep=(r()+r()-1)*(.13-.08*b);if(Math.hypot(o.x-px,o.z-pz)<.4&&w.time>1)t=0;px=o.x;pz=o.z;}
        let e=null,d=1e9;const L=vivos(w).filter(p=>p!==o&&!p.inm);if(w.v)L.push(w.v);for(const p of L){const m=Math.hypot(p.x-o.x,p.z-o.z)*(libre(w.c,o.x,o.z,p.x,p.z,.08,1.3)?1:2.2);if(m<d){d=m;e=p;}}
        const ve=e&&d<16&&libre(w.c,o.x,o.z,e.x,e.z,.08,1.3);ve0=ve?ve0+dt:0;
        if(t<=0){t=.8+r()*1.3;let n=0;do{const g=e?ve?(d>7?.35:0):.6:0;wx=clamp(lerp(o.x+(r()*2-1)*7,e?e.x:0,g),-R.X+.6,R.X-.6);wz=clamp(lerp(o.z+(r()*2-1)*6,e?e.z:0,g),R.Z0+.6,R.Z1-.6);}while((choca(w.c,wx,wz,.6)||!libre(w.c,o.x,o.z,wx,wz,.42))&&++n<16);if(w.p&&r()<.5&&libre(w.c,o.x,o.z,w.p.x,w.p.z,.42)){wx=w.p.x;wz=w.p.z;}}
        let A,B=0;if(ve){const u=d/R.vb*b,[a0,b0]=apunta(o,{x:e.x+(e.vx||0)*u,y:e.y||0,z:e.z+(e.vz||0)*u});A=a0+er;B=b0+ep;}else A=Math.atan2(wx-o.x,wz-o.z);
        const g=dif(A-ya),m=(3+4.5*b)*dt;ya+=clamp(g*.2,-m,m);pi+=(B-pi)*.15;q.ax=dif(ya);q.ay=pi;
        const X=wx-o.x,Z=wz-o.z,l=Math.hypot(X,Z);if(l>.35){const s=Math.sin(ya),c=Math.cos(ya);q.y=(X*s+Z*c)/l;q.x=(-X*c+Z*s)/l;}
        if(ve&&ve0>.28+.3*(1-b)&&Math.abs(g)<.16){if(raf<-.45+.25*b)raf=.3+r()*.5;q.a=raf>0;}else if(!ve&&o.ba<5&&!o.re)q.pose=0;if(ve&&r()<.004)q.bP=true;return q;};}
    return{DEF,PAR,R,pos,choca,libre,apunta,dif,DT:1/60,make,step,bot,rank:w=>orden(w,null,o=>o.ko+(o.ko===1?' manchado':' manchados')+(o.vec?' y a Vector':'')+', cayó '+o.cai+(o.cai===1?' vez':' veces'))};
  })();

  S.NUEVOS4=['pisos','cerro','frutas','bolos','tenis','sapo','sillas','choques','basket','tiros'];
})();
