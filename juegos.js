/* LO VISUAL DE CADA JUEGO. Lee el mundo de Sims y lo dibuja; no decide reglas.
   build(root) una vez, start(w) por partida, pre(w) antes de cada cuadro (mira), draw(w,dt,T), hud(w), fx(f,w) por evento. */
const mine=i=>i===cfg.who, slot=i=>i===cfg.who?0:i<cfg.who?i+1:i;   // 0 = tú, al centro
const ROW=[0,-1,1,-2,2];                                             // slot -> columna
const cast=root=>root.P=CAST.map(([,c],i)=>{const p=person(c,{who:RIG.names[i]});root.add(p.g);return p;});

/* ===== Barandal ===== */
VM.games.combi=(()=>{
  const V=14,N=64,D0=-14,DS=2,SPOT=[[0,1.5],[-.95,.55],[.95,.55],[-.6,-.95],[.6,-.95]],turn=Sims.combi.turn,Z0=-D0/DS;
  const pts=Array.from({length:N},()=>({x:0,z:0,h:0}));let bus,road,side,houses,dash,poles,humps,signs,P,ring,back={y:0,z:0},warned=new Set(),rumT=0,A3=null,walk=[],old=[],roadM,sideM,sig=null;
  const LV=s=>s<.7?0:s<1?1:2;
  const at=(d,off,o)=>{const f=clamp((d-D0)/DS,0,N-1.001),i=f|0,k=f-i,a=pts[i],b=pts[i+1],h=a.h+(b.h-a.h)*k;o.position.x=a.x+(b.x-a.x)*k+Math.cos(h)*off;o.position.z=a.z+(b.z-a.z)*k+Math.sin(h)*off;o.rotation.y=-h;};
  /* la señal del camino, en grande: llega, se queda durante la curva y se va */
  const sign=(e,t,sp,str)=>{const c=$('sig'),v=e&&state!=='menu';c.style.opacity=v?1:0;if(!v){sig=null;return;}const x=c.getContext('2d'),d=(e.t-t)/sp,lv=e.k==='bump'?0:str(e);
    if(sig!==e&&A3){sig=e;x.imageSmoothingEnabled=false;x.clearRect(0,0,64,64);let im;A3.ca.Senal_Curva.traverse(o=>{if(o.material)im=o.material.map.image;});x.save();if(e.k==='curve'&&e.dir>0){x.translate(64,0);x.scale(-1,1);}x.drawImage(im,e.k==='bump'?64:0,128,64,64,0,0,64,64);x.restore();if(lv===2){x.globalCompositeOperation='multiply';x.fillStyle='#ff5a3c';x.fillRect(0,0,64,64);x.globalCompositeOperation='source-over';}}
    const k=clamp(1-d/3.4,0,1),on=d<=0,q=(on||(lv===2&&d<1.3))&&!calm?Math.sin(VM.T*38)*(1+lv*1.6):0;c.style.transform=`translateX(-50%) rotate(${(e.dir||0)*-3+q}deg) scale(${.42+.58*k*k+(on?.08:0)})`;};
  return {name:'Barandal de la combi',desc:'Agárrate en las curvas, suéltate en las rectas para recuperar stamina e inclínate hacia donde dobla la combi.',
    ctl:{move:'Inclinarte',axis:'x',a:'Agarrarte'},engine:1,
    build(root){
      bus=new THREE.Group();root.add(bus);const cr='#e8ddc3',ro='#b8322b',me='#d5d8da',ne='#35302f';
      box(bus,ne,0,-.08,-.8,4.9,.16,7);for(let i=-2;i<=2;i++)box(bus,'#4a4443',i*.9,.01,-.8,.07,.02,6.8);
      for(const s of[-1,1]){box(bus,cr,s*2.45,.42,-.8,.12,.95,7);box(bus,ro,s*2.45,.95,-.8,.16,.14,7);for(const z of[2.6,.2,-2,-4.2])box(bus,cr,s*2.45,1.7,z,.12,1.5,.14);box(bus,cr,s*2.45,2.5,-.8,.14,.14,7);}
      box(bus,cr,0,.4,-4.25,4.9,.9,.14);box(bus,ne,0,.88,-4,4.8,.12,.6);box(bus,'#4d5a78',-1.35,.75,-3.2,.62,.8,.4);sph(bus,'#8d5a3b',-1.35,1.4,-3.2,.27);
      for(const z of[1.5,.55,-.95])tube(bus,me,v3(-2.4,2.3,z),v3(2.4,2.3,z));old=[...bus.children];
      const ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
      [side,road]=['#9a968f','#5b5a58'].map(c=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*4),2));g.setIndex(ix);const m=mesh(root,g,flat(c));m.frustumCulled=false;g.m=m;return g;});
      houses=[];for(let i=0;i<16;i++)for(const s of[-1,1]){const g=new THREE.Group(),b=box(g,COL[0],0,0,0,5,1,7.4),q=[];for(let k=0;k<4;k++)q.push(box(g,'#3d4348',-s*2.52,0,(k%2?1:-1)*1.8,.08,1.2,1.3));root.add(g);houses.push({g,b,q,i,s});}
      dash=Array.from({length:22},()=>box(root,flat('#e4dcc0'),0,-.76,0,.2,.02,1.6));
      poles=Array.from({length:10},()=>{const g=new THREE.Group();box(g,'#6e6a66',0,2.6,0,.18,7,.18);box(g,'#6e6a66',0,5.6,0,1.6,.12,.12);root.add(g);return g;});
      humps=Array.from({length:4},()=>{const g=new THREE.Group();for(let k=0;k<8;k++)box(g,k%2?'#1a1414':'#f3b200',-3.5+k,-.66,0,1,.22,.9);root.add(g);return g;});
      signs=Array.from({length:6},()=>{const g=new THREE.Group();box(g,'#777777',0,.6,0,.12,2.8,.12);box(g,'#f3b200',0,2.4,0,2.3,2.3,.08);const s=new THREE.Shape();s.moveTo(-1,0);s.lineTo(.5,.95);s.lineTo(.5,-.95);g.a=mesh(g,new THREE.ShapeGeometry(s),flat('#1a1414'),0,2.4,.06);root.add(g);return g;});
      P=cast(bus);ring=ringMesh();bus.add(ring);
      walk=Array.from({length:10},()=>{const g=new THREE.Group();root.add(g);return g;});this.arma=()=>this.models(root);
    },
    /* cambia las figuras simples por los modelos reales; si algo no carga, el juego sigue igual */
    async models(root){
      const [bs,ed,ca,co,ba,cs,de,asf,ver]=await Promise.all([loadGLB('assets/combi.json',1.25),loadGLB('assets/edificios.json',1.12),loadGLB('assets/calle.json',1.15),loadGLB('assets/vector_conductor.json',1.1),loadGLB('assets/vector_barrio.json',1.1),loadGLB('assets/vector_casero.json',1.1),loadGLB('assets/vector_deportivo.json',1.1),loadTex('assets/asfalto.png'),loadTex('assets/vereda.png')]);
      const put=(p,g,x=0,y=0,z=0,ry=0)=>{const c=g.clone();c.position.set(x,y,z);c.rotation.y=ry;p.add(c);return c;};
      for(const o of old)o.visible=false;for(const k of['Base','Asientos','Barandales','Timon','Vidrios'])put(bus,bs[k]);put(bus,co.Vector_Conductor,-1.35,0,-3.2);
      road.m.material=new THREE.MeshBasicMaterial({map:asf,color:'#e6e2da',side:THREE.DoubleSide});side.m.material=new THREE.MeshBasicMaterial({map:ver,color:'#d8d4cc',side:THREE.DoubleSide});
      const E=[1,2,3,4,5,6].map(i=>ed['Edificio_'+i]);for(const o of houses){for(const c of o.g.children)c.visible=false;o.v=E.map(e=>put(o.g,e,0,-.84,0,-o.s*Math.PI/2));}
      for(const g of poles){for(const c of g.children)c.visible=false;put(g,ca.Poste_Cables,0,-.84,0,0);}for(const g of humps){for(const c of g.children)c.visible=false;put(g,ca.Rompemuelle,0,-.8,0);}
      for(const g of signs){for(const c of g.children)c.visible=false;g.r=put(g,ca.Senal_Curva,0,-.84,0);}
      const V1=ba.Vector_Barrio,V2=cs.Vector_Casero,V3=de.Vector_Deportivo,Y=-.84;walk.forEach((g,i)=>{const s=i%2?1:-1,ry=-s*Math.PI/2;g.s=s;
        if(i%5===0){put(g,ca.Puesto_Ambulante,s*.5,Y,0,ry);put(g,V2,s*1.1,Y,-1.7,ry);}if(i%5===1){put(g,V1,0,Y,0,ry);put(g,ca.Basura_Bolsas,s*.4,Y,2.2,ry);}if(i%5===2){put(g,V3,0,Y,0,ry-.5);put(g,ca.Perro_Echado,-s*.1,Y,1.6,.6);}if(i%5===3){put(g,ca.Basura_Bolsas,s*.6,Y,-1,1);put(g,ca.Perro_Echado,0,Y,.7,2);}if(i%5===4){put(g,V1,s*.2,Y,-.6,ry+.6);put(g,V3,s*.2,Y,.6,ry-.7);}});
      A3={bs,ca};this.ps1=true;
    },
    start(){P.forEach((p,i)=>{const s=SPOT[slot(i)];p.reset();p.g.position.set(s[0],0,s[1]);p.fly=null;p.sway=0;});ring.position.set(0,.04,1.5);ring.visible=true;ring.material.color.set(CAST[cfg.who][1]);warned.clear();},
    draw(w,dt,T){
      const a=innerWidth/innerHeight,f=w.f,mv=calm?.25:1;cam.clearViewOffset();cam.aspect=a;cam.fov=clamp(2*Math.atan(.56/a)*180/Math.PI,46,72);{const half=Math.tan(cam.fov*Math.PI/360)*a,d=Math.max(4.7,2.55/half);back.z=1.7+d;back.y=3.35+(d-4.7)*.28;cam.updateProjectionMatrix();}
      const j=VM.jolt*Math.sin(T*42)*.09*mv;bus.rotation.z+=(-f*.05*mv-bus.rotation.z)*Math.min(1,dt*8);bus.position.y=j+Math.sin(T*24)*.006*mv;
      cam.position.set(f*.22*mv,back.y+j*.4,back.z);cam.lookAt(f*.5*mv,1.15,-3.2);cam.rotateZ(-f*.025*mv);cam.updateMatrixWorld();bus.updateMatrixWorld();
      const tr=w.tr,dist=w.t*V;pts[Z0].x=pts[Z0].z=pts[Z0].h=0;const cv=d=>turn(tr,(dist+d)/V)*.03;
      for(let i=Z0+1;i<N;i++){const p=pts[i-1],h=p.h+cv(D0+(i-.5)*DS)*DS;pts[i].h=h;pts[i].x=p.x+Math.sin(h)*DS;pts[i].z=p.z-Math.cos(h)*DS;}
      for(let i=Z0-1;i>=0;i--){const p=pts[i+1],h=p.h-cv(D0+(i+.5)*DS)*DS;pts[i].h=h;pts[i].x=p.x-Math.sin(h)*DS;pts[i].z=p.z+Math.cos(h)*DS;}
      for(const[g,hw,y]of[[side,9,-.84],[road,4.2,-.8]]){const q=g.attributes.position.array;for(let i=0;i<N;i++){const p=pts[i],c=Math.cos(p.h)*hw,s=Math.sin(p.h)*hw;q.set([p.x-c,y,p.z-s,p.x+c,y,p.z+s],i*6);}g.attributes.position.needsUpdate=true;
        const uv=g.attributes.uv.array,L=hw===9?3.4:4.2,o=(dist+D0)%(L*8);for(let i=0;i<N;i++)uv.set([-hw/L,(o+i*DS)/L,hw/L,(o+i*DS)/L],i*4);g.attributes.uv.needsUpdate=true;}
      walk.forEach((g,i)=>{const n=Math.floor((dist-10)/13),k=n+((i-n)%10+10)%10;at(k*13-dist+5,g.s*6.1,g);});
      const b0=Math.floor((dist-12)/8);for(const o of houses){const n=b0+((o.i-b0)%16+16)%16,d=n*8-dist,k=hash(n*2+(o.s>0)),H=3.4+Math.floor(k*3)*2.3;at(d,o.s*10,o.g);o.b.scale.y=H;o.b.position.y=H/2-.84;if(o.v){const z=(k*96|0)%6;o.v.forEach((v,j)=>v.visible=j===z);}else{o.b.material=mat(COL[(k*97|0)%7]);o.q.forEach((q,j)=>{q.position.y=j<2?1.5:3.9;q.visible=q.position.y<H-1.6;});}}
      dash.forEach((m,i)=>{const n=Math.floor((dist-6)/5),k=n+((i-n)%22+22)%22;at(k*5-dist,0,m);});poles.forEach((m,i)=>{const n=Math.floor((dist-12)/12),k=n+((i-n)%10+10)%10;at(k*12-dist,k%2?5.6:-5.6,m);});
      let h=0,s=0;for(const m of humps)m.visible=false;for(const m of signs)m.visible=false;
      for(const e of tr.ev){const d=e.t*V-dist;if(d<-10||d>108)continue;if(e.k==='bump'){if(h<4){const m=humps[h++];m.visible=true;at(d,0,m);}}else if(s<6){const m=signs[s++];m.visible=true;at(d,-e.dir*5.3,m);m.a.scale.x=e.dir<0?1:-1;if(m.r)m.r.scale.x=e.dir<0?1:-1;}}
      P.forEach((p,i)=>{const o=w.r[i];let g=o.grip,fl=0;
        if(o.out){if(!p.fly){p.fly={x:o.outDir*7,y:7,z:2.5,t:0};if(mine(i))ring.visible=false;}const f=p.fly;f.t+=dt;f.y-=15*dt;p.g.position.x+=f.x*dt;p.g.position.y+=f.y*dt;p.g.position.z+=f.z*dt;if(p.g.position.y<-.7&&Math.abs(p.g.position.x)>2.5&&f.y<0){f.y*=-.55;f.x*=.6;f.z=9;}p.g.rotation.z-=o.outDir*9*dt;p.g.rotation.x+=5*dt;if(f.t>2.6)p.g.visible=false;g=0;fl=Math.sin(T*30)*.5;}
        else{const wob=o.slip>.25?Math.sin(T*22+i)*.07*o.slip:0,want=-o.lean*.3+w.f*(1-.7*g)*.32+Math.sign(w.f||1)*o.slip*.42;p.sway+=(want-p.sway)*Math.min(1,dt*11);p.body.rotation.z=p.sway+wob;p.body.position.y=Math.abs(Math.sin(T*7+i*1.3))*.025+VM.jolt*.16*(1-g)+(p.rig?g*.24:0);/* agarrado, cuelga */p.legs.forEach((l,k)=>{l.rotation.x=p.rig?g*(.35+Math.sin(T*6+i+k*2.4)*.3):0;l.rotation.z=p.rig?g*(w.f*.5+(k?.12:-.12)):0;});p.fist=g>.5;p.head.rotation.z=-p.sway*.5;p.head.rotation.y=mine(i)?0:Math.sin(T*.7+i*2)*.25;}
        const pan=o.out?1:clamp(o.slip*1.6+(o.tired?.4:0),0,1);p.face(pan);
        for(const q of[0,1]){const s=q?1:-1,k=g*g*(3-2*g);p.body.updateMatrix();const A=v3(s*(.55+.18*pan),.55+pan*.5+fl*s,.08).applyMatrix4(p.body.matrix).lerp(v3(s*(p.rig?.36:.24),2.3,0),k);p.arm(q,A.x,A.y,A.z,false);}
        if(o.out)tags[i].style.display='none';else if(state==='count'||w.time<2.2){const q=v3(0,2,0);p.g.localToWorld(q);tag(i,q.x,q.y,q.z);}else tags[i].style.display='none';
      });
    },
    hud(w,dt){
      const me=w.r[cfg.who],t=w.t,sp=w.P.speed,str=e=>LV(e.str*w.P.force*sp);
      let nx=null;for(const e of w.tr.ev){const d=(e.t-t)/sp;if(d<1.25&&t<e.t+e.dur*.6){nx=e;if(!warned.has(e)&&d>0&&state==='run'){warned.add(e);if(e.k==='curve'&&str(e)===2&&SFX.listo){SFX.play('claxon',.55);SFX.play('frena',.5,1,0,.7);}else e.k==='curve'?tone(620,str(e)?1100:740,.16,.05):tone(330,330,.08,.05);}if(d>-.1)break;}}
      /* en pantalla solo: la próxima señal y tu fuerza */
      const s=me.st/w.P.stam,off=me.out||me.done;warn('');sign(off||state==='count'?null:w.tr.ev.find(e=>t<e.t+e.dur*.75&&(e.t-t)/sp<3.4),t,sp,str);
      guia(!off&&inp.dev!=='touch'&&(state==='count'||w.time<3)?'a!':'');bar(off?null:s,me.tired?'tubo out':s<.3?'tubo low':'tubo','');danger(off?0:me.slip*1.1);
      rumT-=dt;if(state==='run'&&!off&&rumT<=0&&Math.abs(w.f)>.3){rumT=.1;if(inp.dev==='pad')rumble(130,Math.abs(w.f)*.35,.1+me.slip*.6);}
      return {k:0};
    },
    fx(f,w){if(f.k==='bump'){VM.jolt=1;tone(110,45,.2,.3,'triangle');rumble(160,.9,.4);}if(f.k==='tired'&&mine(f.i)){tone(300,120,.35,.14,'sawtooth');rumble(250,.5);}if(f.k==='out'){tone(900,160,.7,mine(f.i)?.2:.09,'sine');if(mine(f.i))rumble(500,1);}},
    fell:o=>'¡Saliste volando! Duraste '+Math.round(o.outT)+' s'};
})();

