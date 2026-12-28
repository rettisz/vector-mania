/* LO VISUAL DE: rappis, selfie, formas y cohete. Mismo contrato que juegos.js */

/* ===== Carrera de rappis ===== */
VM.games.rappi=(()=>{
  const N=70,D0=-16,DS=2,Z0=8,pts=Array.from({length:N},()=>({x:0,z:0,h:0})),S=Sims.rappi;let road,side,houses,dash,P,obs,arch,ring,sd=0,cx=0,ord=[],walk=[];
  const curv=d=>(Math.sin(d*.023+sd)+Math.sin(d*.011+sd*2))*.0085;
  const at=(d,off,o,y)=>{const f=clamp((d-D0)/DS,0,N-1.001),i=f|0,k=f-i,a=pts[i],b=pts[i+1],h=a.h+(b.h-a.h)*k;o.position.set(a.x+(b.x-a.x)*k+Math.cos(h)*off,y??o.position.y,a.z+(b.z-a.z)*k+Math.sin(h)*off);o.rotation.y=-h;return h;};
  const moto=(p,c)=>{const g=new THREE.Group();for(const z of[-.62,.62]){const w=cyl(g,'#1a1414',0,.3,z,.3,.14,16);w.rotation.z=Math.PI/2;const q=cyl(g,'#b9bcbe',0,.3,z,.13,.16,10);q.rotation.z=Math.PI/2;}box(g,c,0,.55,0,.26,.26,1);box(g,'#1a1414',0,.72,.15,.3,.1,.62);tube(g,'#6e6a66',v3(0,.35,-.62),v3(0,1.05,-.42),.04);tube(g,'#6e6a66',v3(-.36,1.05,-.4),v3(.36,1.05,-.4),.035);sph(g,flat('#fff2c4'),0,.85,-.6,.09,8);p.g.add(g);p.m=g;
    p.bx=new THREE.Group();box(p.bx,c,0,0,0,.62,.62,.5);box(p.bx,'#fff6e0',0,.02,.26,.4,.3,.02);p.g.add(p.bx);};
  return {name:'Carrera de rappis',desc:'Llega primero con el pedido entero. El turbo te hace ganar, pero la mochila se tambalea: si te pasas o chocas mucho, se cae y pierdes tiempo.',
    ctl:{move:'Manejar',axis:'x',a:'Turbo'},engine:2,
    build(root){
      const ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
      [side,road]=['#a5a19a','#5b5a58'].map(c=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*4),2));g.setIndex(ix);const m=mesh(root,g,flat(c));m.frustumCulled=false;g.m=m;return g;});
      houses=[];for(let i=0;i<17;i++)for(const s of[-1,1]){const g=new THREE.Group(),b=box(g,COL[0],0,0,0,5,1,7.6),q=[];for(let k=0;k<4;k++)q.push(box(g,'#3d4348',-s*2.52,0,(k%2?1:-1)*1.8,.08,1.2,1.3));const aw=box(g,'#b8322b',-s*2.9,2.5,0,.9,.12,3.4);root.add(g);houses.push({g,b,q,aw,i,s});}
      dash=Array.from({length:26},()=>box(root,flat('#e4dcc0'),0,.03,0,.18,.02,1.6));
      obs=[14,10,8,3].map((n,k)=>Array.from({length:n},()=>{const g=new THREE.Group();
        if(k===0){box(g,'#1a1414',0,.05,0,.62,.08,.62);mesh(g,new THREE.ConeGeometry(.27,.85,12),'#f07a1a',0,.5,0);cyl(g,'#ffffff',0,.5,0,.18,.16,12,.13);}
        if(k===1){const m=mesh(g,new THREE.CircleGeometry(.85,9),flat('#2b2827'),0,.035,0);m.rotation.x=-Math.PI/2;const r=mesh(g,new THREE.RingGeometry(.8,.98,9),flat('#77726c'),0,.04,0);r.rotation.x=-Math.PI/2;}
        if(k===2){g.dog=new THREE.Group();const c='#b98a55';box(g.dog,c,0,.5,0,.85,.36,.34);sph(g.dog,c,.52,.78,0,.24,10);box(g.dog,'#1a1414',.76,.74,0,.1,.08,.1);for(const[x,z]of[[-.3,-.1],[-.3,.1],[.3,-.1],[.3,.1]])box(g.dog,c,x,.2,z,.1,.4,.1);const t=box(g.dog,c,-.52,.78,0,.08,.4,.08);t.rotation.z=.6;for(const z of[-.14,.14])box(g.dog,'#7a5632',.46,.98,z,.1,.18,.08);g.add(g.dog);}
        if(k===3){box(g,'#e8ddc3',0,1.45,0,2.1,1.9,4.7);box(g,'#b8322b',0,.85,0,2.14,.3,4.74);box(g,'#3d4348',0,1.85,2.36,1.7,.75,.06);for(const x of[-.75,.75])sph(g,flat('#e8261f'),x,1,2.38,.12,8);for(const x of[-1,1])for(const z of[-1.5,1.5]){const w=cyl(g,'#1a1414',x,.4,z,.4,.26,14);w.rotation.z=Math.PI/2;}}
        g.visible=false;root.add(g);return g;}));
      arch=new THREE.Group();for(const x of[-5,5])box(arch,'#d50302',x,2.6,0,.4,5.2,.4);box(arch,'#d50302',0,5,0,10.4,1.1,.4);for(let i=0;i<20;i++)for(let j=0;j<2;j++)box(arch,(i+j)%2?'#ffffff':'#1a1414',-4.75+i*.5,.04,j*.5,.5,.02,.5);for(let i=0;i<14;i++)box(arch,i%2?'#ffffff':'#1a1414',-4.55+i*.7,5,.22,.7,.55,.04);root.add(arch);
      P=cast(root);P.forEach((p,i)=>moto(p,CAST[i][1]));ring=ringMesh();ring.scale.set(1.5,2.1,1);root.add(ring);
      this.arma=async()=>{const [c,e,k,ba,cs,de,asf,ver]=await Promise.all([kit('rappis'),kit('edificios'),kit('calle'),kit('vector_barrio'),kit('vector_casero'),kit('vector_deportivo'),texa('asfalto'),texa('vereda')]);
        road.m.material=new THREE.MeshBasicMaterial({map:asf,color:'#e6e2da',side:THREE.DoubleSide});side.m.material=new THREE.MeshBasicMaterial({map:ver,color:'#d8d4cc',side:THREE.DoubleSide});
        for(const o of houses){borra(o.g);o.v=[1,2,3,4,5,6].map(i=>pon(o.g,e['Edificio_'+i],0,-.03,0,-o.s*Math.PI/2));}
        obs.forEach((L,t)=>L.forEach(g=>{borra(g);if(t===0)pon(g,c.Cono);if(t===1)pon(g,c.Bache,0,.03,0,0,1.08);if(t===3)pon(g,c.Combi_Trafico);if(t===2){const b=new THREE.Group();b.rotation.y=Math.PI/2;g.dog.add(b);pon(b,c.Perro_Cuerpo);g.pat=[[-.14,.3],[.14,.3],[-.14,-.3],[.14,-.3]].map(([x,z])=>pon(b,c.Perro_Pata,x,.39,z));}}));
        borra([...arch.children.slice(0,3),...arch.children.slice(43)]);pon(arch,c.Arco_Meta);
        P.forEach((p,i)=>{borra(p.m,p.bx);pon(p.m,c.Moto);propio(pon(p.m,c.Moto_Pintura),m=>m.color.set(CAST[i][1]).multiplyScalar(1.5));propio(pon(p.bx,c.Mochila),m=>m.color.set(CAST[i][1]).multiplyScalar(1.5));});
        walk=Array.from({length:14},(_,i)=>{const g=new THREE.Group(),s=i%2?1:-1,ry=-s*Math.PI/2;g.s=s;root.add(g);const t=i%7;if(t%2===0){pon(g,k.Poste_Cables,-s*1.2,0,2);}
          if(t===0){pon(g,k.Puesto_Ambulante,s*.5,0,0,ry);pon(g,cs.Vector_Casero,s,0,-1.7,ry);}if(t===1)pon(g,ba.Vector_Barrio,0,0,0,ry);if(t===2)pon(g,c.Mototaxi,-s*.5,0,-1.5,.1*s);if(t===3){pon(g,k.Basura_Bolsas,s*.5,0,0,1);pon(g,k.Perro_Echado,0,0,1.5,2);}if(t===4)pon(g,de.Vector_Deportivo,0,0,0,ry-.4);if(t===5)pon(g,k.Puesto_Ambulante,s*.6,0,0,ry);if(t===6){pon(g,ba.Vector_Barrio,0,0,-.6,ry+.6);pon(g,de.Vector_Deportivo,0,0,.7,ry-.6);}return g;});};
    },
    start(w){sd=(w.ob[0]?w.ob[0].d*7:1)%6;cx=0;ord=[];ring.material.color.set(CAST[cfg.who][1]);P.forEach(p=>{p.reset();p.lean=0;p.bt=0;});},
    draw(w,dt,T){
      const me=w.r[cfg.who],a=innerWidth/innerHeight,tall=a<.8;cam.clearViewOffset();cam.aspect=a;cam.fov=tall?66:52;cam.updateProjectionMatrix();cx+=(me.x*.62-cx)*Math.min(1,dt*6);
      const boost=me.tb&&!me.fall?1:0,D=me.d;pts[Z0].x=pts[Z0].z=pts[Z0].h=0;
      for(let i=Z0+1;i<N;i++){const p=pts[i-1],h=p.h+curv(D+D0+(i-.5)*DS)*DS;pts[i].h=h;pts[i].x=p.x+Math.sin(h)*DS;pts[i].z=p.z-Math.cos(h)*DS;}for(let i=Z0-1;i>=0;i--){const p=pts[i+1],h=p.h-curv(D+D0+(i+.5)*DS)*DS;pts[i].h=h;pts[i].x=p.x-Math.sin(h)*DS;pts[i].z=p.z+Math.cos(h)*DS;}
      for(const[g,hw,y]of[[side,10,-.03],[road,5,0]]){const q=g.attributes.position.array;for(let i=0;i<N;i++){const p=pts[i],c=Math.cos(p.h)*hw,s=Math.sin(p.h)*hw;q.set([p.x-c,y,p.z-s,p.x+c,y,p.z+s],i*6);}g.attributes.position.needsUpdate=true;
        const uv=g.attributes.uv.array,L=hw===10?3.4:5,o=(D+D0)%(L*8);for(let i=0;i<N;i++)uv.set([-hw/L,(o+i*DS)/L,hw/L,(o+i*DS)/L],i*4);g.attributes.uv.needsUpdate=true;}
      walk.forEach((g,i)=>{const n=Math.floor((D-12)/9),k=n+((i-n)%14+14)%14;at(k*9-D+3,g.s*(g.q||7),g,0);});
      cam.position.set(cx,tall?5.2:3.9+VM.jolt*Math.sin(T*50)*.08,tall?9.6:7.4);cam.lookAt(cx*.9+pts[Z0+6].x*.5,.9,-6);cam.rotateZ(-me.vx*.004);cam.updateMatrixWorld();
      const b0=Math.floor((D-14)/8);for(const o of houses){const n=b0+((o.i-b0)%17+17)%17,k=hash(n*2+(o.s>0)+90),H=3.6+Math.floor(k*3)*2.3;at(n*8-D,o.s*11,o.g,0);o.b.scale.y=H;o.b.position.y=H/2;if(o.v){const z=(k*96|0)%6;o.v.forEach((v,j)=>v.visible=j===z);}o.b.material=mat(COL[(k*97|0)%7]);o.aw.visible=k>.45;o.aw.material=mat(k>.7?'#b8322b':'#4d5a78');o.q.forEach((q,j)=>{q.position.y=j<2?1.6:4.3;q.visible=q.position.y<H-1&&!(j<2&&o.aw.visible);});}
      dash.forEach((m,i)=>{const n=Math.floor((D-12)/5),k=n+((i-n)%26+26)%26;at(k*5-D,0,m);});
      const c=[0,0,0,0];for(const l of obs)for(const g of l)g.visible=false;for(const o of w.ob){const d=S.obd(o,w.time)-D;if(d<-9||d>112||c[o.k]>=obs[o.k].length)continue;const g=obs[o.k][c[o.k]++];g.visible=true;at(d,S.obx(o,w.time),g,0);if(o.k===2){g.dog.rotation.y=Math.cos(w.time*o.fr+o.ph)>0?0:Math.PI;g.dog.position.y=Math.abs(Math.sin(T*14))*.14;if(g.pat)g.pat.forEach((p,i)=>p.rotation.x=Math.sin(T*22+(i%3?0:3.14))*.8);}}
      const L=w.P.len-D;arch.visible=L<115&&L>-14;if(arch.visible)at(L,0,arch,0);
      P.forEach((p,i)=>{const o=w.r[i],d=o.d-D,vis=d>-10&&d<112&&!(d<-2.6&&Math.abs(o.x-me.x)<1.6);p.g.visible=vis;if(!vis){tags[i].style.display='none';return;}
        const h=at(d,o.x,p.g,0);p.lean+=((o.fall?0:-o.vx*.045)-p.lean)*Math.min(1,dt*10);p.g.rotation.set(0,-h-o.vx*.03,p.lean,'YXZ');
        if(mine(i))ring.position.set(p.g.position.x,.05,p.g.position.z);p.g.position.y=o.stun?Math.abs(Math.sin(T*30))*.12:0;p.body.position.set(0,.32,.12);p.body.rotation.set(o.tb&&!o.fall?-.32:-.08,o.fall?0:Math.PI,0);/* mira hacia adelante */p.knee=1.1;p.fist=!o.fall;for(const l of p.legs)l.rotation.x=-1.1;
        if(o.fall){p.arm(0,-.5,1.7,0);p.arm(1,.5,1.7,0);}else{p.arm(0,.34,1.05,-.4,false);p.arm(1,-.34,1.05,-.4,false);}
        const wb=o.w*o.w;if(o.fall){p.bt+=dt;const k=Math.min(1,p.bt*2.2);p.bx.position.set(1.1*k,1.4*(1-k)+.32+Math.sin(k*3.14)*.8,.6+k*.8);p.bx.rotation.set(k*5,k*3,0);}else{p.bt=0;p.bx.position.set(Math.sin(T*15+i)*.2*wb,1.42,.5);p.bx.rotation.set(0,0,Math.sin(T*15+i)*.55*wb);}
        p.face(o.fall||o.stun?1:o.w>.7?.6:0);tag(i,p.g.position.x,2.55,p.g.position.z);if(o.tb&&!o.fall&&!o.done&&Math.random()<.4)burst(p.g.position.x,.3,p.g.position.z+.9,'#d9d5cd',1,1.2,.16,1);});
    },
    hud(w){const me=w.r[cfg.who],l=S.rank(w),pos=l.findIndex(e=>mine(e.i))+1;const V=[];l.forEach((e,k)=>V[e.i]={v:(k+1)+'º'});chips(V);
      const nx=w.ob.find(b=>b.k===3&&S.obd(b,w.time)-me.d>0&&S.obd(b,w.time)-me.d<26&&Math.abs(b.x-me.x)<2);
      warn(state!=='run'?'':me.done?'¡Llegaste '+me.pos+'º!':me.fall?'¡Se cayó el pedido!':w.time<1.8?'¡A repartir!':nx?'¡Combi adelante!':'');
      bar(me.done?null:me.fall?1-me.fall/S.R.fall:1-me.w,me.fall?'out':me.w>.72?'out':me.w>.45?'low':'',me.done?'':me.fall?'Recogiendo':me.w>.72?'¡Suelta el turbo!':'Pedido firme');danger(me.done||me.fall?0:(me.w-.7)*2);
      return {k:me.d/w.P.len,info:pos+'º lugar, faltan '+Math.max(0,Math.round(w.P.len-me.d))+' m'};},
    fx(f){const m=mine(f.i),p=P[f.i].g.position;if(f.k==='hit'){if(m){VM.jolt=1;tone(f.b===2?700:170,f.b===2?420:60,.2,.24,f.b===2?'square':'triangle');rumble(200,.9);pop(['¡Cono!','¡Bache!','¡Guau!','¡La combi!'][f.b],p.x,2.6,p.z,'#f7dc85');}if(P[f.i].g.visible)burst(p.x,.6,p.z-.6,['#f07a1a','#77726c','#b98a55','#e8ddc3'][f.b],m?9:4,4);}
      if(f.k==='drop'){burst(p.x,1.4,p.z,'#f0b58a',m?14:5,4);if(m){tone(600,120,.6,.18,'sawtooth');rumble(400,1);}}if(f.k==='got'&&m)tone(500,900,.15,.12);if(f.k==='done'){tone(m?700:500,m?1400:700,.25,m?.15:.06);if(m)rumble(200,.7);}}};
})();

