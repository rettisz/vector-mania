/* ENTRADA: ¡TÓCAME! → logo y baile → menú de dos letreros → sala. Todo en 3D; encima van botones invisibles para mouse, dedo, teclado y mando. */
/* ---- letras 3D ---- */
let LETRAS=null;const TINTES={};
const SIG={'!':'Signo_Exclama','¡':'Signo_ExclamaAbre','?':'Signo_Pregunta','¿':'Signo_PreguntaAbre','.':'Signo_Punto',',':'Signo_Coma','+':'Signo_Mas','-':'Signo_Menos','Ñ':'Letra_NN'};
/* texto de alto h, centrado; si pasa de maxW se achica */
function letrero(t,h=1,color='#ff3b30',maxW=99){
  const g=new THREE.Group(),L=[];let x=0;g.ls=L;
  for(const c0 of t.toUpperCase()){if(c0===' '){x+=.42;continue;}const d=c0.normalize('NFD'),c=c0==='Ñ'?c0:d[0],n=SIG[c]||(/\d/.test(c)?'Num_'+c:'Letra_'+c),m=LETRAS[n];if(!m)continue;
    if(!m.an){const b=new THREE.Box3().setFromObject(m);m.an=[b.min.x,b.max.x];}const q=m.clone();if(c0!=='Ñ'&&d[1]==='\u0301'){const a=LETRAS.Signo_Tilde.clone();a.position.x=.1;q.add(a);}q.position.x=x-m.an[0];x+=m.an[1]-m.an[0]+.07;g.add(q);L.push(q);}
  x-=.07;for(const q of L){q.position.x-=x/2;q.x0=q.position.x;}
  const M=TINTES[color]||(TINTES[color]=(()=>{let mt;LETRAS.Letra_A.traverse(o=>{if(o.isMesh)mt=o.material;});return new THREE.MeshBasicMaterial({map:mt.map,color:new THREE.Color(color).multiplyScalar(1.45),fog:false});})());
  g.traverse(o=>{if(o.isMesh)o.material=M;});g.ancho=x;g.scale.setScalar(Math.min(h,maxW/x));return g;}
const sombraMat=(()=>{let m;return()=>{if(!m){m=new THREE.MeshBasicMaterial({color:'#000',alphaTest:.5,fog:false,visible:false});loadTex('assets/sombra_redonda.png').then(t=>{m.map=t;m.visible=true;m.needsUpdate=true;});}return m;};})();