/* ===== Puerta de la combi ===== */
VM.games.puerta=(()=>{
  let bus,holes,frame,P,ring,cob,llantas,cerrada;const SAY=['¡Entra corriendo!','¡Agáchate para entrar!','¡Salta para entrar!'],H=[[1.35,1.95,0],[1.45,1.02,0],[1.45,1.05,.92]];
  return {name:'Puerta de la combi',desc:'La combi abre una puerta rara y siempre falta un asiento. Agáchate en las bajas, salta en las altas y no te quedes afuera.',
    ctl:{move:'Correr',a:'Saltar',b:'Agacharte'},engine:1,
    build(root){
      box(root,'#5b5a58',0,-.2,-4,60,.1,9);box(root,'#a5a19a',0,-.1,4.4,60,.2,8.2);box(root,'#d9d4c7',0,-.06,.36,60,.14,.2);for(let i=-9;i<9;i++)box(root,'#e4dcc0',i*3.4,-.14,-5.4,1.6,.02,.16);
      for(let i=-6;i<=6;i++){const k=hash(i+40),h=4+Math.floor(k*3)*1.6;box(root,COL[(k*91|0)%7],i*5,h/2-.2,-12,4.8,h,5);for(const x of[-1.2,1.2])box(root,'#3d4348',i*5+x,2.1,-9.45,1.1,1.1,.1);}
      bus=new THREE.Group();root.add(bus);box(bus,'#e8ddc3',0,1.75,-1.45,13.4,3,2.6);box(bus,'#b8322b',0,.75,-.13,13.42,.35,.06);box(bus,'#b8322b',0,3.28,-1.45,13.5,.12,2.7);
      for(const x of[-5.4,-3.4,3.4,5.4])box(bus,'#3d4348',x,2.3,-.12,1.5,.95,.06);for(const x of[-4.4,4.4]){const c=cyl(bus,'#1a1414',x,.32,-.3,.55,.5,18);c.rotation.x=Math.PI/2;const d=cyl(bus,'#b9bcbe',x,.32,-.03,.24,.06,12);d.rotation.x=Math.PI/2;}
      box(bus,'#3d4348',6.72,2.3,-1.45,.06,1,2.1);
      holes=H.map(([a,b,y])=>{const g=new THREE.Group();box(g,'#f3b200',0,y+b/2,-.1,a+.26,b+(y?.26:.13),.1);box(g,flat('#120e0e'),0,y+b/2-(y?0:.06),-.06,a,b,.1);bus.add(g);return g;});
      const viejo=[...root.children.filter(o=>o!==bus),...bus.children],raya=root.children.filter(o=>o.position.z===-5.4||o.position.z===.36);
      cob=person('#4d5a78',{vector:true});cob.g.position.set(-2,0,.75);bus.add(cob.g);
      P=cast(root);ring=ringMesh();root.add(ring);this.arma=async()=>{
        const [c,p,e,k,ba,cs,de,asf,ver]=await Promise.all([kit('combi_fuera'),kit('puerta'),kit('edificios'),kit('calle'),kit('vector_barrio'),kit('vector_casero'),kit('vector_deportivo'),texa('asfalto'),texa('vereda')]);
        borra(viejo.filter(o=>!raya.includes(o)));pon(bus,c.Carroceria);llantas=[-4.4,4.4].map(x=>pon(bus,c.Rueda,x,.4,-.22));cerrada=pon(bus,c.Puerta_Cerrada,0,0,-.09);['Puerta_Normal','Puerta_Baja','Puerta_Alta'].forEach((n,i)=>pon(holes[i],c[n],0,0,-.09));
        piso(root,asf,0,-.15,-4.1,70,9,4.2);piso(root,ver,0,0,15.35,70,30,3.4,'#d8d4cc');piso(root,ver,0,-.02,-9.6,70,2.2,3.4,'#c9c5bd');
        for(let i=-4;i<=4;i++)pon(root,e['Edificio_'+[1,5,3,6,2,4][(i+12)%6]],i*7.6,-.05,-13);for(const x of[-13,1.5,14])pon(root,k.Poste_Cables,x,0,-9.2);
        pon(root,k.Puesto_Ambulante,-6.5,0,-9.6);pon(root,cs.Vector_Casero,-8.3,0,-9.5);pon(root,ba.Vector_Barrio,5.4,0,-9.3);pon(root,de.Vector_Deportivo,6.5,0,-9.4,-.4);pon(root,k.Basura_Bolsas,9.2,0,-9.5);
        pon(root,p.Paradero,-8.6,0,3,.5);pon(root,p.Banca_Paradero,-8.6,0,3.1,.5);pon(root,p.Letrero_Rutas,8.1,0,2.2,-.3);pon(root,ba.Vector_Barrio,9.2,0,3.4,-.7);};
    },
    start(){P.forEach(p=>{p.reset();p.ins=0;p.sq=1;});ring.material.color.set(CAST[cfg.who][1]);},
    draw(w,dt,T){
      frameCam([0,1.5,1.8],[0,5,9],14,5.9,38);bus.position.x=w.bus;bus.position.y=Math.sin(T*26)*.012;holes.forEach((h,i)=>h.visible=i===w.k&&(w.ph!=='in'||w.pt>.2));if(cerrada){cerrada.visible=!holes.some(h=>h.visible);for(const l of llantas)l.rotation.z=-w.bus/.55;}
      cob.arm(0,-.5,1.5+Math.sin(T*14)*.15,.25);cob.face(w.ph==='open'?1:.2);cob.g.visible=w.ph!=='go'||w.pt<1.2;
      P.forEach((p,i)=>{const o=w.r[i];
        if(o.in){p.ins+=dt;const k=Math.min(1,p.ins/.22);p.g.position.set(lerp(o.x,w.bus,k),w.k===2?.9:0,lerp(.6,-.4,k));p.g.visible=k<1;}
        else{p.ins=0;p.g.visible=!o.out||w.time-o.outT<1.6;const j=o.air>0?1-o.air/Sims.puerta.R.air:0,sp=Math.hypot(o.vx,o.vz)/5;p.g.position.set(o.x,4*1.05*j*(1-j),o.z);p.g.rotation.y=o.out?0:lerpA(p.g.rotation.y,o.face,dt*14);p.sq+=((o.cr?.6:1)-p.sq)*Math.min(1,dt*18);p.body.scale.set(1+(1-p.sq)*.35,p.sq,1+(1-p.sq)*.35);
          p.walk(o.air||o.stun?0:Math.min(1,sp),T,i);if(o.air){p.arm(0,-.4,1.75,0);p.arm(1,.4,1.75,0);}p.body.rotation.x=o.stun?-.5:0;p.face(o.stun||o.out?1:0);}
        const v=!o.in&&p.g.visible;if(v)tag(i,p.g.position.x,p.g.position.y+2*p.sq,o.z);else tags[i].style.display='none';
        if(mine(i)){ring.visible=v;ring.position.set(o.x,.03,o.z);}});
    },
    hud(w){const me=w.r[cfg.who],n=w.seats-w.in,al=Sims.puerta;chips(w.r.map(o=>({v:o.in?'✓':o.out?'✕':o.won,out:o.out})));
      warn(w.ph==='open'?(me.in?'¡Adentro!':SAY[w.k]):w.ph==='go'?(w.need?'¡Nadie subió!':'¡Arranca!'):w.pt<1?'Ronda '+w.n:'');bar(null,'',me.stun?'¡Por ahí no entras!':'');
      return {k:w.ph==='open'?1-w.pt/w.P.time:w.ph==='in'?1:0,info:w.ph==='go'?'Al fondo hay sitio':n===1?'Queda 1 asiento':'Quedan '+n+' asientos'};},
    fx(f){const m=mine(f.i);if(f.k==='vida'&&m){pop('¡Te queda una vida!',w.r[f.i].x,2.6,w.r[f.i].z,'#ffd23e');rumble(300,.8);}if(f.k==='open')tone(700,980,.18,.12);if(f.k==='swap'){tone(300,900,.25,.12,'sawtooth');}if(f.k==='jump'&&m)tone(320,640,.14,.08);if(f.k==='in')tone(m?660:420,m?990:500,.16,m?.14:.05);if(f.k==='bonk'){tone(160,70,.2,m?.25:.08,'triangle');if(m)rumble(200,.8);}if(f.k==='go')tone(110,240,.8,.12,'sawtooth');if(f.k==='out'){if(m){tone(500,120,.7,.16,'sine');rumble(400,.9);}}},
    fell:o=>'¡La combi se fue sin ti!'};
})();
function lerpA(a,b,k){let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*Math.min(1,k);}