/* ===== Selfie con Vector ===== */
VM.games.selfie=(()=>{
  let P,vec,ring,fr,corner,camy;
  return {name:'Selfie con Vector',desc:'Métete en el cuadro y quédate quieto justo cuando suena el flash. Si te mueves sales borroso. Un codazo a tiempo arruina la foto de otro.',
    ctl:{move:'Correr',a:'Codazo'},
    build(root){
      box(root,'#b9ad98',0,-.1,0,60,.2,40);for(let i=-9;i<=9;i++)for(let j=-4;j<=3;j++)if((i+j)%2)box(root,'#c9beaa',i*1.7,.005,j*1.7,1.7,.01,1.7);
      for(let i=-6;i<=6;i++){const k=hash(i+130),h=4+k*4;box(root,COL[(k*71|0)%7],i*5,h/2,-15,4.9,h,4);for(const x of[-1.2,1.2])box(root,'#3d4348',i*5+x,2.4,-12.95,1.1,1.4,.1);}
      cyl(root,'#d9d4c7',-7,.35,-7.6,2.2,.7,24);cyl(root,'#7fb7c4',-7,.72,-7.6,1.9,.05,24);cyl(root,'#d9d4c7',-7,1.3,-7.6,.25,1.4,12);cyl(root,'#d9d4c7',-7,2,-7.6,.3,.15,20,.95);
      for(const x of[6.6,9.4]){cyl(root,'#7a5632',x,1.6,-8,.2,3.2,8);for(let k=0;k<6;k++){const l=box(root,'#5f8f4a',x+Math.cos(k)*.9,3.3,-8+Math.sin(k)*.9,1.9,.08,.4);l.rotation.y=-k;l.rotation.z=-.3;}}
      vec=person('#f1d579',{vector:true,pants:'#d9bb5a'});vec.g.position.set(0,0,-5.6);vec.g.scale.setScalar(1.6);root.add(vec.g);camy=new THREE.Group();box(camy,'#1a1414',0,0,0,.62,.4,.26);const l=cyl(camy,'#6e6a66',0,0,.2,.15,.2,16);l.rotation.x=Math.PI/2;box(camy,flat('#ffffff'),.2,.25,.02,.18,.12,.16);vec.g.add(camy);const viejo=root.children.filter(o=>o!==vec.g);
      fr=new THREE.Group();root.add(fr);const m=flat('#f3b200',{transparent:true,opacity:.3,depthWrite:false});fr.fill=mesh(fr,new THREE.PlaneGeometry(1,1),m,0,.03,0);fr.fill.rotation.x=-Math.PI/2;fr.star=mesh(fr,new THREE.CircleGeometry(.32,5),flat('#ffffff',{transparent:true,opacity:.6,depthWrite:false}),0,.04,0);fr.star.rotation.x=-Math.PI/2;
      corner=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>{const g=new THREE.Group();box(g,flat('#ffffff'),-a*.4,.06,0,.9,.06,.12);box(g,flat('#ffffff'),0,.06,-b*.4,.12,.06,.9);g.a=a;g.b=b;fr.add(g);return g;});
      P=cast(root);ring=ringMesh();root.add(ring);
      this.arma=async()=>{const [e,c,k,ba,t]=await Promise.all([kit('plaza'),kit('plaza_cosas'),kit('calle'),kit('vector_barrio'),texa('plaza')]);borra(viejo,camy);for(const n in e)pon(root,e[n]);pon(root,e.Fachada,34);pon(root,e.Fachada,-34);piso(root,t,0,0,-2,70,40,3.4,'#efeae0');pon(camy,c.Camara_Fotos);
        for(const x of[5.4,10.2])pon(root,c.Palmera,x,0,-9.8,x);for(const x of[-10.6,-3.6,3.6,12])pon(root,c.Farol,x,0,-10.4);pon(root,c.Banca,3.2,0,-9.2);pon(root,c.Carrito_Helados,-11.2,0,-3.5,.7);pon(root,c.Banca,11.6,0,-4,-1.2);
        for(const[x,z,r]of[[-3.6,-8,1],[-4.1,-7.2,2.4],[9.9,-5.6,4],[9.3,-5.1,.4],[1.8,-8.4,3]])pon(root,c.Paloma_Piso,x,0,z,r);pon(root,k.Perro_Echado,8.4,0,-5.8,.4);pon(root,ba.Vector_Barrio,-10.1,0,-2.3,2.1);};
    },
    start(){P.forEach(p=>p.reset());ring.material.color.set(CAST[cfg.who][1]);$('flash').style.opacity=0;},
    draw(w,dt,T){
      frameCam([0,.9,-1.1],[0,7,9],innerHeight>innerWidth?15.4:14,8.8,38,innerHeight>480?{t:innerHeight>innerWidth?130:150}:{t:112});const f=w.f,left=w.at-w.pt,near=w.ph==='get'&&w.pt>1.2;
      fr.position.set(f.x,0,f.z);fr.fill.scale.set(f.hw*2,f.hz*2,1);for(const c of corner)c.position.set(c.a*f.hw,0,c.b*f.hz);fr.fill.material.opacity=w.ph==='show'?.5:.22+.1*Math.sin(T*(near?16:6));fr.star.rotation.z=T;
      const up=near&&!w.liar?1:0;camy.position.y+=((up?1.52:.9)-camy.position.y)*Math.min(1,dt*12);camy.position.z=.62;vec.arm(0,-.3,camy.position.y,.55,false);vec.arm(1,.3,camy.position.y,.55,false);vec.face(w.liar?1:0,1);vec.g.rotation.y=clamp(f.x*.06,-.4,.4);vec.body.rotation.z=w.liar?Math.sin(T*24)*.08:0;
      P.forEach((p,i)=>{const o=w.r[i];if(w.ph!=='show'){p.g.position.set(o.x,0,o.z);const sp=Math.hypot(o.vx,o.vz);p.g.rotation.y=lerpA(p.g.rotation.y,sp>.6?Math.atan2(o.fx,o.fz):0,dt*12);p.walk(o.stun||o.dash?0:Math.min(1,sp/5),T,i);p.body.rotation.set(o.dash?.5:o.stun?-.4:0,0,0);if(o.dash)p.arm(1,.75,1,.35);if(sp<.5&&Sims.selfie.inside(w,o)){p.arm(1,.42,1.75,.15);p.face(0,1);}else p.face(o.stun?1:0);}
        tag(i,o.x,2.05,o.z);if(mine(i))ring.position.set(o.x,.05,o.z);});
    },
    hud(w,dt){const me=w.r[cfg.who],inn=Sims.selfie.inside(w,me);chips(w.r.map(o=>({v:o.score})));const F=$('flash');F.style.opacity=Math.max(0,+F.style.opacity-dt*2.2);
      if(state==='run'&&w.ph==='get'){const q=Math.floor(w.pt*(w.pt>1.2?5:2));if(q!==this.q){this.q=q;tone(w.pt>1.2?900:600,w.pt>1.2?900:600,.04,.07);}}
      warn(state!=='run'?'':w.ph==='show'?me.res:w.liar?'¡Mentira! Sigan quietos':w.pt<1.2?'¡Al cuadro!':'¡Sonrían!');bar(null,'',w.ph==='show'?'':inn?(me.mv>.05?'Quieto, estás en la foto':'¡Quédate quieto!'):w.pt>1?'¡Estás fuera del cuadro!':'');
      return{k:w.n/w.P.rounds,info:'Foto '+w.n+' de '+w.P.rounds};},
    fx(f,w){const m=mine(f.i);if(f.k==='flash'){if(!self.noDraw)$('flash').style.opacity=calm?.35:.85;tone(1800,300,.18,.16,'square');rumble(160,.7);}if(f.k==='fake'){laugh();}if(f.k==='res'){const o=w.r[f.i];if(!m)pop(f.t.split(' ¡')[0].replace('Fuera de foto','Fuera').replace('Saliste movido','Movido'),o.x,2.6,o.z,f.ok?'#f7dc85':'#ff8a80');else tone(f.ok?700:260,f.ok?1200:120,.25,.14);}
      if(f.k==='dash'&&m)tone(300,650,.1,.09);if(f.k==='hit'){burst(f.x,1,f.z,'#f3b200',6,3);if(m||mine(f.j)){tone(200,70,.15,.2,'triangle');rumble(150,.8);}}}};
})();

