/* TABLERO VECTOR. Por turnos, con la cámara encima del que juega. Dos modos: 'carrera' (primero en llegar a la meta) y 'puntaje' (más plata al acabar las rondas).
   El anfitrión lleva el guion con las mismas etapas de la copa; aquí se dibujan las que empiezan con t_. */
const TAB=(()=>{
  const root=new THREE.Group();root.visible=false;scene.add(root);let listo=null,K={},P=[],vec,mapa={},M=null,dado,num=null,numV='',camP=v3(0,16,20),camT=v3(),et='',px=[],glob,sol,combi,marco,trof={},cam0=v3(),foto=false,mon=[],pun;
  const nom=i=>CAST[i][0],R=()=>Math.random(),ri=n=>R()*n|0;
  /* ---- el recorrido ---- */
  const CP={puntaje:{c:true,p:[[0,12],[10,12.5],[18,8],[18.5,0],[13,-7],[4,-8],[-4,-6],[-11,-9.5],[-18.5,-5],[-18.5,4],[-12,10.5]],n:34,at:[[4,10,[13,3]],[17,23,[-9,-2]]],b:{Centro:[1,3.6],Gamarra:[11.5,3.4],Javier_Prado:[3,-14.5],Costa_Verde:[-11,2.6],Callao:[-24.5,-9.5]}},
    carrera:{c:false,p:[[-19,12],[-8,12.8],[4,11.2],[15,12],[19.5,6.5],[13,2.4],[3,4],[-8,2.8],[-18,3.4],[-20,-3.5],[-12,-7.5],[-1,-6],[9,-7.6],[19,-5.5]],n:31,at:[[7,12,[10,7]],[17,22,[-13,-2]]],b:{Centro:[-2,7.8],Gamarra:[8.4,-1.8],Javier_Prado:[4,-14],Costa_Verde:[-25.5,1.5],Callao:[-14,-14]}}};
  const PAT=['normal','premio','trampa','normal','objeto','premio','combi','normal','minijuego','trampa','premio','normal','peaje','objeto'];
  function arma(modo){const d=CP[modo],cu=new THREE.CatmullRomCurve3(d.p.map(([x,z])=>v3(x,0,z)),d.c,'centripetal'),N=d.n,q=cu.getSpacedPoints(d.c?N:N-1).slice(0,N),n={};
    q.forEach((p,i)=>{let k=PAT[i%PAT.length];const ce=b=>Math.hypot(p.x-d.b[b][0],p.z-d.b[b][1])<8.4;if(k==='normal'||k==='objeto'){if(ce('Costa_Verde')&&i%2)k='viento';else if(ce('Javier_Prado')&&i%2)k='trafico';else if(ce('Gamarra'))k='objeto';}if(i===0)k='salida';if(!d.c&&i===N-1)k='meta';n[i]={id:i,x:p.x,z:p.z,k,s:d.c?[(i+1)%N]:i<N-1?[i+1]:[],a:d.c?(i+N-1)%N:Math.max(0,i-1),pr:i};});
    d.at.forEach(([a,b,m],j)=>{const A=n[a],B=n[b],cv=new THREE.QuadraticBezierCurve3(v3(A.x,0,A.z),v3(m[0],0,m[1]),v3(B.x,0,B.z)),c=3,pts=cv.getSpacedPoints(c+1).slice(1,-1),b0=100*(j+1);pts.forEach((p,i)=>{n[b0+i]={id:b0+i,x:p.x,z:p.z,k:['trampa','peaje','trampa'][i],s:[i<c-1?b0+i+1:b],a:i?b0+i-1:a,pr:a+(b-a)*(i+1)/(c+1),at:1};});A.s.push(b0);A.fork=1;});return{n,N,modo,b:d.b,c:d.c};}
  const pr=(m,s,i)=>m.n[s.pos[i]].pr+(s.vu?s.vu[i]*0:0);
  /* ---- lugar ---- */
  const CAS={normal:'Casilla_Normal',premio:'Casilla_Premio',trampa:'Casilla_Trampa',peaje:'Casilla_Peaje',combi:'Casilla_Combi',objeto:'Casilla_Objeto',minijuego:'Casilla_Minijuego',salida:'Casilla_Salida',meta:'Casilla_Salida',viento:'Casilla_Normal',trafico:'Casilla_Combi'};
  const carga=()=>listo||(listo=(async()=>{const[t,b,o,pm,co,ve,ed,f,mar]=await Promise.all([kit('tablero'),kit('barrios'),kit('mar_props'),kit('premios'),kit('costa'),texa('vereda'),kit('edificios'),kit('fiesta'),texa('mar'),COPA.carga()]);K={t,b,o,pm,co,f};
    {const su=piso(root,ve,0,-.03,12,72,80,3.4,'#ffffff');su.material=su.material.clone();su.material.color.setRGB(1.75,1.6,1.15);}const ma=piso(root,mar,0,-.5,-4,260,220,6,'#ffffff');ma.name='mar';for(const[x,z,w,d]of[[0,52.2,72.6,.8],[0,-28.2,72.6,.8],[36.2,12,.8,80],[-36.2,12,.8,80]]){const m=box(root,'#7a4526',x,.05,z,w,.9,d);m.fijo=true;}
    for(const[x,z,s]of[[-22,-23,1.5],[-5,-25,1.7],[13,-24,1.6],[28,-22,1.4]])pon(root,b.Cerro_Casitas,x,0,z,0,s);sol=pon(root,b.Sol_Vector,6,13,-33,0,3.2);glob=pon(root,b.Globo_Vector_Aereo,-8,8,-14,0,1.6);for(const[x,y,z,s]of[[-20,13,-28,1.3],[20,15,-30,1.6],[-34,11,-10,1.2],[33,12,-6,1.2]])pon(root,b.Nube,x,y,z,0,s).nube=1;
    vec=vecG(root,1.2);vec.so=mesh(root,new THREE.PlaneGeometry(1.8,1.2),sombraMat());vec.so.rotation.x=-Math.PI/2;
    P=CAST.map(([,c],i)=>{const p=person(c,{who:RIG.names[i]});root.add(p.g);p.so=mesh(root,new THREE.PlaneGeometry(1.5,1.05),sombraMat());p.so.rotation.x=-Math.PI/2;px[i]={x:0,z:0,y:0};return p;});
    dado=pon(root,t.Dado,0,0,0,0,.95);combi=new THREE.Group();root.add(combi);pon(combi,t.Combi_Mini,0,.18,0,0,1.5);for(const x of[-.72,.72])for(const z of[-.55,.55])pon(combi,t.Combi_Mini_Rueda_A,x,.27,z,0,1.5);
    marco=pon(root,pm.Marco_Foto,0,0,0,0,1.55);for(const n of['Lloron','Peaje','Soplon','Suerte','Campeon'])trof[n]=pon(root,pm['Trofeo_'+n],0,-9,0,0,1.5);pun=pon(root,t.Cartel_Pregunta,0,-20,0,0,1.3);mon=Array.from({length:8},()=>pon(root,f.Moneda,0,-20,0,0,1.6));
    for(const m of Object.keys(CP))monta(m);TAB.listo=true;})().catch(x=>{listo=null;console.warn('Tablero:',x.message);}));
  function monta(m){const g=new THREE.Group();g.visible=false;root.add(g);const a=arma(m),{t,b}=K;const baja=[];mapa[m]={...a,g,baja};
    for(const k in a.b){const[x,z]=a.b[k];baja.push([pon(g,b['Barrio_'+k],x,.02,z),x,z,3.6]);}const lib=(x,z,r)=>Object.values(a.n).every(q=>Math.hypot(q.x-x,q.z-z)>r&&!(Math.abs(q.x-x)<3.4&&z-q.z>0&&z-q.z<8.5))&&Object.values(a.b).every(q=>Math.max(Math.abs(q[0]-x),Math.abs(q[1]-z))>r+2.6);
    for(const q of Object.values(a.n)){const c=pon(g,t[CAS[q.k]],q.x,.22,q.z,0,1.12);if(q.k==='viento'){propio(c,o=>o.color.set('#9fe8ff'));const e=pon(g,K.o.Corriente_Aire,q.x,.4,q.z,0,.4);e.gira=1;q.gi=e;}if(q.k==='trafico')propio(c,o=>o.color.set('#ffb45a'));if(q.k==='meta'){const w=pon(g,K.pm.Marco_Foto,q.x+1.9,.1,q.z,-Math.PI/2*0,.01);w.visible=false;for(const s of[-1,1]){box(g,'#c8261c',q.x+s*1.5,1.7,q.z-.2,.22,3.4,.22).fijo=true;}for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(g,(i+j)%2?'#ffffff':'#1a1414',q.x-1.5+(i+.5)*.3,3.1+j*.3,q.z-.2,.3,.3,.14).fijo=true;const l=letrero('META',.8,'#ff3b30',4);l.position.set(q.x,3.75,q.z-.2);g.add(l);}
      for(const s of q.s){const r=a.n[s],dx=r.x-q.x,dz=r.z-q.z,L=Math.hypot(dx,dz),c=pon(g,t.Camino_Recto,q.x+dx/2,.02,q.z+dz/2,-Math.atan2(dz,dx));c.scale.set(L/2,1,q.at||r.at?.6:.95);if(q.at||r.at)propio(c,o=>o.color.set('#ff9d86'));}if(q.fork){const r=a.n[q.s[1]],c=pon(g,t.Flecha_Camino,q.x+(r.x-q.x)*.5,.7,q.z+(r.z-q.z)*.5,Math.atan2(r.x-q.x,r.z-q.z),.8);brilla(c);}}
    const r=Sims.rng(m==='carrera'?11:5),pr0=[['Panel_Vector',b,3],['Pedestal_Vector',b,1.6],['Caseta_Peaje',t,1.7],['Paradero',t,1.8],['Panel_Vector',b,3],['Pedestal_Vector',b,1.6],['Palmera',null,1.2]];let k=0,int=0;while(k<13&&int++<2500){const x=(r()*2-1)*24,z=-16+r()*30,[n0,s,rd]=pr0[k%pr0.length];if(!lib(x,z,rd))continue;const G=s?s[n0]:null;if(G){baja.push([pon(g,G,x,0,z,(r()-.5)*.5,n0==='Panel_Vector'?.85:1),x,z,1.8]);if(n0==='Pedestal_Vector'){const v=vecG(g,1);v.g.position.set(x,1.86,z);baja.push([v.g,x,z,1.2]);v.anim=['disco','gana','samba'][k%3];}}k++;}}
  /* ---- dónde se para cada uno: si comparten casilla se acomodan alrededor ---- */
  let fr=-1;function sitio(s,i,nd){const q=M.n[nd],L=[0,1,2,3,4].filter(j=>s.pos[j]===nd),n=L.length;if(n<2||!L.includes(i))return[q.x,q.z];if(i===fr)return[q.x,q.z+.55];const O=L.filter(j=>j!==fr),k=O.indexOf(i),m=O.length,w=(k-(m-1)/2);return[q.x+w*(m>2?.95:1.15)+(m===1&&fr>=0&&L.includes(fr)?-.95:0),q.z-.35-Math.abs(w)*.1];}
  const TX={normal:'',premio:'¡Premio!',trampa:'¡Trampa!',peaje:'¡Peaje!',combi:'¡A la combi!',objeto:'¡Objeto!',minijuego:'¡Doble en el próximo juego!',salida:'Salida',viento:'¡Viento de la Costa Verde!',trafico:'¡Tráfico en la Javier Prado!',meta:'¡META!'};
  const OBJ={doble:'Doble dado',escudo:'Escudo',robo:'Mano larga',cambio:'Cambiazo'};
  function pone(on){root.visible=on;if(on){scene.background.set('#9ed0ea');scene.fog.color.set('#9ed0ea');scene.fog.near=46;scene.fog.far=120;hemi.intensity=2.4;gl.style.filter='';}else{scene.fog.near=38;scene.fog.far=120;for(const p of P)if(p)p.gorro=null;}}
  /* ---- dibujo ---- */
  function draw(e,t,dt,T,ap){
    if(!TAB.listo)return;const s=e.s,k=e.tipo,W=innerWidth,H=innerHeight,tl=H>W,F=tl?1.12:1;if(!M||M.modo!==s.modo){for(const m in mapa)mapa[m].g.visible=m===s.modo;M=mapa[s.modo];}const nuevo=et!==e.id,nuevo0=nuevo&&e.corte;if(nuevo){et=e.id;dado.hit=0;foto=false;}
    cam.clearViewOffset();cam.aspect=W/H;cam.fov=tl?56:42;cam.updateProjectionMatrix();glob.position.set(Math.sin(T*.12)*16,8.5+Math.sin(T*.7)*.5,-13+Math.cos(T*.12)*4);sol.rotation.z=Math.sin(T*.6)*.12;for(const q of Object.values(M.n))if(q.gi)q.gi.rotation.y=T*3;
    const fo=k==='t_foto',pm=k==='t_premio',hab=!!(ap.linea());marco.visible=fo;for(const n in trof)trof[n].visible=pm&&e.tr===n||fo&&n==='Campeon';dado.visible=false;pun.visible=k==='t_sino';combi.visible=false;for(const m of mon)m.visible=false;
    const w=e.who;fr=w;let foc=null;
    P.forEach((p,i)=>{const q=px[i];p.anim=null;p.una=0;p.g.visible=true;p.gorro=null;p.g.scale.setScalar(1.12);p.body.rotation.set(0,0,0);p.body.position.set(0,0,0);p.head.rotation.set(0,0,0);p.arm(0,-.52,.55,.08);p.arm(1,.52,.55,.08);p.face(0);
      const ps=(e.s0||s).pos,[ax,az]=sitio(e.s0||s,i,ps[i]);let x=ax,z=az,y=.24,mv=null;const C=k==='t_mueve'&&i===w?e.cam:k==='t_todos'?e.cams[i]:null;
      if(C&&C.length){const v=e.vel||.36,u=clamp((t-(e.esp||.25))/v,0,C.length),j=Math.min(C.length-1,u|0),f=u>=C.length?1:u-j,A=j?M.n[C[j-1]]:{x:ax,z:az},b0=M.n[C[j]],fin=j===C.length-1,[bx,bz]=fin?sitio(s,i,C[j]):[b0.x,b0.z];if(u<C.length&&t>(e.esp||.25)){x=lerp(A.x,bx,f);z=lerp(A.z,bz,f);y=.24+Math.sin(f*3.14)*.85;mv=[bx-A.x,bz-A.z];p.walk(.8,T,i);p.arm(0,-.6,1.2,.1);p.arm(1,.6,1.2,.1);if(p.pj!==j+e.id){p.pj=j+e.id;SFX.play('salto',i===w||k==='t_todos'?.45:.2,1+j*.05);}}else if(u>=C.length){x=bx;z=bz;if(p.pl!==e.id){p.pl=e.id;SFX.play('golpe',.35,1.2);burst(x,.3,z,CAST[i][1],8,2.6,.1);}}
        if(e.veh==='combi'){p.g.visible=!(u>0&&u<C.length);combi.visible=combi.visible||(u>0&&u<C.length);if(!p.g.visible){combi.position.set(x,.2+Math.abs(Math.sin(T*18))*.06,z);if(mv)combi.rotation.y=-Math.atan2(mv[1],mv[0]);}}}
      else if(k==='t_salto'&&e.qs.includes(i)){const u=clamp((t-.4)/1,0,1),[bx,bz]=sitio(s,i,s.pos[i]);x=lerp(ax,bx,u);z=lerp(az,bz,u);y=.24+Math.sin(u*3.14)*3.4;if(u>0&&u<1){p.g.rotation.x=0;p.arm(0,-.6,1.7,0);p.arm(1,.6,1.7,0);p.face(1);}}
      else if(e.s0){[x,z]=sitio(s,i,s.pos[i]);}
      if(!mv&&!nuevo0&&k!=='t_salto'&&Math.hypot(q.x-x,q.z-z)<2.4){const u=Math.min(1,dt*9);x=lerp(q.x,x,u);z=lerp(q.z,z,u);}q.x=x;q.y=y;q.z=z;p.g.position.set(x,y,z);const ry=mv?Math.atan2(mv[0],mv[1]):0;p.g.rotation.set(0,lerpA(p.g.rotation.y,ry,dt*10),0);p.so.position.set(x,.235,z);p.so.visible=p.g.visible;
      if(i===w&&(k==='t_turno'||k==='t_dado')){p.body.position.y=Math.abs(Math.sin(T*4))*.05;p.arm(0,-.45,1,.3);p.arm(1,.45,1,.3);}if(k==='t_efecto'&&i===w){if(e.bien){p.anim='gana';}else if(e.mal){p.face(1);p.arm(0,-.3,1.75,.1);p.arm(1,.3,1.75,.1);p.body.rotation.z=Math.sin(T*24)*.05;}}
      if(i===w)foc=q;p.edge&&p.edge.material.color.set(p.color);});
    /* Vector: ficha que cobra peaje, o presentador cuando habla */
    const vn=M.n[(e.s0||s).v],vb=M.n[s.v];let vx=vn.x+.9,vz=vn.z-.75,vy=.24;vec.anim=null;vec.g.scale.setScalar(1.25);vec.g.rotation.set(0,0,0);if(k==='t_vector'){const u=clamp((t-.3)/(1.1),0,1);vx=lerp(vx,vb.x+.9,u);vz=lerp(vz,vb.z-.75,u);vec.g.rotation.y=u<1?Math.atan2(vb.x-vn.x,vb.z-vn.z):0;if(u<1)vec.walk(1,T);else{vec.arm(1,.5,1.5,.4);}foc={x:vx,z:vz,y:0};}
    else if(foc&&(k==='t_sino'||k==='t_habla'||k==='t_soplon'||k==='t_pacto'||k==='t_efecto'&&hab)){vx=foc.x+1.55;vz=foc.z+.1;vec.g.rotation.y=-.55;}else if(hab&&!foc){vx=0;vz=15.5;vy=0;}
    if(hab||k==='t_sino')gesto(vec,T,ap);else{vec.gesto='pre';vec.arm(0,-.5,.7,.15);vec.arm(1,.5,.7,.15);}vec.g.position.set(vx,vy,vz);vec.so.position.set(vx,vy+.005,vz);
    if(k==='t_sino'&&foc){pun.position.set(foc.x+.4,.25,foc.z-1.6);}
    /* dado encima del que juega: gira, golpe y número */
    if(num)num.visible=false;if((k==='t_turno'||k==='t_dado')&&foc){const g=k==='t_dado'?t:-1;for(let j=0;j<(e.dados||(e.dos?2:1));j++){}if(g<.34){dado.visible=true;dado.position.set(foc.x,3.35+Math.sin(T*5)*.06,foc.z);dado.rotation.set(T*9,T*11,T*4);if(g>=0){P[w].g.position.y=.24+Math.sin(g/.34*1.57)*.75;P[w].arm(1,.15,2.1,.05);}}
      else{if(!dado.hit){dado.hit=1;SFX.play('bonk',.8);SFX.play('ok',.8);burst(foc.x,3.4,foc.z,'#fff6e0',16,4.4,.13);rumble(120,.6);if(num){root.remove(num);num=null;}num=letrero(String(e.n),1.5,e.n>=6?'#ffc21e':'#ff3b30');root.add(num);P[w].anim=null;}}}
    if(num&&foc&&(k==='t_dado'&&dado.hit||k==='t_mueve'&&num)){num.visible=k!=='t_mueve'||t<e.cam.length*(e.vel||.36)+.2;if(k==='t_mueve'){const q=Math.max(0,e.cam.length-Math.floor(Math.max(0,t-.25)/(e.vel||.36)));if(num.q!==e.id+q&&!e.veh&&!e.atr){const v=num.visible;root.remove(num);num=letrero(String(Math.max(q,0)||''),1.2,'#ff3b30');num.q=e.id+q;num.visible=v&&q>0;root.add(num);}if(e.veh||e.atr)num.visible=false;}num.position.set(foc.x,foc.y+2.75+(k==='t_dado'?Math.exp(-(t-.34)*6)*.8:0),foc.z);num.rotation.y=Math.sin(T*2.4)*.2;}
    /* lo que queda entre la cámara y el que juega se hunde un rato */
    for(const b of M.baja){const[o,x,z,r]=b,q=foc&&!fo&&!pm&&z+r>foc.z+.6&&z-r<foc.z+9&&Math.abs(x-foc.x)<r+2.4&&z>foc.z-r*.2;b[4]=lerp(b[4]||0,q?1:0,Math.min(1,dt*7));if(b[5]===undefined){b[5]=o.position.y;}o.position.y=b[5]-b[4]*5.2;o.visible=b[4]<.97;if(o.matrixAutoUpdate===false)o.updateMatrix();}
    /* monedas que vuelan entre bolsillos */
    if(e.mon){const A=e.mon[0]<0?{x:vx,z:vz}:px[e.mon[0]],B=e.mon[1]<0?{x:vx,z:vz}:px[e.mon[1]];mon.forEach((m,j)=>{const u=clamp((t-.35-j*.09)*1.7,0,1);m.visible=j<Math.min(8,e.mon[2]+1)&&u>0&&u<1;m.position.set(lerp(A.x,B.x,u),1.6+Math.sin(u*3.14)*2,lerp(A.z,B.z,u));m.rotation.y=T*10;});}
    if(e.txt&&t>(e.tt||.1)&&ap.una('tx'+e.id)){const q=foc||{x:0,z:0};pop(e.txt,q.x,3.1,q.z,e.bien?'#9dffa8':e.mal?'#ff8a80':'#fff6e0');SFX.play(e.bien?'bien':e.mal?'mal2':'clic',.8);if(e.mal){SFX.play('risa',.5,1,0,.3);VM.jolt=.5;}else if(e.bien)burst(q.x,1.6,q.z,'#f7dc85',14,4,.12);}
    /* cámara: detrás y arriba del que juega; panorámica al abrir la ronda */
    let cp,ct;if(k==='t_ronda'||k==='t_todos'||!foc&&!hab&&!fo&&!pm){const a=k==='t_ronda'?t*.12:0;cp=[Math.sin(a)*8,24*F,(k==='t_ronda'?27:26)*F];ct=[0,0,-1];}else if(!foc&&hab&&!fo&&!pm){cp=[0,3.1,15.5+5.4*F];ct=[0,1.5,15.5];}
    else if(fo){marco.position.set(0,.2,-1.2+16);P.forEach((p,i)=>{const o=e.orden.indexOf(i);p.g.position.set((o%2?1:-1)*Math.ceil(o/2)*1.12,o===0?.75:.2,o===0?14.6:15.1);p.g.rotation.set(0,0,0);p.g.visible=true;p.so.visible=false;p.anim=['gana','baile','swing','hiphop','disco'][o];});vec.g.position.set(3.1,.2,15.2);vec.g.rotation.y=-.3;vec.gesto='ja';vec.anim='gana';trof.Campeon.position.set(-3.1,.2,15.2);const f=tl?17.5:9;cp=[0,3,15+f];ct=[0,tl?.6:2,15];}
    else if(pm){const p=P[w];p.g.position.set(-.9,.02,15.3);p.g.rotation.set(0,.15,0);p.so.visible=false;p.anim=e.tr==='Lloron'?'triste':'gana';vec.g.position.set(1.5,.02,15.2);vec.g.rotation.y=-.4;const q=trof[e.tr];if(q){q.position.set(.35,.1+Math.sin(T*2)*.05,16.1);q.rotation.y=T*1.6;}cp=[0,2.4,15.5+5.6*F];ct=[.2,1.35,15.4];}
    else{const d=k==='t_sino'||k==='t_habla'||k==='t_soplon'||k==='t_pacto'?.62:1;cp=[foc.x+(d<1?.8:0),6.6*F*d+.4,foc.z+9.2*F*d];ct=[foc.x+(d<1?.8:0),(d<1?1.5:.9)-(tl?.7:0),foc.z-1.1*d];}
    const sv=nuevo&&e.corte?1:Math.min(1,dt*(k==='t_mueve'?5:3.4));camP.lerp(T1.set(...cp),sv);camT.lerp(T1.set(...ct),sv);cam.position.copy(camP);cam.position.y+=Math.sin(T*50)*VM.jolt*.1;cam.lookAt(camT);cam.updateMatrixWorld();
    if(e.pops&&t>.5&&ap.una('pp'+e.id))e.pops.forEach((v,i)=>{if(v)pop((v>0?'+':'')+v,px[i].x,3,px[i].z,v>0?'#9dffa8':'#ff8a80');});
    if(fo&&t>1&&!foto){foto=true;$('flash').style.opacity=.9;setTimeout(()=>$('flash').style.opacity=0,90);SFX.play('flash',1);}
    panel(s,w);}
  function gesto(v,T,ap){const l=ap.linea(),ha=l&&ap.n<l[0].length;v.gesto=ap.cara();v.head.rotation.set(ha?Math.sin(T*9)*.05:0,Math.sin(T*1.3)*.15,Math.sin(T*2.2)*.06);const m=ha?Math.sin(T*5.2):0;v.arm(0,-.5,.8,.2);v.arm(1,.5+.12*m,ha?1.25+.25*m:.6,.35);}
  /* tarjetas de los cinco: plata o casilla, y el objeto que llevan */
  let sig='';function panel(s,w){const o=orden(s),q=JSON.stringify([s.pl,s.pos,s.it,w,s.modo,cfg.who,s.ro]);if(q===sig)return;sig=q;$('tabP').innerHTML=(innerHeight>innerWidth?[0,1,2,3,4]:o).map(i=>`<div class="tb${i===w?' me':''}" style="--c:${CAST[i][1]}"><span>${nom(i)}</span><b>${s.modo==='puntaje'?'S/ '+s.pl[i]:(s.pos[i]===M.N-1?'Meta':'A '+Math.ceil(M.N-1-M.n[s.pos[i]].pr))}</b>${s.it[i]?`<em>${OBJ[s.it[i]]}</em>`:''}</div>`).join('');}
  const orden=(s,m=mapa[s.modo])=>[0,1,2,3,4].sort((a,b)=>s.modo==='puntaje'?s.pl[b]-s.pl[a]||m.n[s.pos[b]].pr-m.n[s.pos[a]].pr:m.n[s.pos[b]].pr-m.n[s.pos[a]].pr||s.pl[b]-s.pl[a]);

  /* ================= GUION (solo lo corre el anfitrión) ================= */
  async function guion(modo,ap){
    const{E,pide,jugar,vivo}=ap,di=DICE.di,NR=modo==='carrera'?9:4;await carga();const m=mapa[modo],PU=modo==='puntaje';
    const s={modo,ro:0,rt:NR,pos:[0,0,0,0,0],pl:PU?[5,5,5,5,5]:[0,0,0,0,0],it:['','','','',''],v:PU?9:10,mit:[0,0,0,0,0],dob:[0,0,0,0,0]},st={per:[0,0,0,0,0],pe:[0,0,0,0,0],sop:[0,0,0,0,0],sue:[0,0,0,0,0]},cp=()=>JSON.parse(JSON.stringify(s));let usados=[],evs=[],meta=-1,fr=0;
    const bot=i=>NET.quien(i)===null,da=(i,n)=>{const a=s.pl[i];s.pl[i]=Math.max(0,a+n);if(n<0)st.per[i]+=a-s.pl[i];return s.pl[i]-a;};
    const camino=(de,n,at)=>{const L=[];let q=de;while(n-->0){const c=m.n[q].s;if(!c.length)break;q=c.length>1&&at?c[1]:c[0];L.push(q);}return L;},atras=(de,n)=>{const L=[];let q=de;while(n-->0&&q!==0){q=m.n[q].a;L.push(q);}return L;};
    const orden0=()=>orden(s,m);
    /* mueve a uno por una lista de casillas, cobrando lo que cruza */
    async function anda(i,L,x={}){if(!L.length)return;const s0=cp();s.pos[i]=L[L.length-1];const pasa=!x.atr&&PU&&L.includes(0);await E({tipo:'t_mueve',who:i,s0,s:cp(),cam:L,min:L.length*.36+.55,...x});if(pasa){const d=da(i,5);await E({tipo:'t_efecto',who:i,s:cp(),txt:'Pasó por la salida: +'+d,bien:1,min:1.1});}
      if(!x.atr&&L.includes(s.v)){st.pe[i]++;if(PU){const d=da(i,-2);if(d)await E({tipo:'t_efecto',who:i,s:cp(),txt:'Peaje a Vector: '+d,mal:1,mon:[i,-1,2],min:1.5});}else{await E({tipo:'t_efecto',who:i,s:cp(),txt:'¡Vector te frena!',mal:1,min:1.1});const b=atras(s.pos[i],1);await anda(i,b,{atr:1});}}
      if(!PU&&s.pos[i]===m.N-1&&meta<0)meta=i;}
    async function cae(i,h=0){if(meta>=0||h>2)return;const q=m.n[s.pos[i]],k=q.k,ef=(txt,x={})=>E({tipo:'t_efecto',who:i,s:cp(),txt,min:1.35,...x});
      if((k==='trampa'||k==='peaje')&&s.it[i]==='escudo'){s.it[i]='';return ef('¡Escudo! No pasó nada',{bien:1});}
      if(k==='normal'){if(PU){da(i,1);await ef('+1',{bien:1,min:.9});}return;}
      if(k==='premio'){st.sue[i]++;if(PU){da(i,3);return ef('¡Premio! +3',{bien:1,mon:[-1,i,3]});}await ef('¡Premio! Avanza 2',{bien:1});return anda(i,camino(s.pos[i],2,q.at));}
      if(k==='trampa'){if(PU){const d=da(i,-3);return ef('¡Trampa! '+(d||'Ya no tienes nada'),{mal:1,mon:d?[i,-1,3]:null});}st.per[i]+=3;await ef('¡Trampa! Retrocede 3',{mal:1});return anda(i,atras(s.pos[i],3),{atr:1});}
      if(k==='peaje'){st.pe[i]++;if(PU){const d=da(i,-2);return ef('¡Peaje! '+(d||'Fiado'),{mal:1,mon:d?[i,-1,2]:null});}await ef('¡Peaje! Retrocede 1',{mal:1});return anda(i,atras(s.pos[i],1),{atr:1});}
      if(k==='objeto'){const o=['doble','escudo','robo','cambio'][ri(4)];s.it[i]=o;return ef('¡'+OBJ[o]+'!',{bien:1});}
      if(k==='combi'){const u=R()<.28;await ef(u?'¡Se pasó tu paradero!':'¡Sube a la combi!',{bien:!u,mal:u});return anda(i,u?atras(s.pos[i],2):camino(s.pos[i],4),{veh:'combi',atr:u?1:0,vel:.26});}
      if(k==='viento'){const u=R()<.5;await ef(u?'¡Viento a favor!':'¡Viento en contra!',{bien:u,mal:!u});await anda(i,u?camino(s.pos[i],2,q.at):atras(s.pos[i],2),{atr:u?0:1});return;}
      if(k==='trafico'){s.mit[i]=1;return ef('Tráfico: tu próxima tirada vale la mitad',{mal:1});}
      if(k==='minijuego'){s.dob[i]=1;return ef('¡Tu próximo juego vale doble!',{bien:1});}}
    async function turno(i){const it=s.it[i],us=it&&it!=='escudo',ops=['¡Tirar!'];if(us)ops.push('Usar '+OBJ[it]);let r=await pide({tipo:'t_turno',who:i,s:cp()},[i],ops,14,()=>us&&R()<.7?1:0,bot(i)?700:0);let dos=0;
      if(r[i]===1&&us){s.it[i]='';const o=orden0(),g=o[0]===i?o[1]:o[0];if(it==='doble')dos=1;if(it==='robo'){if(PU){const d=-da(g,-3);da(i,d);await E({tipo:'t_efecto',who:i,s:cp(),txt:'Le quitó '+d+' a '+nom(g),bien:1,mon:[g,i,d],min:1.7});}else{await E({tipo:'t_efecto',who:g,s:cp(),txt:nom(i)+' te jaló: retrocede 2',mal:1,min:1.4});await anda(g,atras(s.pos[g],2),{atr:1});}}
        if(it==='cambio'&&s.pos[g]!==s.pos[i]){const s0=cp(),a=s.pos[i];s.pos[i]=s.pos[g];s.pos[g]=a;await E({tipo:'t_salto',who:i,qs:[i,g],s0,s:cp(),txt:'¡Cambiazo con '+nom(g)+'!',min:1.9});}}
      let n=1+ri(6)+(dos?1+ri(6):0);if(s.mit[i]){s.mit[i]=0;n=Math.ceil(n/2);}await E({tipo:'t_dado',who:i,n,dos,s:cp(),min:1.15});
      /* si en el camino hay un atajo, elige antes de salir */
      let at=0;const L=camino(s.pos[i],n),f=[s.pos[i],...L.slice(0,-1)].find(q=>m.n[q].fork);if(f!==undefined){r=await pide({tipo:'t_turno',who:i,s:cp(),bif:1},[i],['Camino largo','Atajo peligroso'],12,()=>R()<.5?1:0,bot(i)?600:0);at=r[i]===1;}
      await anda(i,camino(s.pos[i],n,at));await cae(i);if(meta<0&&modo==='carrera'&&s.pos[i]===m.N-1)meta=i;}
    const EV={
      async sino(){const g=orden0()[0],x=[0,1,2,3,4].filter(j=>j!==g),y=x[ri(4)],u=orden0()[4];const r=await pide({tipo:'t_sino',who:g,s:cp(),L:[[di('sino',{g:nom(g)}),'pre']]},[g],['Sí','No'],15,()=>ri(2),1500),rs=r[g]===1?'No':'Sí';const L=[[di('sinoR',{r:rs}),'pre']];
        const M1=PU?['reparte','cambia','cobro','atras','mitad','ultimo']:['atras','ultimo','cambia','mitad'];let k=R()<.09?'premio':M1[ri(M1.length)];const s0=cp();let ex={},txt='',qs=[g];L.push([di(k,{g:nom(g),x:nom(k==='ultimo'?u:y)}),k==='premio'?'ay':'ja']);
        if(k==='premio'){if(PU)da(g,5);txt=PU?'+5':'Avanza 3';}if(k==='reparte'){let d=0;for(const j of x)if(s.pl[g]>0){const c=Math.min(2,s.pl[g]);s.pl[g]-=c;s.pl[j]+=c;d+=c;}st.per[g]+=d;txt='−'+d;}if(k==='cobro'){txt=String(da(g,-4));ex.mon=[g,-1,4];}if(k==='mitad'){s.mit[g]=1;txt='Media tirada';}
        if(k==='cambia'&&PU){const a=s.pl[g];s.pl[g]=s.pl[y];s.pl[y]=a;st.per[g]+=Math.max(0,a-s.pl[g]);txt='¡Intercambio!';ex.mon=[g,y,6];}
        await E({tipo:'t_habla',who:g,s:s0,L});if(k==='ultimo'||k==='cambia'&&!PU){const o=k==='ultimo'?u:y,a=s.pos[g];s.pos[g]=s.pos[o];s.pos[o]=a;await E({tipo:'t_salto',who:g,qs:[g,o],s0,s:cp(),txt:'¡Cambio de sitio!',mal:1,min:2});}
        else if(k==='atras')await anda(g,atras(s.pos[g],5),{atr:1});else{await E({tipo:'t_efecto',who:g,s:cp(),txt,mal:k!=='premio'?1:0,bien:k==='premio'?1:0,...ex,min:1.9});if(k==='premio'&&!PU)await anda(g,camino(s.pos[g],3));}},
      async soplon(){const o=orden0(),g=o[0],q=o[1+ri(4)];const r=await pide({tipo:'t_soplon',who:g,s:cp(),priv:q,sec:'Secreto para ti: le voy a vaciar los bolsillos a '+nom(g)+'.',L:[[di('soplon'),'pre']]},[q],['Avisarle','Hacerme el loco'],14,()=>R()<.4?0:1,2600);
        if(r[q]===0){if(PU){const d=-da(g,-1);da(q,d+1);}await E({tipo:'t_habla',who:q,s:cp(),L:[[di('soploA',{x:nom(q),g:nom(g)}),'eno']],pops:PU?[0,1,2,3,4].map(j=>j===q?2:j===g?-1:0):null});}
        else{st.sop[q]++;const L=[[di('soploC',{g:nom(g)}),'ja']];if(nom(q)==='Rabo'||R()<.4)L.push([di('soploR'),'pre']);if(PU){const d=-da(g,-4);da(q,Math.ceil(d/2));await E({tipo:'t_habla',who:g,s:cp(),L,mon:[g,-1,4]});}else{await E({tipo:'t_habla',who:g,s:cp(),L});await anda(g,atras(s.pos[g],3),{atr:1});}}},
      async pacto(){const o=orden0(),q=o[4],x=o[ri(3)];const r=await pide({tipo:'t_pacto',who:-1,s:cp(),priv:q,sec:PU?'Trato: tú ganas 4 y a otro le quito 3. Nadie sabrá.':'Trato: tú avanzas 3 y otro retrocede 2. Nadie sabrá.',L:[[di('pacto'),'pre']]},[q],['Acepto','No, gracias'],14,()=>R()<.7?0:1,2600);
        if(r[q]!==0)return E({tipo:'t_habla',who:-1,s:cp(),L:[[di('pactoN'),'eno']]});if(PU){da(x,-3);da(q,4);await E({tipo:'t_habla',who:x,s:cp(),L:[[di('pactoS',{x:nom(x)}),'ja']]});}else{await E({tipo:'t_habla',who:x,s:cp(),L:[[di('pactoS',{x:nom(x)}),'ja']]});await anda(x,atras(s.pos[x],2),{atr:1});await anda(q,camino(s.pos[q],3));}}};
    /* ---- partida ---- */
    await E({tipo:'t_habla',who:-1,s:cp(),corte:1,L:[...DICE.L.tabIntro,[di(PU?'tabPuntaje':'tabCarrera'),'ja']]});let or=[0,1,2,3,4].map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
    for(let ro=1;ro<=NR&&meta<0;ro++){s.ro=ro;if(!vivo())return;await E({tipo:'t_ronda',who:-1,s:cp(),min:2.4,ti:PU?(ro===NR?'¡Última ronda!':'Ronda '+ro+' de '+NR):'Ronda '+ro});
      for(const i of or){await turno(i);if(meta>=0)break;}if(meta>=0)break;
      {const s0=cp(),L=camino(s.v,1+ri(4));s.v=L[L.length-1]??s.v;if(!m.n[s.v].s.length)s.v=6;const q=[0,1,2,3,4].filter(i=>s.pos[i]===s.v);await E({tipo:'t_vector',who:-1,s0,s:cp(),min:1.7});for(const i of q){st.pe[i]++;if(PU){const d=da(i,-2);await E({tipo:'t_efecto',who:i,s:cp(),txt:'Vector te cobró '+(-d),mal:1,mon:[i,-1,2],min:1.4});}}}
      if(ro>1||R()<.4){if(!evs.length)evs=['sino','soplon','pacto','sino'].sort(()=>R()-.5);await EV[ro===2&&!fr?'sino':evs.pop()]();fr=1;if(meta>=0)break;}
      /* minijuego de la ronda */
      let ap1=null;if(ro%2===0||R()<.35)ap1=await pide({tipo:'t_apuesta',who:-1,s:cp(),L:[[R()<.25?di('apuestaR'):di('apuesta'),'pre']]},[0,1,2,3,4],CAST.map(c=>c[0]),14,()=>ri(5),900);
      const rueda=ap.mezcla(VM.order.filter(k=>!usados.includes(k))).slice(0,10),g=rueda[ri(10)];usados.push(g);await ap.gira(g,rueda);const l=await jugar(g);if(!vivo())return;const a=l[0].i,z=l[4].i,s1=cp(),su=[0,0,0,0,0];
      if(PU){l.forEach((q,k)=>{su[q.i]=[6,4,3,1,0][k]*(s.dob[q.i]?2:1);});if(ap1)for(const i in ap1)if(ap1[i]===a)su[i]+=3;s.dob=[0,0,0,0,0];for(let i=0;i<5;i++)da(i,su[i]);await ap.tabla({antes:s1.pl,pts:[...s.pl],suma:su,gana:a,pierde:z});}
      else{l.forEach((q,k)=>{su[q.i]=[4,3,2,1,0][k]*(s.dob[q.i]?2:1);});if(ap1)for(const i in ap1)if(ap1[i]===a)su[i]++;s.dob=[0,0,0,0,0];const cams=su.map((n,i)=>camino(s.pos[i],n));cams.forEach((L,i)=>{if(L.length)s.pos[i]=L[L.length-1];});await ap.tabla({antes:[0,0,0,0,0],pts:su,suma:su,gana:a,pierde:z});await E({tipo:'t_todos',who:-1,s0:s1,s:cp(),cams,vel:.42,esp:.7,pops:su,corte:1,min:Math.max(...cams.map(L=>L.length))*.42+1.6});const q=orden0().find(i=>s.pos[i]===m.N-1);if(q!==undefined)meta=l.map(e=>e.i).find(i=>s.pos[i]===m.N-1)??q;}
      or=orden0().reverse();}
    const o=orden0();if(meta>=0){o.splice(o.indexOf(meta),1);o.unshift(meta);await E({tipo:'t_habla',who:meta,s:cp(),L:[[di('meta',{g:nom(meta)}),'ay']]});}
    /* premios absurdos, podio y foto */
    const mx=A=>{const v=Math.max(...A);return v>0?A.map((x,i)=>[x,R(),i]).filter(e=>e[0]===v).sort((a,b)=>a[1]-b[1])[0][2]:-1;},PR=[['Lloron',mx(st.per),'lloron'],['Peaje',mx(st.pe),'peaje'],['Soplon',mx(st.sop),'soplonP'],['Suerte',mx(st.sue),'suerte']].filter(e=>e[1]>=0).sort(()=>R()-.5).slice(0,2);
    for(const[tr,w,k]of PR)await E({tipo:'t_premio',tr,who:w,s:cp(),corte:1,L:[[di(k,{x:nom(w)}),'ja']]});const rb=CAST.findIndex(c=>c[0]==='Rabo');if(R()<.6)await E({tipo:'t_premio',tr:'Soplon',who:rb,s:cp(),corte:1,L:[[di('mentira'),'pre']]});
    await ap.final(o,PU?s.pl:o.map((_,i)=>m.n[s.pos[i]].pr));await E({tipo:'t_foto',who:-1,s:cp(),orden:o,corte:1,min:3,L:[[di('foto'),'ja']]});}
  return{root,carga,pone,draw,guion,arma,listo:false,get mapa(){return mapa;}};
})();