/* ===== Ceviche ===== */
VM.games.ceviche=(()=>{
  let P,st;const X=i=>ROW[slot(i)]*2;
  return {name:'Ceviche',desc:'Pica cebolla y saca más platos que nadie. Si picas sin parar te pones a llorar: descansa un segundo y sigue. Vector cambia el botón cuando quiere.',
    ctl:{a:'Botón rojo',b:'Botón azul'},
    build(root){
      box(root,'#7fa6a0',0,3,-3,40,8,.2);for(let i=-9;i<=9;i++)box(root,'#6b928c',i*1.6,3,-2.88,.05,8,.02);for(let i=0;i<5;i++)box(root,'#6b928c',0,.4+i*1.4,-2.88,40,.05,.02);
      box(root,'#c49a6c',0,.55,.9,40,1.1,1.7);box(root,'#e8ddc3',0,1.12,.9,40,.1,1.8);box(root,'#b8322b',0,4.7,-2.4,40,.5,.6);for(let i=-9;i<=9;i++)box(root,i%2?'#e8ddc3':'#b8322b',i*1.3,4.35,-2.1,1.3,.5,.5);
      for(const[x,c]of[[-6,'#8fb04a'],[-5.3,'#d8d24f'],[5.2,'#8fb04a'],[6,'#c0392b']])cyl(root,c,x,3,-2.6,.22,.6,12);box(root,'#a8714f',0,2.65,-2.6,16,.1,.5);
      box(root,'#8a6248',0,-.05,3,40,.1,8);
      const viejo=[...root.children];P=cast(root);st=CAST.map(()=>{const g=new THREE.Group();root.add(g);box(g,'#a8714f',0,1.2,1,1.05,.08,.75);const on=sph(g,'#f2e6ee',0,1.38,1,.22,14);const top=cyl(g,'#9aa66a',0,1.6,1,.05,.12,6);
        const cut=Array.from({length:12},(_,k)=>{const m=cyl(g,'#f2e6ee',-.42+(k%4)*.05,1.27+(k%3)*.03,.8+((k*7)%12)*.035,.09,.03,8);return m;});
        const pl=Array.from({length:20},(_,k)=>{const q=new THREE.Group();cyl(q,'#ffffff',0,0,0,.24,.05,14,.3);sph(q,'#f0b58a',0,.05,0,.15,8).scale.y=.5;box(q,'#b04f86',.05,.12,0,.14,.03,.05);q.position.set(.78,1.2+(k%10)*.105,.95-(k/10|0)*.62);g.add(q);return q;});
        const kn=new THREE.Group();box(kn,'#d5d8da',.0,0,.28,.03,.18,.42);box(kn,'#1a1414',0,.04,0,.05,.07,.2);g.add(kn);return{g,on,top,cut,pl,kn,hit:0};});
      this.arma=async()=>{const [e,c,ver]=await Promise.all([kit('cevicheria'),kit('ceviche'),texa('vereda')]);borra(viejo);piso(root,ver,0,-.12,16,70,30,3.4,'#a9b4bd');for(const k in e)pon(root,e[k]);
        for(const s of st){borra(s.g);pon(s.g,c.Tabla,0,1.17,1);s.bien=pon(s.on,c.Cebolla,0,0,0,.6,1.12);s.brava=pon(s.on,c.Cebolla_Brava,0,0,0,0,1.12);for(const m of s.cut)pon(m,c.Rodaja);for(const q of s.pl)pon(q,c.Plato_Ceviche,0,-.03,0,Math.random()*6);pon(s.kn,c.Cuchillo,0,.03,0,0,1.15);}};
    },
    start(){P.forEach((p,i)=>{p.reset();p.g.position.set(X(i),.38,-.25);st[i].g.position.x=X(i);st[i].hit=0;});},
    draw(w,dt,T){
      frameCam([.15,1.75,.4],[0,3.1,8],11,2.9,34,innerHeight>480?{}:{b:20});gl.style.filter=w.r[cfg.who].cry&&playing()?'blur(5px)':'';
      P.forEach((p,i)=>{const o=w.r[i],s=st[i],br=w.on[o.plates],k=1-o.part/Sims.ceviche.R.cuts;s.hit=Math.max(0,s.hit-dt*9);
        s.on.scale.set(k*(br?1.25:1),1*(br?1.25:1),br?1.25:1);s.on.position.x=.12-.2*(1-k);s.on.material=mat(br?'#d81b7a':'#f2e6ee');if(s.brava){s.brava.visible=!!br;s.bien.visible=!br;}s.top.visible=k>.5;s.cut.forEach((m,j)=>{m.visible=j<o.part;m.material=s.on.material;});s.pl.forEach((q,j)=>q.visible=j<o.plates);
        const y=1.55+(1-s.hit)*.25-(1-Math.abs(s.hit-.5)*2)*.2;s.kn.position.set(.16,y,.76);s.kn.visible=!o.cry;
        if(o.cry){p.arm(0,-.16,1.5,.36);p.arm(1,.16,1.5,.36);p.body.rotation.z=Math.sin(T*20)*.05;if(Math.random()<.35)burst(X(i)+(Math.random()<.5?-.2:.2),1.5,.4,'#7fd0f5',1,2,.08,8);}
        else{p.body.rotation.z=0;p.arm(1,.3,y-.38,.86,false);p.arm(0,-.34,.95,1.1,false);}
        p.body.rotation.x=.05;p.body.position.y=0;p.face(o.cry?1:clamp(o.tears*1.1-.3,0,1));
        tag(i,X(i),2.5,-.15,o.tears,o.tears>.75);});
    },
    hud(w){const me=w.r[cfg.who];chips(w.r.map(o=>({v:o.plates})));warn(state==='run'?me.cry?'¡Estás llorando!':w.grace?'¡Cambio!':'':'',w.btn?'azul':'rojo');$('pa').classList.toggle('dim',w.btn===1);$('pb').classList.toggle('dim',w.btn===0);guia(state==='run'&&!me.cry?(w.btn?'b!':'a!'):'');
      bar(me.tears,me.cry?'cry out':me.tears>.75?'cry out':me.tears>.5?'cry low':'cry',me.cry?'Espera a que se te pase':me.tears>.72?'¡Descansa la vista!':w.on[me.plates]?'Cebolla brava: pica más':'Lágrimas');danger(me.tears>.75&&!me.cry?(me.tears-.75)*2.4:0);
      return {k:1-w.time/w.P.T,info:Math.ceil(w.P.T-w.time)+' s'};},
    fx(f,w){const m=mine(f.i);if(f.k==='cut'){st[f.i].hit=1;if(m)tone(240+Math.random()*60,120,.05,.13,'triangle');}if(f.k==='plate'){burst(X(f.i)+.78,1.6,.9,'#f3b200',m?10:4,3);if(m){tone(700,1050,.16,.12);pop('+1 plato',X(f.i),2.4,.4,'#f7dc85');}}if(f.k==='cry'&&m){tone(700,260,.9,.14,'sine');rumble(500,.8);}if(f.k==='wrong'&&m){tone(140,110,.12,.14,'sawtooth');rumble(80,.6);}if(f.k==='swap'){laugh();rumble(200,.6);}}};
})();