/* ===== Formas ===== */
VM.games.formas=(()=>{
  const C=['#22b04b','#f06bb0','#4f86ff','#e8261f'],F=Sims.formas;let P,vec,ring,top,bot,qs,dots;const X=i=>ROW[slot(i)]*1.75;
  const candy=(root,k,s)=>{const g=new THREE.Group(),c=C[k],e={depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1};if(k===0){const h=new THREE.Shape();h.moveTo(0,.42);h.lineTo(-.44,-.34);h.lineTo(.44,-.34);h.closePath();mesh(g,new THREE.ExtrudeGeometry(h,e),c,0,0,-.1);}if(k===1)box(g,c,0,0,0,.74,.74,.3);if(k===2)for(const a of[.785,-.785]){const m=box(g,c,0,0,0,.26,1,.3);m.rotation.z=a;}if(k===3){const m=cyl(g,c,0,0,0,.42,.3,24);m.rotation.x=Math.PI/2;}g.scale.setScalar(s);g.visible=false;root.add(g);return g;};
  return {name:'Formas',desc:'Vector arma una fila de caramelos por un momento. Memorízala y repítela con los cuatro botones. A veces te la pide al revés.',
    ctl:{pose:true,names:['△','□','✕','○'],poseL:'Elegir forma'},
    build(root){
      box(root,'#a5a19a',0,-.1,0,60,.2,20);box(root,'#c49a6c',0,4,-6,60,9,.4);for(let i=-7;i<=7;i++)box(root,'#b0875c',i*3.1,4,-5.78,.06,9,.02);box(root,'#4d5a78',-8.5,2.2,-5.7,2.6,4.4,.1);box(root,'#4d5a78',8.5,2.2,-5.7,2.6,4.4,.1);
      box(root,'#b8322b',0,.6,-1.6,7.6,1.2,1.2);box(root,'#e8ddc3',0,1.24,-1.6,7.9,.12,1.4);for(const x of[-3,3]){const c=cyl(root,'#1a1414',x,.38,-.9,.38,.14,18);c.rotation.x=Math.PI/2;}
      for(let i=0;i<26;i++){const k=hash(i+300);sph(root,C[i%4],-3.6+i*.29,1.38,-1.25-k*.6,.1,8);}
      box(root,'#7a5632',0,3.15,-2.5,7.5,3.1,.16);box(root,'#1f3d38',0,3.15,-2.4,7.2,2.8,.1);for(const x of[-3.6,3.6])box(root,'#7a5632',x,1.6,-2.55,.18,3.2,.18);
      const viejo=[...root.children];top=Array.from({length:7},()=>C.map((_,k)=>candy(root,k,.86)));bot=Array.from({length:7},()=>C.map((_,k)=>candy(root,k,.86)));qs=[3.82,2.5].map(y=>Array.from({length:7},()=>{const m=mesh(root,new THREE.CircleGeometry(.4,20),flat('#35605a'),0,y,-2.33);return m;}));
      vec=person('#f1d579',{vector:true,pants:'#d9bb5a'});vec.g.position.set(-4.9,0,-1.9);vec.g.scale.setScalar(1.55);vec.g.rotation.y=.35;root.add(vec.g);
      P=cast(root);dots=P.map(()=>Array.from({length:7},()=>box(root,flat('#ffffff'),0,0,0,.13,.13,.05)));ring=ringMesh();root.add(ring);
      this.arma=async()=>{const [e,c,t]=await Promise.all([kit('quiosco'),kit('formas'),texa('vereda')]);borra(viejo);for(const n in e)pon(root,e[n]);piso(root,t,0,0,14,60,40,3.4,'#d8d4cc');
        const F=['Triangulo','Cuadrado','Equis','Circulo'];for(const L of[top,bot])for(const r of L)r.forEach((g,k)=>{borra(g);propio(pon(g,c['Caramelo_'+F[k]],0,0,0,0,1.12),m=>{m.emissiveMap=m.map;m.emissive.set('#777777');});conTecla(g,k,1);});
        for(const x of[-6.6,6.3,7.2])pon(root,c.Mochila_Escolar,x,0,-3.2,x,1.1);};
    },
    start(){P.forEach((p,i)=>{p.reset();p.g.position.set(X(i),0,1.9);});ring.position.set(0,.03,1.9);ring.material.color.set(CAST[cfg.who][1]);},
    draw(w,dt,T){
      const s=innerHeight<=480,t=inp.dev==='touch',tl=innerHeight>innerWidth;frameCam([-.35,2.05,-1],[0,1.4,9],10.6,5,36,{t:s?112:tl?150:168,b:t?(tl?215:6):66,r:t&&!tl?310:0});
      const L=w.seq.length,me=w.r[cfg.who],x=k=>(k-(L-1)/2)*Math.min(1.05,6.6/L),see=w.ph!=='go';
      for(let k=0;k<7;k++){for(let v=0;v<4;v++){const a=top[k][v],b=bot[k][v];a.visible=k<L&&see&&w.show[k]===v;b.visible=k<L&&me.in[k]===v;if(a.visible){a.position.set(x(k),3.82,-2.2);a.rotation.y=Math.sin(T*3+k)*.3;const g=w.ph==='see'?Math.min(1,Math.max(0,(w.pt-k*.09)*9)):1;a.scale.setScalar(.86*Math.max(.01,g));}if(b.visible){b.position.set(x(w.rev?L-1-k:k),2.5,-2.2);b.scale.setScalar(.86);b.rotation.z=me.st==='bad'&&k===me.in.length-1?Math.sin(T*30)*.3:0;}}qs[0][k].visible=qs[1][k].visible=k<L;qs[0][k].position.x=qs[1][k].position.x=x(k);}
      vec.face(w.ph==='go'?.5:0,1);vec.arm(1,w.ph==='see'?.75:.5,w.ph==='see'?1.6:.7,.35);vec.body.rotation.z=w.ph==='go'&&w.rev?Math.sin(T*18)*.07:0;
      P.forEach((p,i)=>{const o=w.r[i];p.body.position.y=o.st==='ok'?Math.abs(Math.sin(T*9))*.22:0;if(o.st==='ok'){p.arm(0,-.45,1.8,.1);p.arm(1,.45,1.8,.1);}else if(o.st){p.arm(0,-.2,1.62,.3);p.arm(1,.2,1.62,.3);}else{const k=w.time-o.poseT<.15?.25:0;p.arm(0,-.3,.95,.4+k);p.arm(1,.3,.95,.4+k);}p.face(o.st==='bad'||o.st==='late'?1:0,o.st==='ok'?1:0);p.g.rotation.y=w.ph==='see'||(!o.st&&w.ph==='go')?lerpA(p.g.rotation.y,Math.PI*.82*(X(i)>0?-1:1),dt*6):lerpA(p.g.rotation.y,0,dt*8);
        dots[i].forEach((m,k)=>{m.visible=k<L&&!see;m.position.set(X(i)+(k-(L-1)/2)*.19,2.28,1.9);m.material.color.set(k<o.in.length?(o.st==='bad'&&k===o.in.length-1?'#e8261f':CAST[i][1]):'#5a5252');});tag(i,X(i),2.2+(see?-.12:.2),1.9);});
    },
    hud(w){const me=w.r[cfg.who];chips(w.r.map(o=>({v:o.score})));warn(state!=='run'?'':w.ph==='see'?(this.es>w.time?'¡Espera!':w.rev?'Memoriza AL REVÉS':'Memoriza'):w.ph==='go'?(me.st==='ok'?'¡Bien!':me.st==='bad'?'¡Te equivocaste!':w.rev?'¡AL REVÉS!':'¡Repite!'):me.st==='ok'?'¡Bien!':me.st==='late'?'¡Muy tarde!':'Era así',w.rev&&w.ph!=='end'&&!me.st?'rojo':'');bar(null,'','');
      document.querySelectorAll('#dia button').forEach((b,i)=>b.classList.toggle('on',w.time-me.poseT<.16&&me.pose===i));
      return{k:w.ph==='see'?1-w.pt/w.tS:w.ph==='go'?1-w.pt/w.tA:0,info:'Ronda '+w.n+' de '+w.P.rounds};},
    fx(f,w){const m=mine(f.i);if(f.k==='espera'&&m)this.es=w.time+.5;if(f.k==='show')this.es=0;if(f.k==='show')w.show.forEach((v,k)=>tone([523,659,784,988][v],[523,659,784,988][v],.12,.08,'triangle',k*.12));if(f.k==='hide'){w.rev?laugh():tone(400,800,.12,.1);}if(f.k==='key'&&m)tone([523,659,784,988][f.v],[523,659,784,988][f.v],.12,.12,'triangle');
      if(f.k==='ok'){if(m){tone(784,1568,.25,.14);rumble(100,.5);}pop('+'+f.p,X(f.i),.95,2.2,'#f7dc85');}if((f.k==='bad'||f.k==='late')&&m){tone(220,90,.4,.16,'sawtooth');rumble(300,.8);}}};
})();