/* las texturas se cargan sin voltear: los planos hechos aquí se voltean solos */
const derecho=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));return g;};
const PT=(()=>{
  const root=new THREE.Group(),ui=new THREE.Group();root.visible=false;scene.add(root);let listo=null,P=[],vec,I={},t=0,paso='tocame',ult='',cajas=[],bol,codT='',mira=0,gira=0,fondo,podio,calle,chau=0,ulS=-1,aro,golpe=0,estr=0,sale=[0,0,0,0,0,0];
  const BAILE=['baile','swing','break','samba','hiphop','disco','thriller'],CIELO={tocame:'#f3f1ec',otro:'#a9b7bd'};let esc=null;
  /* arma todo una sola vez */
  function carga(){return listo||(listo=(async()=>{
    const [ed,ca,co,cs,ba1,de,asf,ver,te,le,me,lo,ba]=await Promise.all([kit('edificios'),kit('calle'),kit('cohete'),kit('vector_casero'),kit('vector_barrio'),kit('vector_deportivo'),texa('asfalto'),texa('vereda'),kit('teatro'),kit('letras'),kit('menu'),texa('logo'),Promise.all(['bailes','gestos'].map(n=>trae('assets/'+n+'.json').then(r=>r.json()))).then(L=>Object.assign({},...L)),RIG.wait]);LETRAS=le;
    for(const k in ba){const b=ba[k],i16=s=>{const x=atob(s),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return new Int16Array(u.buffer);};BAILES[k]={b:Object.fromEntries(b.b.map((n,i)=>[n,i])),c:b.b.length,n:b.n,q:i16(b.q),p:i16(b.p)};}
    scene.add(cam);cam.add(ui);ui.position.z=-5;
    /* fondo de rayos, como afiche */
    {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#0c8b86';x.fillRect(0,0,256,256);x.fillStyle='#12a39a';for(let i=0;i<12;i++){x.beginPath();x.moveTo(128,128);x.arc(128,128,200,i*Math.PI/6,(i+.5)*Math.PI/6);x.fill();}const tx=new THREE.CanvasTexture(c);tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.colorSpace=THREE.SRGBColorSpace;fondo=mesh(cam,new THREE.PlaneGeometry(260,260),new THREE.MeshBasicMaterial({map:tx,fog:false,depthWrite:false}),0,0,-90);fondo.renderOrder=-9;fondo.visible=false;}
    /* la calle de la fiesta */
    calle=new THREE.Group();root.add(calle);piso(calle,asf,0,-.02,-22,9.6,70,4.8);for(const s of[-1,1]){piso(calle,ver,s*8.3,.06,-22,7,70,3.4,'#d8d4cc');box(calle,'#c9c2b4',s*4.8,.02,-22,.16,.12,70).fijo=true;for(let i=0;i<6;i++)pon(calle,ed['Edificio_'+(1+(i*2+(s>0?3:0))%6)],s*10.6,0,2-i*7.7,-s*Math.PI/2);for(let i=0;i<4;i++)pon(calle,ca.Poste_Cables,s*5.5,0,-3-i*9);}
    for(let i=0;i<9;i++)box(calle,flat('#e4dcc0'),0,.005,-6-i*4,.18,.01,1.7);for(let i=0;i<4;i++){const g=propio(pon(calle,co.Guirnalda,0,4.7+i*.12,-2.5-i*5),m=>{m.emissiveMap=m.map;m.emissive.set('#bbb');});calle.children.at(-1).scale.set(1.85,1.5,1);}
    for(const s of[-1,1]){pon(calle,co.Parlante_Fiesta,s*3.9,0,-1.4,-s*.4,1.35);pon(calle,co.Parlante_Fiesta,s*3.9,1.7,-1.4,-s*.4,1.05);}pon(calle,co.Mesa_Brindis,-5.9,.06,-3.2,.7);pon(calle,ca.Puesto_Ambulante,6.3,.06,-3.4,-.7);pon(calle,cs.Vector_Casero,6.9,.06,-1.6,-.8);pon(calle,ba1.Vector_Barrio,-6.2,.06,-.9,.8);pon(calle,de.Vector_Deportivo,-5.6,.06,-5.6,.6);pon(calle,ca.Perro_Echado,5.5,.06,.6,-.5);pon(calle,ca.Basura_Bolsas,-6.6,.06,-7.5,.4);
    /* el lugar de hoy. La calle siempre se arma; de los otros se baja solo el que tocó */
    {const k=lugar().k;esc=calle;if(k!=='calle'&&k!=='noche'){const g=new THREE.Group();try{
      if(k==='playa'){const[pc,mc,ag]=await Promise.all([kit('plaza_cosas'),kit('mar_cosas'),texa('mar')]);box(g,'#edd29c',0,-.06,2,60,.1,42).fijo=true;piso(g,ag,0,-.03,-44,120,52,6);for(const[x,z,a]of[[-5.4,-3,.3],[5.6,-4,1],[-7.6,-7,2],[8,-8.5,.5],[-10.5,-4,1.4],[11,-4.5,2.2]])pon(g,pc.Palmera,x,0,z,a,1.25);pon(g,mc.Vector_Surfista,3.9,0,-16.5,-.5,1.5);pon(g,mc.Bote_1,-6.5,.05,-20,.6,1.3);pon(g,mc.Bote_2,8.5,.05,-25,-.5,1.3);pon(g,mc.Pelicano,-4.3,0,-.6,.8,1.2);pon(g,pc.Carrito_Helados,5,0,-1,-.6,1.1);for(const s of[-1,1])pon(g,co.Parlante_Fiesta,s*3.9,0,-2.2,-s*.4,1.3);}
      else if(k==='azotea'){const[az]=await Promise.all([kit('azoteas')]);box(g,'#b4aa9c',0,-.1,2,24,.2,25).fijo=true;for(let i=-2;i<=2;i++)pon(g,az.Muro,i*3.4,0,-9.6);pon(g,az.Cordel,-5,0,-5.4,.25,1);pon(g,az.Cordel,5,0,-5.8,-.25,1);[[-15,-26,1],[-4,-30,2],[8,-27,3],[18,-31,4],[-24,-34,5]].forEach(([x,z,n])=>pon(g,az['Azotea_'+n],x,-3.4,z,0,1));pon(g,az.Cerro,0,-5,-58,0,1.5);for(let i=0;i<4;i++){const q=propio(pon(g,co.Guirnalda,0,4.7+i*.12,-2.5-i*2),m=>{m.emissiveMap=m.map;m.emissive.set('#bbb');});g.children.at(-1).scale.set(1.85,1.5,1);}for(const s of[-1,1]){pon(g,co.Parlante_Fiesta,s*3.9,0,-1.4,-s*.4,1.35);pon(g,co.Parlante_Fiesta,s*3.9,1.7,-1.4,-s*.4,1.05);}pon(g,co.Mesa_Brindis,-6,0,-2.6,.7);pon(g,co.Silla_Plastico,5.8,0,-2.4,-.8);pon(g,ca.Perro_Echado,5.5,0,.4,-.5);}
      else{const[tc]=await Promise.all([kit('teatro_cosas')]);pon(g,te.Escenario,0,0,0);pon(g,te.Telon,0,0,0);pon(g,te.Letrero_Show,0,0,0);pon(g,te.Focos_Piso,0,0,0);for(const s of[-1,1]){pon(g,tc.Parlante,s*4.4,0,-1.6,-s*.4,1.3);pon(g,tc.Reflector,s*6,0,-.5,-s*.5,1.3);pon(g,tc.Trofeo,s*5.5,0,-3.5,0,1.2);}}
      root.add(g);esc=g;}catch(x){console.warn('portada',x.message);esc=calle;}}}
    podio=pon(root,te.Podio);podio.scale.setScalar(.55);podio.position.set(0,0,2*.55);
    vec=person('#f1d579',{vector:true});root.add(vec.g);P=CAST.map(([,c],i)=>{const p=person(c,{who:RIG.names[i]});root.add(p.g);return p;});
    for(const p of[vec,...P]){const s=mesh(root,new THREE.PlaneGeometry(1.5,1.1),sombraMat());s.rotation.x=-Math.PI/2;p.so=s;}
    I.toca=letrero('¡TÓCAME!',1,'#ff4a5e');I.logo=new THREE.Group();const lw=lo.image.height/lo.image.width;mesh(I.logo,derecho(new THREE.PlaneGeometry(1,lw)),new THREE.MeshBasicMaterial({map:lo,alphaTest:.5,fog:false}));I.logo.r=lw;
    const sg=(m,t)=>{const g=new THREE.Group(),a=pon(g,me[m]);a.traverse(o=>{if(o.isMesh)o.material=snap(new THREE.MeshBasicMaterial({map:o.material.map,fog:false}));});const l=letrero(t,.7,'#fff8e4',4.45);l.position.set(0,-l.scale.y/2,.16);g.add(l);return g;};
    I.ini=sg('Letrero_Iniciar','INICIAR FIESTA');I.uni=sg('Letrero_Unirse','UNIRSE A FIESTA');I.jug=sg('Letrero_Iniciar','¡A JUGAR!');
    const pl=g=>{g.traverse(o=>{if(o.isMesh)o.material=snap(new THREE.MeshBasicMaterial({map:o.material.map,fog:false}));});return g;};
    I.eng=pl(pon(ui,me.Engranaje));I.ant=pl(pon(ui,me.Flecha_Volver));I.sig=pl(pon(ui,me.Flecha_Volver));for(const q of[I.ant,I.sig])q.traverse(o=>{if(o.isMesh)o.material.side=THREE.DoubleSide;});aro=ringMesh();root.add(aro);I.vol=pl(pon(ui,me.Flecha_Volver));bol=I.bol=pl(pon(ui,me.Boleto_Codigo));I.cod=new THREE.Group();I.bol.add(I.cod);
    I.cas=new THREE.Group();for(let i=0;i<4;i++){const c=pl(pon(I.cas,me.Casilla,(i-1.5)*1.12));cajas.push(c);}
    I.pide=letrero('CÓDIGO DE LA FIESTA',.4,'#ff4a5e');for(const k of['toca','logo','ini','uni','jug','cas','pide'])ui.add(I[k]);post.calienta(root);post.calienta(ui);PT.listo=true;})().catch(e=>{listo=null;console.warn('Entrada simple:',e.message);PT.fallo=true;}));}
  /* deja un botón invisible justo encima de una pieza */
  const v=v3(),c1=v3(),c2=v3();
  function sobre(id,o,w,h,y=0){const e=$(id);if(!e)return;o.updateWorldMatrix(true,false);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const a of[-1,1])for(const b of[-1,1]){v.set(a*w/2,b*h/2+y,0).applyMatrix4(o.matrixWorld).project(cam);const X=(v.x*.5+.5)*innerWidth,Y=(-v.y*.5+.5)*innerHeight;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
    const k=[x0,y0,x1-x0,y1-y0].map(Math.round).join();if(e.k===k)return;e.k=k;Object.assign(e.style,{left:x0+'px',top:y0+'px',width:x1-x0+'px',height:y1-y0+'px'});}
  const foco=id=>{const e=$(id);return e===document.activeElement||e.matches(':hover');};
  const crece=(g,id,b,dt)=>{const a=foco(id)?1.09:1;g.k=(g.k||1)+(a-(g.k||1))*Math.min(1,dt*14);g.scale.setScalar(b*g.k);g.rotation.z=(foco(id)?Math.sin(VM.T*7)*.02:0);};
  const olas=(g,T,a)=>g.ls.forEach((q,i)=>{const j=calm?0:Math.max(0,Math.sin(T*4.2-i*.5));q.position.y=j*a;q.rotation.y=Math.sin(T*2-i*.4)*.18;});
  function donde(){if(paso!=='menu')return paso;const q=id=>!$(id).hidden;return q('sUni')?'uni':q('sSala')?'sala':q('sTit')?'tit':'fondo';}
  function draw(dt,T){
    t+=dt;const m=donde(),W=innerWidth,H=innerHeight,tall=H>W,a=W/H;if(m!==ult){ult=m;if(m==='tit')t=Math.max(t,9);}
    scene.background.set(paso==='tocame'||paso==='golpe'?CIELO.tocame:CIELO.otro);hemi.intensity=2.5;cam.clearViewOffset();cam.aspect=a;cam.fov=tall?52:38;cam.updateProjectionMatrix();
    const hh=2*5*Math.tan(cam.fov*Math.PI/360),ww=hh*a,cor=Math.min(hh,ww);/* medidas de la pantalla a la distancia de los letreros */
    for(const k in I)if(k!=='cod')I[k].visible=false;const all=paso!=='tocame'&&paso!=='golpe';fondo.visible=false;if(all){for(const q of[calle,esc])if(q)q.visible=q===esc;const l=lugar();scene.background.set(l.cielo);scene.fog.color.set(l.cielo);scene.fog.near=l.k==='calle'||l.k==='noche'?38:60;hemi.intensity=l.k==='noche'?1.5:l.k==='teatro'?2.1:2.5;}else calle.visible=esc.visible=false;podio.visible=all&&(m==='logo'||m==='tit');podio.position.set(0,0,2*.55);podio.scale.setScalar(.55);aro.visible=false;if(m!=='sala')ulS=-1;const gente=m==='logo'||m==='tit';
    let D=8,yy=1.05,vx=0;
    if(m==='golpe'){/* ¡paf! o sale volando o se estampa en la pantalla */
      const q=t,g=vec.g;D=tall?5.2:5.1;yy=tall?.55:.62;vec.anim=null;vec.gesto='ay';vec.pan=1;const h=clamp(q/.09,0,1);vec.arm(0,-.75,1.55,.1);vec.arm(1,.75,1.55,-.1);vec.legs[0].rotation.set(-.7,0,-.4);vec.legs[1].rotation.set(.6,0,.4);
      if(q<.1){g.scale.set(1.25,.72,1.25);g.rotation.z=.12;}else{const u=q-.1;g.scale.setScalar(1);if(golpe){g.position.set(u*2.2,.2+u*7.5-u*u*2,-u*17);g.rotation.set(-u*13,u*5,u*9);if(u>.95&&!estr){estr=1;SFX.play('ok',.8,1.5);}}
        else{const k=Math.min(1,u/.3),e=k*k,cae=Math.max(0,u-.62);g.position.set(0,lerp(0,tall?-.3:-.42,e)-cae*cae*7,lerp(0,D-(tall?2.35:1.55),e));g.rotation.set(-.12*e,0,k<1?u*10:.05);g.scale.set(1+.22*(k>=1?Math.exp(-(u-.3)*9)*Math.cos((u-.3)*40)+.35:0),1,k>=1?.35:1);if(k>=1&&!estr){estr=1;SFX.play('bonk',1);SFX.play('golpe',.8);VM.jolt=1.4;rumble(250,1);}}}
      I.toca.visible=true;I.toca.ls.forEach((o,i)=>{const u=Math.max(0,q-.06),a=(i/(I.toca.ls.length-1)-.5)*3;o.position.x=o.x0+a*u*5;o.position.y=u*(5+i%3*2)-u*u*13;o.rotation.set(u*(9+i),u*7,a*u*5);});cam.rotation.z=0;if(q>(golpe?1.15:1.2))logo();}
    if(m==='tocame'){D=tall?5.2:5.1;yy=tall?.55:.62;vec.anim=solo();vec.gesto=burla(dt,T);vec.g.position.set(0,0,0);mira+=(inp.mx*.7-mira)*Math.min(1,dt*5);vec.g.rotation.y=mira;
      const g=I.toca;g.visible=true;const s=Math.min(ww*.82/g.ancho,hh*.19)*(1+(calm?0:Math.sin(T*4.2)*.03));g.scale.setScalar(s);g.position.set(0,-hh*(tall?.33:.45),0);olas(g,T,.16);}
    else if(m!=='golpe'){
      const intro=paso==='logo',k=intro?Math.min(1,t/.7):1,e=1-(1-k)**3,R=tall?1.95:2.7;D=lerp(5.1,m==='sala'?(tall?10.4:8.4):tall?12.5:11.3,e);yy=m==='sala'?(tall?.75:.95):lerp(.7,tall?1.2:1.3,e);
      if(m==='sala'){/* tú al frente en su tarima; los demás en arco. Al cambiar, giran */
          P.forEach((p,i)=>{let o=(i-cfg.who+7)%5-2;const g=NET.gente.find(g=>g.who===i),yo=o===0,A=Math.abs(o),X=o*(tall?.92:1.12)+Math.sign(o)*(tall?.12:.75),Z=yo?1.5:-.5-A*.75,q=Math.min(1,dt*9);
          p.g.position.x+=(X-p.g.position.x)*q;p.g.position.z+=(Z-p.g.position.z)*q;p.g.position.y+=((yo?.24:0)-p.g.position.y)*q;p.g.rotation.y=lerpA(p.g.rotation.y,yo?Math.sin(T*.8)*.25:-o*.12,dt*9);
          if(yo&&ulS!==i){if(ulS>=0){p.una=T;SFX.play('salto',.6,1+i*.06);burst(0,.4,1.6,p.color,14,3.4,.14);}ulS=i;}if(p.llega){p.llega=0;p.una=T;burst(p.g.position.x,1,p.g.position.z+.3,p.color,26,4.4,.2,2);}p.anim=p.una&&T-p.una<2.4?'gana':(p.una=0,g?BAILE[i]:'quieto');if(p.edge){p.mesh.visible=!!g||A<9;p.edge.material.color.set(g?p.color:'#3a4644');p.edge.material.side=THREE.BackSide;}
          sobre('as'+i,p.g,tall?.85:1.1,2.1,1);});
        podio.visible=true;podio.position.set(0,-.42,1.5+2*.62);podio.scale.setScalar(.62);aro.visible=true;aro.position.set(0,.26,1.5);aro.scale.setScalar(1.25+Math.sin(T*5)*.05);aro.material.color.set(CAST[cfg.who][1]);
        const h=$('nomS');const nt=probador?SK.nombre(cfg.sk):CAST[cfg.who][0];if(h.textContent!==nt){h.textContent=nt;h.dataset.c=CAST[cfg.who][1];}
        for(const[g,id,s1]of[[I.ant,'bAnt',-1],[I.sig,'bSig',1]]){g.visible=true;const z=cor*(tall?.1:.085);g.position.set(s1*((tall?ww*.43:hh*(probador?.52:.34))+Math.sin(T*6)*.02),-hh*(tall?.185:.2),0);crece(g,id,z,dt);g.scale.x*=s1<0?1:-1;sobre(id,g,1.6,1.4);}
        const g=I.bol;g.visible=true;g.visible=!!NET.code;const s=Math.min(ww*.56/5,hh*.2/2.4);g.scale.setScalar(s);g.position.set(0,hh*(tall?.29:.38),0);g.rotation.z=-.03+Math.sin(T*1.3)*.012;if(codT!==NET.code){codT=NET.code;I.cod.clear();const l=letrero(codT,.8,'#e8261f',3.6);l.position.set(0,-.4,.08);I.cod.add(l);}
        if(NET.role==='host'){const j=I.jug;j.visible=false;j.scale.setScalar(Math.min(ww*.5/5,hh*.13/1.4));const z=tall?Math.min(ww*.6/5,hh*.085/1.4):Math.min(ww*.27/5,hh*.14/1.4);j.scale.setScalar(z);j.position.set(tall?0:-ww*.29,-hh*(tall?.285:.4),0);sobre('bJug',j,5,1.4);j.position.set(0,-hh*(tall?.37:.4),0);sobre('bTab',j,5,1.4);j.scale.setScalar(z*(tall?.72:.8));j.position.set(tall?0:ww*.29,-hh*(tall?.447:.4),0);sobre('bEli',j,5,1.4);}}
      else{gira+=dt*(intro?1.1:.35);P.forEach((p,i)=>{const an=gira+i/5*6.283,r=R*e;p.g.position.set(Math.sin(an)*r*1.05,0,Math.cos(an)*r*.72-.2);p.g.rotation.y=Math.sin(an)*.35;p.anim=BAILE[i];if(p.edge){p.mesh.visible=true;p.edge.material.color.set(p.color);p.edge.material.side=THREE.BackSide;}});vec.g.position.set(0,.3575,0);vec.g.rotation.y=0;vec.anim='disco';}
      const L=I.logo,lk=intro?clamp((t-.35)/.45,0,1):1,bo=lk<1?lk*lk:1+Math.exp(-(t-.8)*6)*Math.cos((t-.8)*22)*(intro?.14:0),lw=Math.min(ww*.86,hh*(tall?.42:.35)/L.r);
      if(m==='logo'||m==='tit'){L.visible=lk>0;L.scale.setScalar(lw*(intro&&lk<1?lerp(3,1,bo):bo));L.position.set(0,hh/2-lw*L.r/2-hh*(tall?.07:.03),.1);L.rotation.z=Math.sin(T*1.7)*.015;}
      if(m==='tit'){const s=tall?Math.min(ww*.82/5,hh*.11/1.4):Math.min(ww*.38/5,hh*.17/1.4),y=-hh*(tall?.29:.37);for(const[g,id,x,q]of[[I.ini,'bIni',tall?0:-ww*.215,tall?hh*.065:0],[I.uni,'bUni',tall?0:ww*.215,tall?-hh*.065:0]]){g.visible=false;g.position.set(x,y+q,0);g.scale.setScalar(s);sobre(id,g,5,1.4);}
        const g=I.eng,z=cor*.11;g.visible=true;g.position.set(-ww/2+z*.85,hh/2-z*.85,0);crece(g,'bEng',z,dt);g.rotation.z=foco('bEng')?T*2:T*.15;sobre('bEng',g,1.2,1.2);}
      if(m==='uni'){D=tall?15:12;yy=tall?.1:.55;const g=I.cas,s=Math.min(ww*.8/4.6,hh*.3/1.2);g.visible=true;g.scale.setScalar(s);g.position.set(0,hh*.1,0);const c=$('cod').value;
        cajas.forEach((b,i)=>{if(b.l!==(c[i]||'')){b.l=c[i]||'';if(b.t)b.remove(b.t);b.t=null;if(b.l){b.t=letrero(b.l,.85,'#e8261f',.8);b.t.position.set(0,-.42,.1);b.t.b=T;b.add(b.t);SFX.play('clic',.7,1+i*.08);}}const on=i===Math.min(3,c.length)&&document.activeElement===$('cod');b.position.y=on?Math.abs(Math.sin(T*5))*.08:0;if(b.t)b.t.position.z=.1+Math.max(0,.25-(T-b.t.b))*2;});
        sobre('cod',g,4.6,1.3);I.pide.visible=false;I.pide.scale.setScalar(Math.min(.4*hh*.22,ww*.8/I.pide.ancho));I.pide.position.set(0,hh*.1+s*.85,0);}
      if(m==='uni'||m==='sala'){const g=I.vol,z=cor*.11;g.visible=true;g.position.set(-ww/2+z*.95,hh/2-z*.75,0);const id=m==='uni'?'bUniX':'bSalir';crece(g,id,z,dt);sobre(id,g,1.5,1);}
    }
    [...P,vec].forEach((p,i)=>{const v=m==='tocame'||m==='golpe'?p===vec:m==='sala'?p!==vec&&Sims.hay(i):gente&&(chau<=0||(chau-=0,T<chau+i*.07)),k=sale[i];sale[i]=clamp(k+(v?1:-1)*dt*7,0,1);if(all&&(k>.5)!==(sale[i]>.5)&&k!==sale[i]){burst(p.g.position.x,1,p.g.position.z+.3,'#fff6e0',9,2.6,.2,2);SFX.play('entra',.4,v?1.1+i*.05:.8);}p.g.visible=sale[i]>.02;p.so.visible=sale[i]>.5&&(p!==vec||m==='tocame');const q=sale[i];if(m!=='golpe')p.g.scale.set(q,q*(1+Math.sin(q*3.14)*.35),q);});
    cam.position.set(Math.sin(T*70)*VM.jolt*.06,yy+D*.13+Math.cos(T*60)*VM.jolt*.06,D);cam.lookAt(0,yy,0);cam.updateMatrixWorld();
    for(const p of[vec,...P]){p.so.position.set(p.g.position.x,.012,p.g.position.z);}
    if(m==='logo'&&t>2.6)titulo();noTags();
  }
  /* al elegir una opción se van con un ¡puf! y recién cambia la pantalla */
  function adios(f){if(chau>0||!PT.listo||sale[0]<.5)return f();chau=VM.T;setTimeout(()=>{cortina(()=>{f();chau=0;});},480);}
  /* cada arranque trae otro lugar, otra música y otros bailes, distintos a los de la vez pasada */
  const LUGAR=[{k:'calle',cielo:'#a9b7bd',mus:['menu',1]},{k:'noche',cielo:'#141a3c',mus:['jugada',.96]},{k:'playa',cielo:'#8fd0f0',mus:['malecon',.92]},{k:'azotea',cielo:'#f2a66a',mus:['pajaros',.95]},{k:'teatro',cielo:'#2a1018',mus:['selfie',.95]}];
  let lug=null;const lugar=()=>{if(!lug){let u='';try{u=localStorage.vmLugar||'';}catch{}const q=(location.search.match(/lugar=(\w+)/)||[])[1],L=LUGAR.filter(l=>q?l.k===q:l.k!==u);lug=L[Math.random()*L.length|0]||LUGAR[0];try{localStorage.vmLugar=lug.k;}catch{}for(let i=BAILE.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[BAILE[i],BAILE[j]]=[BAILE[j],BAILE[i]];}}return lug;};
  /* cada arranque, un baile distinto al anterior */
  let paseo='';const solo=()=>{if(!paseo){let u='';try{u=localStorage.vmBaile||'';}catch{}const L=['samba','disco','thriller','swing','hiphop','baile','gana','break'].filter(k=>k!==u);paseo=L[Math.random()*L.length|0];try{localStorage.vmBaile=paseo;}catch{}}return paseo;};
  /* soniditos burlones mientras espera que lo toquen (el navegador solo deja sonar tras el primer toque) */
  let bu=.5,boca=0,ub=-1;const BURLA=[
    ()=>{[784,784,659,880,784,659].forEach((f,i)=>tone(f,f*.97,.13,.07,'square',i*.17));return 1.1;},
    ()=>{for(let i=0;i<6;i++)tone(520+i*45,380+i*35,.08,.08,'square',i*.11);return .7;},
    ()=>{for(let i=0;i<9;i++)tone(120-i*4,70,.05,.13,'sawtooth',i*.05);return .5;},
    ()=>{tone(600,1500,.22,.07,'triangle');tone(1500,700,.3,.07,'triangle',.26);return .6;},
    ()=>{SFX.play('risa',.8,1.2);laugh();return .9;}];
  function burla(dt,T){bu-=dt;boca-=dt;if(bu<0&&ac&&ac.state==='running'&&!cfg.mute){let i;do i=Math.random()*BURLA.length|0;while(i===ub);ub=i;boca=BURLA[i]();bu=boca+.9+Math.random()*1.4;}return boca>0?(Math.sin(T*24)>0?'ja':'eno'):(T%5<2.5?'pre':'ok');}
  let fallo=0;
  function toca(ev){if(paso!=='tocame'||state!=='tocame')return;audio();
    /* si el primer toque cae fuera de él, se burla; el siguiente ya vale donde sea */
    if(ev&&ev.detail&&PT.listo&&!fallo){const W=innerWidth,H=innerHeight;/* las letras también valen */if(ev.clientY<H*.6&&Math.hypot((ev.clientX-W/2)/Math.min(W*.42,H*.34),(ev.clientY-H*.44)/(H*.34))>1){fallo=1;bu=.25;ub=0;return;}}
if(!PT.listo){paso='logo';t=0;state='menu';scr('sLogo');return;}paso='golpe';t=0;estr=0;golpe=Math.random()<.5?1:0;state='menu';scr('sLogo');SFX.step(0);$('flash').style.opacity=.95;setTimeout(()=>$('flash').style.opacity=0,50);burst(0,1.3,.8,'#ff4a5e',22,6,.2);burst(0,1.3,.8,'#f7dc85',16,5,.16);VM.jolt=1;rumble(200,1);
    /* antes de que lleguen las muestras, el golpe suena con pitidos */
    if(SFX.listo){SFX.play('golpe',1);SFX.play('bonk',.9);if(golpe)SFX.play('caida',.9,1.1,0,.12);}else{tone(180,50,.25,.35,'triangle');if(golpe)tone(1900,260,1,.12,'sine',.12);}}
  function logo(){paso='logo';t=0;vec.g.rotation.set(0,0,0);vec.gesto='ja';vec.pan=0;for(const l of vec.legs)l.rotation.set(0,0,0);$('flash').style.opacity=.9;setTimeout(()=>$('flash').style.opacity=0,60);SFX.play('risa',.9);SFX.play('explota',.35,1.3,0,.75);}
  function titulo(){paso='menu';if(state==='menu')hub();}
  return{llega(i){if(P&&P[i])P[i].llega=1;},root,ui,carga,adios,draw,toca,titulo,musica:()=>lugar().mus,get paso(){return paso;},salta(){paso='menu';t=9;},
    /* la portada tapa al juego cargado mientras estás en los menús */
    pone(on){if(root.visible===on)return;root.visible=on;ui.visible=on;if(fondo&&!on)fondo.visible=false;if(cur)rootDe(cur).visible=!on;if(on){scene.fog.near=26;scene.fog.far=70;scene.fog.color.set(CIELO.otro);ring0();}else{scene.fog.near=38;scene.fog.far=120;ambiente();}}};
  function ring0(){gl.style.filter='';}
})();