/* ===== Malecón ===== */
VM.games.malecon=(()=>{
  let P,disc,ring,sea,arrow,boats,mar;const RG=Sims.malecon.RING;
  return {name:'Malecón',desc:'Empuja a los demás al mar. Si te plantas a tiempo, el que te embiste rebota. La plataforma se achica y el viento también juega.',
    ctl:{move:'Correr',a:'Empujar',b:'Plantarte'},
    build(root){
      sea=box(root,'#5f7f7a',0,-4.2,-20,160,.2,110);box(root,'#c49a6c',0,0,-34,130,11,8);box(root,'#8fa05a',0,5.7,-34,130,.6,8.4);for(let i=-8;i<=8;i++){const k=hash(i+9),h=5+k*7;box(root,COL[(k*77|0)%7],i*7,6+h/2,-36,5.4,h,4);}
      boats=[-14,11,19].map((x,i)=>{const g=new THREE.Group();box(g,['#b8322b','#e8ddc3','#4d5a78'][i],0,0,0,2.6,.6,1.1);box(g,'#e8ddc3',.2,.6,0,.9,.7,.8);g.position.set(x,-3.8,-15-i*4);root.add(g);return g;});
      const viejo=root.children.filter(o=>!boats.includes(o));disc=RG.map(([,r],i)=>{const g=new THREE.Group();cyl(g,i%2?'#d3c3a5':'#e8ddc3',0,-.3-i*.0,0,r,.6-.02*(RG.length-i),44);root.add(g);return g;});
      for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;cyl(disc[RG.length-1],'#7f776b',Math.cos(a)*.4,-2.6,Math.sin(a)*.4,.16,4.4,8);}
      const s=new THREE.Shape();s.moveTo(0,1.3);s.lineTo(1,0);s.lineTo(.4,0);s.lineTo(.4,-1.3);s.lineTo(-.4,-1.3);s.lineTo(-.4,0);s.lineTo(-1,0);arrow=mesh(new THREE.Group(),new THREE.ShapeGeometry(s),flat('#ffffff',{transparent:true,opacity:.75}));arrow.rotation.order='YXZ';arrow.rotation.x=-Math.PI/2;arrow.position.y=.07;root.add(arrow);
      P=cast(root);for(const p of P){p.sh=ringMesh();p.sh.scale.setScalar(1.5);p.sh.position.y=.06;p.sh.material.color.set('#fff6e0');p.g.add(p.sh);}ring=ringMesh();root.add(ring);
      this.arma=async()=>{const [e,c,t]=await Promise.all([kit('malecon'),kit('mar_cosas'),texa('mar')]);borra(viejo,disc,boats);
        mar=t;piso(root,t,0,-4.1,-20,160,120,5,'#ffffff');pon(root,e.Acantilado);for(let i=-6;i<=6;i++)pon(root,e['Torre_'+(1+(hash(i+9)*4|0))],i*6.6,5.6,-34);
        disc.forEach((d,i)=>{d.mt=propio(pon(d,e['Anillo_'+(i+1)]),m=>{m.emissive.set('#000');});});pon(disc[6],e.Pilote);
        [[c.Bote_1,-10.5,-5,.4,1.5],[c.Bote_2,11,-8,-.5,1.5],[c.Vector_Surfista,10.2,1.5,-.5,1.25]].forEach(([g,x,z,r,s],i)=>{boats[i].position.set(x,-3.8,z);pon(boats[i],g,0,i===2?-.1:0,0,r,s);});
        [[c.Boya,-9.6,4],[c.Boya,8.6,-13],[c.Pelicano,-11,-.5]].forEach(([g,x,z],i)=>pon(root,g,x,-4,z,i+.6,1.3));};
    },
    start(){P.forEach(p=>{p.reset();p.vy=0;p.gone=false;});disc.forEach(d=>{d.position.y=0;d.v=0;d.rotation.set(0,0,0);d.visible=true;});ring.material.color.set(CAST[cfg.who][1]);},
    draw(w,dt,T){
      frameCam([0,.4,.5],[0,9.6,7.6],12.6,11,40);boats.forEach((b,i)=>{b.position.y=-3.8+Math.sin(T*1.4+i)*.14;b.rotation.z=Math.sin(T+i)*.06;});
      const soon=Sims.malecon.next(w)<2;disc.forEach((d,i)=>{if(i<w.ring){d.v-=14*dt;d.position.y+=d.v*dt;d.rotation.z+=dt*.25;if(d.position.y<-9)d.visible=false;}else d.position.y=soon&&i===w.ring?-.03+Math.sin(T*46)*.03:0;
        d.children[0].material=mat(soon&&i===w.ring&&Math.sin(T*16)>0?'#e8261f':i%2?'#d3c3a5':'#e8ddc3');if(d.mt)d.mt.emissive.set(soon&&i===w.ring&&Math.sin(T*16)>0?'#c01408':'#000000');});if(mar)mar.offset.set(T*.02,Math.sin(T*.5)*.04);
      const g=w.P.wind?Sims.malecon.gust(w):null;arrow.visible=!!g;if(g){arrow.rotation.y=Math.atan2(-g.d[0],-g.d[1]);const q=g.on?(T*3%1)*3-1.5:0;arrow.position.x=g.d[0]*q;arrow.position.z=g.d[1]*q;arrow.scale.setScalar(Math.min(1.3,w.rad*.42));arrow.material.opacity=g.on?.8:.3+.3*Math.sin(T*18);if(g.on&&Math.random()<.5)burst(-g.d[0]*6+(Math.random()-.5)*7,.8,-g.d[1]*6+(Math.random()-.5)*7,'#ffffff',1,2,.07,2);}
      P.forEach((p,i)=>{const o=w.r[i];
        if(o.out){if(!p.gone){p.vy-=16*dt;p.g.position.x+=o.vx*dt;p.g.position.z+=o.vz*dt;p.g.position.y+=p.vy*dt;p.g.rotation.x+=6*dt;p.face(1);p.arm(0,-.6,1.7,0);p.arm(1,.6,1.7,0);if(p.g.position.y<-4.1){p.gone=true;p.g.visible=false;burst(p.g.position.x,-3.9,p.g.position.z,'#dff3f0',18,7,.22);SFX.listo?SFX.play('agua',mine(i)?1:.6):tone(300,60,.35,.12,'triangle');}}tags[i].style.display='none';p.sh.visible=false;if(mine(i))ring.visible=false;return;}
        p.g.position.set(o.x,0,o.z);p.g.rotation.y=lerpA(p.g.rotation.y,Math.atan2(o.fx,o.fz),dt*16);p.walk(o.stun||o.dash?0:Math.min(1,Math.hypot(o.vx,o.vz)/4.6),T,i);p.sh.visible=o.br;
        p.body.rotation.x=o.dash?.55:o.stun?-.5:0;p.body.scale.set(o.br?1.18:1,o.br?.85:1,o.br?1.18:1);if(o.dash){p.arm(0,-.2,1,.75);p.arm(1,.2,1,.75);}if(o.br){p.arm(0,-.65,.7,.3);p.arm(1,.65,.7,.3);}
        p.face(o.stun?1:Math.hypot(o.x,o.z)>w.rad-.7?.6:0);tag(i,o.x,2,o.z);if(mine(i)){ring.visible=true;ring.position.set(o.x,.05,o.z);}});
    },
    hud(w){const me=w.r[cfg.who],al=w.r.filter(o=>!o.out).length,n=Sims.malecon.next(w),g=w.P.wind?Sims.malecon.gust(w):null;chips(w.r.map(o=>({v:o.out?'✕':o.ko,out:o.out})));
      warn(state!=='run'?'':g?(g.on?'¡Viento!':'¡Viene viento!'):n<2?'¡Se cae el borde!':w.time<2.2?'¡Tíralos al mar!':'');const e=Math.hypot(me.x,me.z);
      bar(null,'',me.out?'':me.bcd>.35?'Cansado de plantarte':me.dcd?'':'');danger(!me.out&&e>w.rad-.8?(e-w.rad+.8)*.7:0);
      return {k:n<90?clamp(n/9,0,1):0,info:al>1?'Quedan '+al:'¡Terminó!'};},
    fx(f){const m=mine(f.i)||mine(f.j);if(f.k==='dash'&&mine(f.i))tone(300,700,.12,.09);if(f.k==='hit'){burst(f.x,1,f.z,f.br?'#fff6e0':'#f3b200',m?10:5,4);tone(f.br?520:190,f.br?300:60,.16,m?.25:.09,'triangle');if(m){VM.jolt=.7;rumble(180,.9);}if(f.br&&m)pop(mine(f.i)?'¡Rebotó!':'¡Se plantó!',f.x,2,f.z,'#f7dc85');}if(f.k==='ring'){tone(120,50,.5,.2,'sawtooth');VM.jolt=.6;}if(f.k==='wind')tone(900,500,1.2,.05,'sine');if(f.k==='out'){tone(800,180,.6,mine(f.i)?.18:.08,'sine');if(mine(f.i))rumble(450,1);else if(mine(f.by))pop('¡Al agua!',0,2.4,0,'#f7dc85');}},
    fell:o=>'¡Al agua! Duraste '+Math.round(o.outT)+' s'};
})();