/* ===== Cohete caliente ===== */
VM.games.cohete=(()=>{
  let P,ring,rk,hot,beep=0,fw=[],fq=0;const NEON=['#ff5a4d','#f7dc85','#6fe08a','#7fb7ff','#e58aff'];
  return {name:'Cohete caliente',desc:'Es Año Nuevo y la mecha está prendida. Lánzale el cohete a otro antes de que explote. Sin cohete, el mismo botón sirve para esquivar.',
    ctl:{move:'Correr',a:'Lanzar o esquivar'},sky:'#141a33',lum:1.35,
    build(root){
      box(root,'#46464c',0,-.1,0,60,.2,10.4);for(const z of[-6.4,6.4])box(root,'#6d6a68',0,-.02,z,60,.24,2.6);for(let i=-8;i<=8;i++)box(root,flat('#8d8a72'),i*3.4,.02,0,1.5,.01,.14);
      for(let i=-6;i<=6;i++){const k=hash(i+210),h=4.4+Math.floor(k*3)*1.7;box(root,COL[(k*59|0)%7],i*4.7,h/2,-10,4.6,h,4);for(const x of[-1.1,1.1])for(const y of[1.7,4.1])if(y<h-.6)box(root,hash(i*9+x*3+y)>.35?flat('#ffd98a',{fog:false}):'#2b2f3d',i*4.7+x,y,-7.96,1,1.1,.08);}
      for(let i=0;i<34;i++)sph(root,flat(NEON[i%5],{fog:false}),-13+i*.8,5+Math.sin(i*.75)*.35,-7.5,.1,6);
      const dl=new THREE.Group();box(dl,'#8a7a55',0,.75,0,.7,.8,.4);sph(dl,'#d9c08a',0,1.4,0,.3,10);box(dl,'#4d5a78',-.2,.2,.1,.25,.45,.3);box(dl,'#4d5a78',.2,.2,.1,.25,.45,.3);cyl(dl,'#1a1414',0,1.68,0,.4,.06,14);cyl(dl,'#1a1414',0,1.82,0,.24,.28,12);dl.position.set(-8.2,.1,-5.9);dl.rotation.y=.5;root.add(dl);const d2=dl.clone();d2.position.set(8.2,.1,-5.9);d2.rotation.y=-.5;root.add(d2);
      const viejo=[...root.children];rk=new THREE.Group();cyl(rk,'#e8261f',0,0,0,.17,.75,12);mesh(rk,new THREE.ConeGeometry(.2,.34,12),'#f3b200',0,.54,0);box(rk,'#c49a6c',.1,-.7,0,.05,1.1,.05);cyl(rk,'#fff6e0',0,.1,0,.175,.12,12);root.add(rk);
      P=cast(root);ring=ringMesh();hot=ringMesh();hot.material.color.set('#e8261f');root.add(ring,hot);
      this.arma=async()=>{const [c,e,k,ba,de,no,asf,ver]=await Promise.all([kit('cohete'),kit('edificios'),kit('calle'),kit('vector_barrio'),kit('vector_deportivo'),texa('noche'),texa('asfalto'),texa('vereda')]);borra(viejo,rk);pon(rk,c.Cohete);
        const nm=snap(new THREE.MeshBasicMaterial({map:no,color:new THREE.Color(1.7,1.7,1.7),side:THREE.DoubleSide}));for(let i=-4;i<=4;i++)pon(root,e['Edificio_'+[4,1,6,3,2,5][(i+12)%6]],i*7.6,.1,-10.4).traverse(m=>{if(m.isMesh)m.material=nm;});
        piso(root,asf,0,0,0,70,10.4,4.2,'#8d8f9c');piso(root,ver,0,.1,-6.55,70,2.7,3.4,'#8a8994');piso(root,ver,0,.1,20.2,70,30,3.4,'#8a8994');
        for(let i=-3;i<=3;i++)propio(pon(root,c.Guirnalda,i*6,4.6,-7.4),m=>{m.emissiveMap=m.map;m.emissive.set('#ffffff');});for(const x of[-9,9])pon(root,k.Poste_Cables,x,.1,-7.2);
        pon(root,c.Muneco_Vector,-6.6,.1,-6.3,.35);pon(root,c.Muneco_Viejo,6.6,.1,-6.3,-.35);pon(root,c.Mesa_Brindis,0,.1,-6.6);pon(root,c.Silla_Plastico,1.6,.1,-6.4,-.6);pon(root,c.Silla_Plastico,-1.7,.1,-6.5,.5);pon(root,c.Parlante_Fiesta,-3.4,.1,-6.7,.2,1.2);pon(root,c.Caja_Cohetes,3.4,.1,-6.4,-.2);pon(root,ba.Vector_Barrio,4.6,.1,-6.7);pon(root,de.Vector_Deportivo,-4.7,.1,-6.8);pon(root,k.Perro_Echado,8.4,.1,-6.2,.3);};
    },
    start(){P.forEach(p=>{p.reset();p.vy=0;p.up=0;});ring.visible=true;ring.material.color.set(CAST[cfg.who][1]);beep=0;fw=[];},
    draw(w,dt,T){
      frameCam([0,.7,-.3],[0,8.4,8],innerHeight>innerWidth?17:14.6,9.8,38);const f=w.fly,h=w.r[w.h],run=w.ph==='run',left=w.T-w.pt,pul=1+Math.sin(T*clamp(26-left*3,7,30))*.13;rk.visible=run;hot.visible=run&&!f;
      if(f){rk.position.set(f.x,1.1,f.z);rk.rotation.set(0,Math.atan2(f.vx,f.vz),0,'YXZ');rk.rotateX(Math.PI/2);}else if(run){rk.position.set(h.x,2.62,h.z);rk.rotation.set(Math.sin(T*9)*.12,0,Math.sin(T*11)*.14);hot.position.set(h.x,.06,h.z);hot.scale.setScalar(1.5*pul);}
      rk.scale.setScalar(1.15*pul);if(run&&Math.random()<clamp(1.1-left*.09,.35,1))burst(rk.position.x+.1,rk.position.y-(f?0:.5),rk.position.z,Math.random()<.5?'#f7dc85':'#ff8a3d',2,2.2,.09,6);
      P.forEach((p,i)=>{const o=w.r[i];if(o.out){p.up+=dt;p.g.position.y+=(17-p.up*9)*dt;p.g.rotation.z+=dt*11;p.g.visible=p.up<1.5;p.face(1);p.arm(0,-.6,1.7,0);p.arm(1,.6,1.7,0);tags[i].style.display='none';if(mine(i))ring.visible=false;return;}
        const has=w.h===i&&!f&&run,sp=Math.hypot(o.vx,o.vz);p.g.position.set(o.x,0,o.z);p.g.rotation.y=lerpA(p.g.rotation.y,Math.atan2(o.fx,o.fz),dt*15);p.walk(o.dash?0:Math.min(1,sp/4.7),T,i);p.body.rotation.x=o.dash?.7:0;if(has){p.arm(0,-.14,1.95,.05);p.arm(1,.14,1.95,.05);}p.face(has?1:run&&Math.hypot(o.x-h.x,o.z-h.z)<2.6?.5:0);tag(i,o.x,has?3.4:2.02,o.z);if(mine(i))ring.position.set(o.x,.05,o.z);});
      fq-=dt;if(fq<0){fq=1.3+Math.random()*2;burst((Math.random()-.5)*20,8+Math.random()*2,-14,NEON[Math.random()*5|0],14,5,.22,3);}
      for(const e of fw){e.t-=dt;if(e.t<0&&!e.o){e.o=1;burst(e.x,e.y,e.z,e.c,16,6.5,.2,5);}}fw=fw.filter(e=>!e.o);
    },
    hud(w,dt){const me=w.r[cfg.who],has=w.h===cfg.who&&w.ph==='run'&&!w.fly,left=w.T-w.pt;chips(w.r.map((o,i)=>({v:o.out?'✕':w.h===i&&w.ph==='run'?'¡Cohete!':'',out:o.out})));
      if(state==='run'&&w.ph==='run'){beep-=dt;if(beep<=0){beep=clamp(left*.11,.07,.65);tone(has?1250:900,has?1250:900,.04,has?.12:.05);if(has)rumble(50,.35);}}
      if(!$('pa').hidden)txt('pa',has?'Lanzar':'Esquivar');warn(state!=='run'?'':w.ph==='boom'?'¡BUUUM!':has?'¡Lánzalo!':w.pt<1?'¡Corre!':'',has?'rojo':'');bar(null,'',!me.out&&!has&&me.dcd>0?'Esquive cargando':'');danger(has?.35+.3*Math.sin(VM.T*12):0);
      return{k:0,info:'Quedan '+w.r.filter(o=>!o.out).length};},
    fx(f,w){const m=mine(f.i),o=w.r[f.i];if(f.k==='throw'&&(m||!0))tone(500,1300,.18,m?.13:.05,'sawtooth');if(f.k==='give'){if(m){tone(300,150,.2,.18);rumble(200,.9);if(f.why==='back')pop('¡Regresó!',o.x,3.2,o.z,'#ff8a80');}else if(f.why==='pass')tone(420,300,.1,.06);}if(f.k==='dash'&&m)tone(320,720,.12,.09);
      if(f.k==='vida'&&m)pop('¡Te queda una vida!',w.r[f.i].x,2.6,w.r[f.i].z,'#ffd23e');if(f.k==='boom'){VM.jolt=1.6;tone(160,35,.9,.35,'sawtooth');tone(1400,200,.5,.12,'square',.25);const b=w.boom;for(let i=0;i<3;i++)burst(b.x,1.4,b.z,NEON[(f.i+i)%5],16,8,.22,7);if(!self.noDraw)for(let i=0;i<4;i++)fw.push({t:.35+i*.2,x:b.x+(i-1.5)*2.2,y:5+i%2*1.2,z:b.z-3,c:NEON[i]});if(m)rumble(600,1);}},
    fell:o=>'¡Te explotó en la mano! Duraste '+Math.round(o.outT)+' s'};
})();
VM.order=['combi','puerta','rappi','ceviche','malecon','selfie','dice','formas','pajaros','cohete'];