/* ===== Vector dice ===== */
const POSES=[ // parado, sentado, echado, posando
  (p,T)=>{p.arm(0,-.34,.5,.05);p.arm(1,.3,1.62,.3);},
  (p,T)=>{p.body.position.y=-.33;for(const l of p.legs)l.rotation.x=-1.5;p.arm(0,-.2,.62,.5);p.arm(1,.2,.62,.5);},
  (p,T)=>{p.body.rotation.z=1.5;p.body.position.set(.85,.32,0);p.arm(0,-.45,1.5,.1);p.arm(1,.2,1.7,.25);},
  (p,T)=>{p.body.rotation.z=.16;p.legs[1].rotation.z=.4;p.head.rotation.z=-.25;p.arm(0,-.42,.78,.12);p.arm(1,.5,2.05,.1);}];
function posing(p,k,T){p.body.position.set(0,0,0);p.body.rotation.set(0,0,0);p.head.rotation.set(0,0,0);for(const l of p.legs)l.rotation.set(0,0,0);if(k<0){p.arm(0,-.48,.58,.08);p.arm(1,.48,.58,.08);p.body.position.y=Math.abs(Math.sin(T*3))*.02;}else POSES[k](p,T);}
VM.games.dice=(()=>{
  let P,vec,ring,spots,tapas,refl;const X=i=>ROW[slot(i)]*1.75;
  return {name:'Vector dice',desc:'Haz la pose solo si la orden empieza con “Vector dice”. Si te mueves cuando no lo dijo, te equivocas o te demoras, quedas fuera.',
    ctl:{pose:true},sky:'#3a0d10',
    build(root){
      box(root,'#6b3a2a',0,-.15,0,30,.3,9);box(root,'#4c2519',0,-.6,4.6,30,1.2,.3);for(let i=-11;i<=11;i++)cyl(root,i%2?'#a80f12':'#d50302',i*1.15,4,-4,.62,9,10);box(root,'#f3b200',0,7.6,-3.4,30,.5,.6);
      cyl(root,'#f3b200',0,.2,-2,1.7,.4,28);cyl(root,'#d50302',0,.5,-2,1.4,.3,28);spots=[-5,5].map(x=>{const m=mesh(root,new THREE.ConeGeometry(1.9,9,24,1,true),flat('#fff2c4',{transparent:true,opacity:.13,depthWrite:false}),x*.45,4.4,-2.2);m.rotation.z=-x*.07;return m;});
      for(let i=-6;i<=6;i++)sph(root,flat('#ffe9a8'),i*1.6,.02,4.45,.09,6);
      vec=person('#f1d579',{vector:true,pants:'#d9bb5a'});vec.g.position.set(0,.65,-2);vec.g.scale.setScalar(1.4);const viejo=root.children.filter(o=>!spots.includes(o)&&o.position.y!==-.6);root.add(vec.g);P=cast(root);ring=ringMesh();root.add(ring);
      this.arma=async()=>{const [e,c]=await kits('teatro','teatro_cosas');borra(viejo);for(const k of['Escenario','Telon','Podio','Letrero_Show','Focos_Piso'])pon(root,e[k]);
        tapas=ROW.map(q=>[pon(root,e.Trampa_Izq,q*1.75-.65,0,1.6),pon(root,e.Trampa_Der,q*1.75+.65,0,1.6)]);box(root,'#0c0606',0,-3.2,1.6,24,.1,6).fijo=true;
        for(const s of[-1,1]){pon(root,c.Parlante,s*4.6,0,-2.9,-s*.25,1.3);pon(root,c.Parlante,s*6.6,0,-2.6,-s*.35,1.3);}pon(root,c.Trofeo,-4.6,1.64,-2.9,.3,1.5);pon(root,c.Microfono_Pie,-1.05,.65,-1.35,.2);
        for(const s of spots)s.material.opacity=.055;refl=[-3.4,3.4].map(x=>pon(root,c.Reflector,x,6.6,-1.6,0,1.2));};
    },
    start(){vec.g.rotation.set(0,0,0);P.forEach((p,i)=>{p.reset();p.g.position.set(X(i),0,1.6);p.trap=0;});ring.visible=true;ring.position.set(0,.03,1.6);ring.material.color.set(CAST[cfg.who][1]);},
    draw(w,dt,T){
      {const s=innerHeight<=480,t=inp.dev==='touch',tl=innerHeight>innerWidth;frameCam([0,1.75,-.2],[0,1.9,9],9.6,4.9,36,{t:s?150:tl?215:236,b:t?(tl?215:6):66,r:t&&!tl?310:0});};const c=w.c[w.k];posing(vec,w.on&&c?c.show:-1,T);vec.face(w.on?.7:0,1);spots.forEach((s,i)=>s.rotation.z=(i?-.35:.35)+Math.sin(T*1.6+i*2)*.12);if(refl)refl.forEach((r,i)=>r.rotation.set(.7,(i?-.6:.6)+Math.sin(T*1.6+i*2)*.25,0,'YXZ'));if(tapas)tapas.forEach((t,q)=>{const i=P.findIndex((_,k)=>slot(k)===q),k=w.r[i].out?Math.min(1,P[i].trap*7)*1.5:0;t[0].rotation.z=-k;t[1].rotation.z=k;});
      P.forEach((p,i)=>{const o=w.r[i];if(o.out){p.trap+=dt;p.g.position.y=-14*Math.max(0,p.trap-.35)**2;p.face(1);posing(p,-1,T);p.arm(0,-.5,1.8,0);p.arm(1,.5,1.8,0);p.g.visible=p.g.position.y>-5;tags[i].style.display='none';if(mine(i))ring.visible=false;return;}
        posing(p,w.time-o.poseT<1?o.pose:-1,T+i);p.face(w.time-o.bad<1&&o.bad?1:0,o.act&&w.on?.6:0);tag(i,X(i),2.05,1.6);});
    },
    hud(w){const me=w.r[cfg.who],c=w.c[w.k],R=Sims.dice;chips(w.r.map(o=>({v:o.out?'✕':w.P.lives>1?'♥'.repeat(o.lives):o.ok,out:o.out})));
      const s=$('say');s.hidden=!(w.on&&c&&state!=='menu');if(!s.hidden){txt('sayA',c.says?'Vector dice':R.FAKE[c.fake]);txt('sayB','¡'+R.POSE[c.pose]+'!');const k='p'+c.pose;if($('sayK').dataset.k!==k)$('sayK').dataset.k=k;}
      warn('');bar(null,'',me.out||!w.time?'':me.bad&&w.time-me.bad<1.1?me.why:'');document.querySelectorAll('#dia button').forEach((b,i)=>b.classList.toggle('on',w.time-me.poseT<.22&&me.pose===i));
      return {k:w.on&&c?1-(w.time-c.t0)/c.win:1,info:'Orden '+Math.min(w.k+1,w.c.length)+' de '+w.c.length};},
    fx(f){const m=mine(f.i);if(f.k==='cmd')tone(f.says?520:500,f.says?780:760,.13,.11);if(f.k==='ok'&&m)tone(880,1320,.1,.1);if(f.k==='hold'&&m){tone(660,990,.12,.09);pop('¡Bien ahí!',X(f.i),2.3,1.6,'#f7dc85');}if(f.k==='fail'||f.k==='out'){if(m){laugh();rumble(400,.9);pop(f.why,X(f.i),2.3,1.6,'#ff8a80');}else tone(300,120,.25,.06,'sawtooth');}},
    fell:o=>o.why+'. Aguantaste '+o.ok+(o.ok===1?' orden':' órdenes')};
})();

/* ===== Pajaritos Vector ===== */
VM.games.pajaros=(()=>{
  let pool,cur,vec,peek=0,flash,ledge,root0,ray=new THREE.Raycaster(),pl=new THREE.Plane(v3(0,0,1),0),q=v3(),q2=new THREE.Vector2();const map=new Map();
  const bird=root=>{const g=new THREE.Group(),b=sph(g,'#f1d579',0,0,0,.44,14),w=[-1,1].map(s=>{const a=new THREE.Group();a.position.x=s*.36;const m=box(a,'#e0be55',s*.3,0,-.05,.62,.07,.36);g.add(a);a.m=m;return a;}),face=new THREE.Group();g.add(face);
    for(const s of[-1,1]){const e=sph(face,'#ffffff',s*.16,.08,.38,.09,8);sph(e,'#1a1414',0,0,.07,.045,6);mesh(face,new THREE.TorusGeometry(.13,.026,6,14),'#1a1414',s*.165,.08,.43);}box(face,'#1a1414',0,.08,.46,.08,.03,.03);box(face,'#ffffff',0,-.15,.4,.24,.07,.05);
    const hair=mesh(g,new THREE.SphereGeometry(.46,12,8,0,7,0,1.15),'#1a1414',0,.02,-.02);const beak=mesh(g,new THREE.ConeGeometry(.1,.26,8),'#f39a1f',0,-.02,.5);beak.rotation.x=Math.PI/2;const eye=[-1,1].map(s=>sph(g,'#1a1414',s*.15,.1,.4,.05,6));
    root.add(g);g.visible=false;return{g,b,w,face,hair,beak,eye,id:-1};};
  const cross=(root,i)=>{const g=new THREE.Group(),c=CAST[i][1],o={depthTest:false,fog:false,transparent:true};mesh(g,new THREE.RingGeometry(.3,.37,24),flat(c,o));for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=box(g,flat(c,o),x*.4,y*.4,0,x?.24:.07,x?.07:.24,.01);}const d=mesh(g,new THREE.CircleGeometry(.05,10),flat('#ffffff',o));g.traverse(m=>m.renderOrder=20+(mine(i)?5:0));root.add(g);return g;};
  return {name:'Pajaritos Vector',desc:'Dispara a los pájaros con cara de Vector. Los rojos valen 30, los amarillos 10 y las palomas grises te quitan 15. Tres tiros y recargas.',
    ctl:{aim:true,a:'Disparar',b:'Recargar'},
    build(root){root0=root;
      for(let i=-8;i<=8;i++){const k=hash(i+70),h=2+k*4.5;box(root,COL[(k*83|0)%7],i*4.2,h/2-3,-16-k*8,4,h+3,5);if(k>.4)box(root,'#3d4348',i*4.2,h-2.6,-13.4-k*8,1,1,.1);if(k>.6)cyl(root,'#4d5a78',i*4.2,h-.9,-15-k*8,.7,1.3,12);}
      ledge=new THREE.Group();root.add(ledge);box(ledge,'#b0563f',0,-8.35,1.2,60,16,.5);box(ledge,'#d3c3a5',0,-.3,1.2,44,.16,.7);
      for(const x of[-7.4,7.4])cyl(root,'#6e6a66',x,1.6,-1.6,.06,5,8);tube(root,'#e8ddc3',v3(-7.4,3.6,-1.6),v3(7.4,3.6,-1.6),.02);[[-5,'#e8ddc3',1],[-3.4,'#8d9aa3',.8],[2.9,'#b0563f',.9],[4.6,'#e8ddc3',1.2],[6,'#7f8f7d',.8]].forEach(([x,c,h])=>box(root,c,x,3.55-h/2,-1.6,1,h,.05));
      const viejo=[...root.children];pool=Array.from({length:22},()=>bird(root));vec=person('#f1d579',{vector:true});vec.g.position.set(0,-3,.4);root.add(vec.g);cur=CAST.map((_,i)=>cross(root,i));
      this.arma=async()=>{const [e,c]=await kits('azoteas','pajaros');borra(viejo);pon(root,e.Muro);pon(root,e.Muro,30);pon(root,e.Muro,-30);for(const x of[-30,0,30])for(const y of[-5.8,-11.6])pon(root,e.Muro,x,y);pon(root,e.Cordel);pon(root,e.Cerro,0,1.5,0);
        for(let i=-6;i<=6;i++)pon(root,e['Azotea_'+(1+(i+10)%5)],i*4.7,-4.4-hash(i+7)*1.6,-13-hash(i+70)*4);for(let i=-7;i<=7;i++)pon(root,e['Azotea_'+(1+(i*2+15)%5)],i*5.4+2,-3-hash(i+17)*1.4,-22-hash(i+30)*3);
        for(const b of pool){borra(b.g);b.mo=['Pajaro','PajaroRojo','Paloma'].map(n=>[pon(b.g,c[n+'_Cuerpo']),...b.w.map((a,k)=>{const q=pon(a,c[n+'_Ala']);if(!k)q.scale.x=-1;return q;})]);b.mo.forEach((L,k)=>L.forEach(o=>o.visible=k===0));}};
    },
    start(){map.clear();for(const b of pool){b.g.visible=false;b.id=-1;b.fall=0;}peek=0;cur.forEach((c,i)=>c.scale.setScalar(w.r[i].aus?.0001:mine(i)?1.25:.7));inp.cx=0;inp.cy=0;},
    pre(){frameCam([0,3.6,0],[0,0,10],13.2,8.2,40,{b:inp.dev==='touch'&&innerHeight>innerWidth?90:6});q2.set(inp.mx,inp.my);ray.setFromCamera(q2,cam);if(ray.ray.intersectPlane(pl,q)){inp.ax=q.x;inp.ay=q.y;}inp.as=inp.dev==='touch'?.32:inp.dev==='pad'?.2:.05;},
    draw(w,dt,T){this.pre();const live=new Set(w.b.map(b=>b.id));
      for(const b of w.b){let m=pool.find(p=>p.id===b.id);if(!m){m=pool.find(p=>p.id<0);if(!m)continue;m.id=b.id;m.fall=0;m.g.visible=true;m.g.rotation.set(0,0,0);const c=['#f1d579','#e8261f','#c9ced2'][b.k],d=['#e0be55','#a80f12','#a9b0b5'][b.k];m.b.material=mat(c);if(m.mo)m.mo.forEach((L,k)=>L.forEach(o=>o.visible=k===b.k));m.w.forEach(a=>a.m.material=mat(d));m.face.visible=m.hair.visible=b.k<2;m.beak.visible=b.k===2;m.eye.forEach(e=>e.visible=b.k===2);}
        m.g.position.set(b.x,b.y,0);m.g.scale.setScalar(b.r/.52);m.g.rotation.y=clamp(b.vx*.14,-.5,.5);m.g.rotation.z=clamp(-b.vx*.05,-.25,.25);const f=Math.sin(T*(b.k===1?34:22)+b.ph)*.8;m.w[0].rotation.z=-f;m.w[1].rotation.z=f;}
      for(const m of pool)if(m.id>=0&&!live.has(m.id)){if(!m.fall){m.id=-1;m.g.visible=false;}else{m.fall+=dt;m.vy-=18*dt;m.g.position.y+=m.vy*dt;m.g.rotation.z+=12*dt;if(m.g.position.y<-2){m.id=-1;m.fall=0;m.g.visible=false;}}}
      cur.forEach((c,i)=>{const o=w.r[i];c.visible=state!=='menu';const me=mine(i)&&!ghost;c.position.set(me?inp.ax:o.ax,me?inp.ay:o.ay,0);c.rotation.z=o.rl?T*9:0;const s=(mine(i)?1.25:.7)*(1+o.cd*2.4);c.scale.setScalar(s);});
      peek=Math.max(0,peek-dt);const k=Math.min(1,peek*5,(1.1-peek)*6);vec.g.position.y=-3.3+2.5*Math.max(0,k);vec.g.scale.setScalar(1.25);vec.body.rotation.z=Math.sin(T*26)*.08*(peek>0);vec.face(.8,1);vec.arm(0,-.5,1.6,.2);vec.arm(1,.5,1.6,.2);
    },
    hud(w){const me=w.r[cfg.who];noTags();chips(w.r.map(o=>({v:o.score})));warn(state!=='run'?'':w.time<2.4?'¡Dispara!':me.run>=3?'Racha de '+me.run:'');bar(null,'',me.rl?'Recargando':'Tiros: '+me.ammo);return{k:1-w.time/w.P.T,info:Math.max(0,Math.ceil(w.P.T-w.time))+' s'};},
    fx(f,w){const m=mine(f.i);if(f.k==='hit'){const b=pool.find(p=>p.id===f.id);if(b){b.fall=.01;b.vy=4;}burst(f.x,f.y,.3,['#f1d579','#e8261f','#c9ced2'][f.b],m?12:6,4);pop((f.p>0?'+':'')+f.p,f.x,f.y+.5,0,CAST[f.i][1]);if(m){f.p<0?tone(220,90,.35,.16,'sawtooth'):tone(500,f.b===1?1500:1000,.13,.14);rumble(110,.8);}}
      if(f.k==='miss'&&m){tone(180,60,.09,.18,'triangle');if(!peek){vec.g.position.x=clamp(f.x,-5,5);peek=1.1;laugh();pop('¡JA JA!',vec.g.position.x,2.2,.4,'#f7dc85');}}}};
})();
VM.order=['combi','puerta','ceviche','malecon','dice','pajaros'];
