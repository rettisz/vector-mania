/* INTERFAZ PS1. La página sigue siendo la que recibe clics, foco, mando y dedos, pero no se ve:
   cada cuadro se copia a piezas low poly (tablas, tubos, teclas, letras) que pasan por el mismo filtro que el juego. */
let U=1;
const medir=()=>{U=Math.max(1,Math.min(innerWidth,innerHeight)/520);document.documentElement.style.setProperty('--u',U+'px');};medir();addEventListener('resize',medir);
const H3=(()=>{
  const sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(0,1,0,-1,-900,900),luz=new THREE.DirectionalLight('#fff',2.1);sc.add(new THREE.HemisphereLight('#fff','#8d8478',1.9),luz);luz.position.set(-3,6,7);
  let on=false,kk=1,kt=1,K={};const M=new Map(),lam=(c,o)=>new THREE.MeshLambertMaterial({color:c,flatShading:true,...o});
  /* grano: una textura chiquita para que nada se vea liso */
  const grano=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=Sims.rng(7);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const v=205+(r()*34|0)-(j%8===0?26:0)-(r()<.03?45:0);x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,1,1);}const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;})();
  const MT={},mtl=c=>MT[c]||(MT[c]=lam(c,{map:grano}));
  /* tabla con bisel: w x h, borde b, alto z */
  function bisel(w,h,b,z){const X=w/2,Y=h/2,P=[[-X,-Y,0],[X,-Y,0],[X,Y,0],[-X,Y,0],[-X+b,-Y+b,z],[X-b,-Y+b,z],[X-b,Y-b,z],[-X+b,Y-b,z]],F=[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],p=[],u=[];for(const f of F)for(const i of[0,1,2,0,2,3]){const q=P[f[i]];p.push(...q);u.push(q[0]/42,q[1]/42);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g;}
  function tabla(w,h,c,marco='#4b2a18',b=5*U){const g=new THREE.Group();mesh(g,bisel(w,h,b,8),mtl(marco));mesh(g,bisel(Math.max(2,w-b*1.5),Math.max(2,h-b*1.5),b*.7,6),mtl(c),0,0,6);return g;}
  const tornillo=(g,x,y)=>{const m=cyl(g,'#b9bcbe',x,y,14,3.2*U,3,6);m.rotation.x=Math.PI/2;};
  /* sombra punteada de un pixel */
  const PUN=(()=>{const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1,1);x.fillRect(1,1,1,1);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshBasicMaterial({map:t,alphaTest:.5});})();
  const sombra=(g,w,h,d=7)=>{const p=new THREE.PlaneGeometry(w,h),u=p.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w*kk/2,u.getY(i)*h*kk/2);mesh(g,p,PUN,d*1.5*U,-d*1.9*U,-6);mesh(g,bisel(w,h,2*U,1),mtl('#2a1710'),d*.35*U,-d*U,-4);};
  /* texto de consola: se dibuja al tamaño exacto del pixel del juego y se deja en dos colores */
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  function texto(o,t,{px,c,b,an,al='center',hasta=1e9,f='"Lilita One",Impact,sans-serif',peso='400'}){
    const s=Math.max(10,Math.round(px*kt)),W=an?Math.max(8,Math.floor(an*kt)):1e4,F=`${peso} ${s}px ${f}`,bo=b?Math.max(1,Math.round(s*.11)):0;cx.font=F;const L=[];
    for(const pa of t.split('\n')){let l='';for(const w of pa.split(' ')){const q=l?l+' '+w:w;if(cx.measureText(q).width>W&&l){L.push(l);l=w;}else l=q;}L.push(l);}
    const an2=Math.ceil(Math.max(...L.map(l=>cx.measureText(l).width)))+bo*2+4,lh=Math.round(s*1.12),al2=lh*L.length+bo*2+4;if(cv.width<an2)cv.width=an2;if(cv.height<al2)cv.height=al2;cx.clearRect(0,0,an2,al2);cx.font=F;cx.textBaseline='middle';cx.textAlign=al==='center'?'center':'left';cx.lineJoin='round';
    const x=al==='center'?an2/2:bo+2;let va=0;L.forEach((l0,i)=>{const l=l0.slice(0,Math.max(0,hasta-va));va+=l0.length+1;if(!l)return;const y=bo+2+lh*(i+.5);if(bo){cx.strokeStyle='#000';cx.lineWidth=bo*2;cx.strokeText(l,x,y);}cx.fillStyle='#fff';cx.fillText(l,x,y);});
    const d=cx.getImageData(0,0,an2,al2),q=d.data,col=new THREE.Color(c).getHexString(THREE.SRGBColorSpace),R=parseInt(col.slice(0,2),16),Gg=parseInt(col.slice(2,4),16),B=parseInt(col.slice(4),16),bc=b?new THREE.Color(b).getHexString(THREE.SRGBColorSpace):'000000',r2=parseInt(bc.slice(0,2),16),g2=parseInt(bc.slice(2,4),16),b2=parseInt(bc.slice(4),16);
    for(let i=0;i<q.length;i+=4){if(q[i+3]<115){q[i+3]=0;continue;}const y=(i/4/an2|0)%lh,cl=b?q[i]>120:true,sh=cl?1-.16*(y/lh):1;q[i]=(cl?R:r2)*sh;q[i+1]=(cl?Gg:g2)*sh;q[i+2]=(cl?B:b2)*sh;q[i+3]=255;}
    const tc=document.createElement('canvas');tc.width=an2;tc.height=al2;tc.getContext('2d').putImageData(d,0,0);const tx=new THREE.CanvasTexture(tc);tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.colorSpace=THREE.SRGBColorSpace;
    const m=mesh(o,new THREE.PlaneGeometry(an2/kt,al2/kt),new THREE.MeshBasicMaterial({map:tx,alphaTest:.5}));m.layers.set(1);m.propia=true;m.wpx=an2/kt;m.hpx=al2/kt;m.nw=an2;m.nh=al2;return m;}
  /* al pixel exacto, para que no se deformen las letras */
  const justo=(m,x,y)=>{const f=(v,n)=>(Math.round(v*kt-n/2)+n/2)/kt;m.position.x=f(x,m.nw);m.position.y=-f(y,m.nh);};
  const limpia=g=>{g.traverse(m=>{if(m.isMesh&&m.propia){m.geometry.dispose();m.material.map&&m.material.map.dispose();m.material.dispose();}});sc.remove(g);};
  /* modelos de los kits, sin el temblor de vértices (aquí deformaría las letras) */
  const SM=new Map(),liso=g=>{g.traverse(m=>{if(m.isMesh){let q=SM.get(m.material);if(!q)SM.set(m.material,q=new THREE.MeshLambertMaterial({map:m.material.map,emissiveMap:m.material.map,emissive:'#555'}));m.material=q;}});return g;};
  const pieza=(p,k,n,x=0,y=0,z=0,s=1)=>{const g=liso(pon(p,K[k][n],x,y,z));g.scale.setScalar(s);return g;};
  /* tecla de los kits: base y tapa que se hunde */
  const TK={key:['W','A','S','D'],pad:['Triangulo','Cuadrado','Equis','Circulo']};
  const manchita=(g,s,w,x,y)=>{const p=new THREE.CircleGeometry(w/2,10),u=p.attributes.uv,k=Math.max(4,Math.round(s*w*kk/2));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*k,u.getY(i)*k);return mesh(g,p,PUN,x,y,-.3);};
  function tecla(p,n,s){const g=new THREE.Group();g.scale.setScalar(s);manchita(g,s,1.35,.1,-.16);const i=new THREE.Group();i.rotation.x=-.42;g.add(i);pieza(i,'botones',n+'_Base');g.tapa=pieza(i,'botones',n+'_Tapa');p.add(g);return g;}
  const aprieta=(g,v)=>{g.v=(g.v||0)+((v?1:0)-(g.v||0))*.5;g.tapa.position.z=-g.v*.14;};
  /* tubo: barra de vida, tiempo, etc. */
  const G8=new THREE.CylinderGeometry(.5,.5,1,8,1);G8.rotateZ(Math.PI/2);
  function tubo(w,h,c){const g=new THREE.Group(),b=mesh(g,G8,mtl('#2e2624'));b.scale.set(w,h,h*.6);b.position.z=-h*.4;g.lleno=mesh(g,G8,mtl(c));g.lleno.scale.set(w,h*.74,h*.74);for(const s of[-1,1]){const t=mesh(g,G8,mtl('#9a8f86'));t.scale.set(h*.42,h*1.35,h*1.35);t.position.x=s*w/2;t.position.z=h*.2;}g.w=w;return g;}
  const llena=(g,k,c)=>{const w=Math.max(.001,g.w*k);g.lleno.visible=k>.004;g.lleno.scale.x=w;g.lleno.position.x=-g.w/2+w/2;g.lleno.material=mtl(c);};

  /* qué se copia y cómo */
  const SEL=[['.box','panel',-60],['#res li,.tb','tira',-45],['#sec,#cas','cartel',-50],['.scr button,#fell button,#bPause,#salaB button,#bIni,#bUni,#bJug,#bEli,#bTab,#bGen,#bTra,#genL button,#bPrac,#tabB button,#guiaT button,#ops button,#bFoto','boton',-35],['#dial','globo',-55],['.mk','texto',0],['#nomS,#tabT','titulo',0],['[data-k]','guia',10],['#asientos button','nombre',0],['.scr h1,.scr h2','titulo',0],
    ['.scr p,.scr dt,.scr dd,#fT,.nota,#aviso,label.c>span,label.s>span,label.s>output,#info,#warn,#meta,#pracT,#casT,#casD,#vox,#ayuda b,#secT,.tb span,.tb b,.tb em,#msg,.tag span,.pop,#res li>*,#sayA,#sayB','texto',0],
    ['input[type=checkbox]','check',-20],['input[type=range]','rango',-20],['#prog,#bar,.tag i','tubo',-30],['#dia button','opcion',-30],['.pad','pad',-30],['#say','cartel',-50],['#sig','senal',-20]];
  const claseDe=e=>e.style.getPropertyValue('--c')?e.style.getPropertyValue('--c').trim():e.classList.contains('go')||e.closest('#games,#games2')?'#c8261c':e.closest('#who')?'#d9c79a':'#117c78';
  /* las fichas nuevas se arman con un objeto del propio juego sobre un disco */
  const COLF=['#c8261c','#117c78','#e08a1e','#5b3fa0','#2f7d3b','#2456c8'];
  const ficha=(p,k,x,y,z,s)=>{const f=FICHA[k];if(f)return pieza(p,'fichas','Ficha_'+f,x,y,z,s);const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);miniFicha(g,k,m=>new THREE.MeshLambertMaterial({map:m.map,emissiveMap:m.map,emissive:'#555'}));return g;};
  const FICHA={combi:'Combi',puerta:'Puerta',ceviche:'Ceviche',malecon:'Malecon',dice:'Dice',pajaros:'Pajaros',rappi:'Rappi',selfie:'Selfie',formas:'Formas',cohete:'Cohete'};
  const HACE={
    panel(g,e,r){sombra(g,r.width,r.height,13);g.add(tabla(r.width,r.height,'#ffedbd','#7a4526',9*U));for(const x of[-1,1])for(const y of[-1,1])tornillo(g,x*(r.width/2-13*U),y*(r.height/2-13*U));},
    tira(g,e,r){g.add(tabla(r.width,r.height,e.classList.contains('me')?'#f7ecc8':'#cdb57c','#8a6a3c',3*U));const c=getComputedStyle(e).getPropertyValue('--c')||'#fff';const q=mesh(g,bisel(16*U,16*U,3*U,8),mtl(c.trim()),-r.width/2+20*U,0,14);},
    boton(g,e,r){const ac=e.getAttribute('aria-pressed')==='true',c=ac?getComputedStyle(e).getPropertyValue('--c').trim():claseDe(e);sombra(g,r.width,r.height);const i=g.i=new THREE.Group();g.add(i);const claro=c==='#d9c79a';
      i.add(tabla(r.width,r.height,c,claro?'#7a5c34':'#3a2015',Math.min(5*U,r.height*.13)));const gr={bIni:'Letrero_Iniciar',bUni:'Letrero_Unirse',bJug:'Letrero_Iniciar',bTab:'Letrero_Iniciar',bEli:'Letrero_Unirse'}[e.id];if(gr){i.clear();const q=pieza(i,'menu',gr);q.scale.set(r.width/5,r.height/1.4,60);const m=texto(i,e.getAttribute('aria-label'),{px:Math.min(r.height*.42,r.width*.13),c:'#fff6e0',b:'#1d100a'});m.position.set(0,0,40);return;}
      const id=e.id.replace(/^[gh]_/,''),fi=e.closest('#games,#games2')&&VM.games[id]&&id,mo={cKey:1,cPad:1,cTouch:1}[e.id];let dx=0;
      if(fi){const s=r.height*.92;g.fi=ficha(i,fi,-r.width/2+s*.6,0,26,s);dx=s*.55;}
      if(e.id==='bPause'){for(const x of[-1,1])mesh(i,bisel(r.width*.16,r.height*.42,2*U,6),mtl('#fff6e0'),x*r.width*.13,0,14);}
      else if(mo){const T=g.mo=new THREE.Group();T.position.set(0,r.height*.16,40);i.add(T);const s=r.height*.3;T.position.z=40+s*.9;const an=r.width-34*U;if(e.id==='cKey'){const a=Math.min(s*1.02,an/5.75),k=CTL.teclado((q,t)=>{const m=texto(q,t,{px:a*.42,c:'#fff6e0'});m.scale.setScalar(1/a);m.position.z=.24;});k.scale.setScalar(a);k.position.set(-a*.78,0,0);T.add(k);const m=CTL.mouse();m.scale.setScalar(a*1.18);m.position.set(a*2.18,-a*.08,0);T.add(m);}else if(e.id==='cPad'){const m=CTL.mando();m.scale.setScalar(Math.min(s*1.15,an/3.5));m.position.y=s*.06;T.add(m);}else pieza(T,'botones','Celular',0,0,0,s*.85);
        const m=texto(i,e.textContent.trim(),{px:19*U,c:'#fff6e0',b:'#241410'});m.position.set(0,-r.height*.34,30);}
      else{const st=getComputedStyle(e),m=texto(i,e.textContent.trim(),{px:parseFloat(st.fontSize),c:claro?'#2a1a12':'#fff6e0',b:claro?null:'#241410',an:r.width-10*U-dx*1.4});m.position.set(dx,0,30);g.tx=m;}},
    titulo(g,e,r){const px=parseFloat(getComputedStyle(e).fontSize),ce=getComputedStyle(e).textAlign==='center',t=e.textContent.trim(),W=r.width;/* parte en líneas si no entra */
      let L=[t];const an=s=>s.length*px*.62;if(an(t)>W*1.15){const w=t.split(' ');L=[];let l='';for(const q of w){if(l&&an(l+' '+q)>W*1.1){L.push(l);l=q;}else l=l?l+' '+q:q;}L.push(l);}
      const h=Math.min(px*.86,r.height/L.length*.8);g.L=L.map((s,i)=>{const o=letrero(s,h,e.dataset.c||'#e0281c',W);o.traverse(m=>{if(m.isMesh)m.renderOrder=1;});const w=o.ancho*o.scale.x;o.position.set(ce?0:-W/2+w/2,r.height/2-(i+.5)*r.height/L.length-o.scale.y/2,10);g.add(o);return o;});},
    texto(g,e,r){const st=getComputedStyle(e),pa=!!e.closest('.box,.tb'),bo=!pa&&!['aviso','sayA','sayB','secT','casT','casD'].includes(e.id);let c=st.color,t=e.textContent.trim();if(!t)return;if(e.id==='aviso')g.add(tabla(r.width,r.height,'#f7ecc8','#c8261c',4*U));const li=e.closest('#res li');
      const ce=!pa||st.textAlign==='center'||li&&e.tagName==='B',m=g.tx=texto(g,t,{px:parseFloat(st.fontSize)*(e.closest('.tag')?1.05:1),c,b:bo?'#160e0c':null,an:e.closest('.tag,.pop')||e.id==='info'?0:Math.max(r.width+2*U,40),al:ce?'center':'left'});m.position.z=20;g.al=ce?0:1;},
    nombre(g,e,r){const i=+e.id.slice(2);if(i===cfg.who)return;const m=texto(g,CAST[i][0],{px:21*U,c:CAST[i][1],b:'#120b09'});m.position.set(0,-r.height/2-8*U,10);},
    globo(g,e,r){/* cartel grueso de cartón: cara, cantos y soga; se balancea entero */
      const w0=r.width,h0=r.height,z=34*U;{const p=new THREE.PlaneGeometry(w0,h0),u=p.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w0*kk/2,u.getY(i)*h0*kk/2);mesh(g,p,PUN,15*U,-19*U,-60);}
      const q=g.q=new THREE.Group();g.add(q);const c=mesh(q,new THREE.BoxGeometry(w0,h0,z),mtl('#8a5a34'),0,0,-z/2);const lom=mesh(q,new THREE.BoxGeometry(w0*.985,h0*.97,z*.5),mtl('#c9a05e'),0,0,-z*.5);lom.scale.set(1.012,1.03,1);
      const m=pieza(q,'fiesta','Globo_Vector',0,0,2);m.scale.set(w0/6,h0/1.8,90);for(const x of[-1,1])for(const y of[-1,1])tornillo(q,x*(w0/2-13*U),y*(h0/2-12*U));
      g.fl=pieza(q,'fiesta','Globo_Continuar',w0/2-30*U,-h0/2+24*U,60,58*U);},
    guia(g,e,r){g.gu=guiar(g,e.dataset.k,r);if(e.id==='tutK')g.vivo=e.dataset.k;if(e.closest('#ayuda'))g.mio=e.dataset.k;},
    check(g,e,r){const s=Math.min(r.width,r.height);g.add(tabla(s,s,'#fff3d6','#3a2015',3*U));if(e.checked){const m=pieza(g,'formas','Caramelo_Equis',0,0,16,s*.95);}},
    rango(g,e,r){const t=g.t=tubo(r.width,9*U,'#f3b200');g.add(t);g.b=cyl(g,'#c8261c',0,0,20,9*U,10,8);g.b.rotation.x=Math.PI/2.4;g.r=r;},
    tubo(g,e,r){const f=e.id==='bar'?1:e.id==='prog'?.95:.9;g.t=tubo(r.width-4*U,Math.max(7*U,r.height*f),'#f3b200');g.add(g.t);},
    opcion(g,e,r){const i=+e.dataset.p,fo=!!V.formas,d=inp.dev,h=Math.min(r.height*.98,r.width*.42),n=(d==='key'?TK.key:TK.pad)[i],ico=d!=='touch'||fo;if(V.opTxt)return opTexto(g,e,r,i,n);if(V.icono)return opIcono(g,e,r,i,n);const nom=(V.ctl.names||Sims.dice.POSE)[i];
      if(!ico){sombra(g,r.width,r.height);g.add(tabla(r.width,r.height,'#c8261c','#3a2015'));const m=texto(g,nom,{px:19*U,c:'#fff6e0',b:'#241410'});m.position.z=30;return;}
      const s=d==='key'||!fo?h*.92:h*1.12,two=!fo,k=g.k=tecla(g,n,s);k.position.x=two?-r.width*.3:0;
      if(!fo){const m=texto(g,nom,{px:17*U,c:'#fff6e0',b:'#160e0c'});m.position.set(r.width*.16,0,30);}},
    pad(g,e,r){const s=r.width;if(e.id==='pl'){const i=new THREE.Group();i.scale.setScalar(s/1.25);i.rotation.x=-.2;g.add(i);manchita(i,s,1.4,.06,-.12);pieza(i,'botones','Palanca_Base');g.pal=pieza(i,'botones','Palanca_L');return;}
      const ce=cur==='ceviche',c=ce?(e.id==='pa'?'#d3261b':'#2456c8'):e.id==='pa'?'#c8261c':'#117c78',i=new THREE.Group();i.scale.setScalar(s);i.rotation.x=-.36;g.add(i);manchita(i,s,1.15,.05,-.1);const ar=cyl(i,'#241c1a',0,0,-.05,.5,.22,10);ar.rotation.x=Math.PI/2;const ta=g.ta=new THREE.Group();i.add(ta);const q=mesh(ta,new THREE.CylinderGeometry(.36,.43,.22,10),mtl(c),0,0,.14);q.rotation.x=Math.PI/2;
      if(!ce&&e.textContent){const m=texto(g,e.textContent,{px:Math.max(14*U,s*.17),c:'#fff6e0',b:'#160e0c',an:s*1.1});m.position.set(0,-s*.02,120);g.tt=m;}},
    cartel(g,e,r){sombra(g,r.width,r.height);g.add(tabla(r.width+10*U,r.height+6*U,'#fbeecb','#c8261c',5*U));},
    senal(g,e,r){const t=g.tx2=new THREE.CanvasTexture(e);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;const c=mesh(g,bisel(1,1,.02,.1),mtl('#1d1614'),.03,-.03,-9);mesh(g,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,alphaTest:.5}));}
  };
  function opTexto(g,e,r,i,n){const k=V.opKey(i).split('|')[1],c=k==='si'?'#22a04b':k==='no'?'#c8261c':k==='yo'?'#e08a1e':k==='-'?'#7d766c':'#fbeecb',cl=k==='';sombra(g,r.width,r.height);const t=tabla(r.width,r.height,c,'#3a2015',4*U);t.position.z=-14;g.add(t);const to=inp.dev==='touch',s=Math.min(r.height*.72,56*U);if(!to){g.k=tecla(g,n,s);g.k.position.x=-r.width/2+s*.68;}const an=r.width-(to?20*U:s*1.5),m=texto(g,V.opTxt(i),{px:Math.min(23*U,r.height*.36),c:cl||k==='-'?'#1d120e':'#fff6e0',b:cl||k==='-'?null:'#241410',an});m.position.set(to?0:s*.62,0,30);}
  const EXTRA={};function opIcono(g,e,r,i,n){const[ki,no,z]=V.icono(i),to=inp.dev==='touch',h=r.height;sombra(g,r.width,h);const t=tabla(r.width,h,e.classList.contains('on')?'#fff':'#e9d7a6','#3a2015',4*U);t.position.z=-14;g.add(t);if(!to){g.k=tecla(g,n,Math.min(h*.66,48*U));g.k.position.set(-r.width*.27,0,20);}const q=EXTRA[ki];if(q){const m=liso(pon(g,q[no],to?0:r.width*.18,-h*.1,60));m.scale.setScalar(h*z);m.rotation.x=.75;}else kit(ki).then(a=>{EXTRA[ki]=a;for(const[el,o]of M)if(o.k==='opcion')o.ke='';});}
  /* el botón de verdad, según con qué juega cada uno; se hunde solo para enseñar */
  function guiar(g,k0,r){const d=inp.dev,k=k0.replace('!','').replace('mira','aim'),L=[],hh=r.height,ww=r.width,iz=!!g.izq;let s=hh*.94;
    const pone=(n,x,y,z=1)=>{const q=tecla(g,n,s*z);q.position.set(x,y,0);L.push(q);return q;};
    const palo=()=>{const i=new THREE.Group();i.scale.setScalar(s*.95);i.rotation.x=-.25;g.add(i);pieza(i,'botones','Palanca_Base');const p=pieza(i,'botones',/mira/.test(k0)?'Palanca_R':'Palanca_L');return p;};
    const dedo=c=>{const i=new THREE.Group();i.scale.setScalar(s);i.rotation.x=-.36;g.add(i);const ar=cyl(i,'#241c1a',0,0,-.05,.5,.22,10);ar.rotation.x=Math.PI/2;const t=new THREE.Group();i.add(t);const q=mesh(t,new THREE.CylinderGeometry(.36,.43,.22,10),mtl(c),0,0,.14);q.rotation.x=Math.PI/2;const m=pieza(g,'botones','Dedo',s*.12,-s*.06,60,s*.75);m.rotation.set(.5,-.35,.35);return{tapa:t,m,s};};
    const cru=n=>{s=hh*.5;const x=s*1.02;pone(n[0],0,s*.5);pone(n[1],-x,-s*.5);pone(n[2],0,-s*.5);pone(n[3],x,-s*.5);};
    if(/^p\d/.test(k)){const i=+k[1];pone((d==='key'?TK.key:TK.pad)[i],0,0);}
    else if(k==='a'||k==='b'){const A=k==='a';if(d==='key'){const n=cur==='pajaros'?'':A?'Espacio':'Shift';if(!n){const q=A?'Izq':'Der',m=CTL.mouse(q);m.scale.setScalar(s*.72);g.add(m);L.push({tapa:m.getObjectByName(q),mouse:1});}else{s=Math.min(s,ww/(A?4.3:2.2));pone(n,0,0);}}
      else if(d==='pad')pone(cur==='pajaros'?(A?'R2':'L2'):A?'Equis':'Cuadrado',0,0);else{const x=dedo(cur==='ceviche'?(A?'#d3261b':'#2456c8'):A?'#c8261c':'#117c78');L.push(x);g.dedo=x;}}
    else if(k==='ay'){const i=new THREE.Group();i.rotation.x=-.3;g.add(i);if(d==='key'){i.add(tabla(hh*1.05,hh,'#fbeecb','#3a2015',3*U));texto(i,'P',{px:hh*.66,c:'#1d120e'}).position.z=30;}else i.add(tabla(hh*2.1,hh*.95,'#e4e7ec','#20242b',3*U));}
    else if(/^f[azjrs]$/.test(k)){const t=k[1];if(d==='key'&&(t==='a'||t==='z')){const q=t==='a'?'Izq':'Der',m=CTL.mouse(q);m.scale.setScalar(s*.72);g.add(m);L.push({tapa:m.getObjectByName(q),mouse:1});}else{const n=d==='key'?{j:'Espacio',r:'R',s:'Shift'}[t]:{a:'R2',z:'L2',j:'Equis',r:'Cuadrado'}[t];s=Math.min(s,ww/(n==='Espacio'?4.3:2.2));pone(n,0,0);}}
    else if(k==='move'){if(d==='key')cru(TK.key);else g.pal=palo();}
    else if(k==='x'){if(d==='key'){pone('A',-s*.6,0);pone('D',s*.6,0);}else g.pal=palo();g.soloX=1;}
    else if(k==='aim'){if(d==='key'){const m=g.mou=CTL.mouse();m.scale.setScalar(s*.72);g.add(m);}else if(d==='pad')g.pal=palo();else{pieza(g,'botones','Celular',0,0,0,s*.45);const q=pieza(g,'botones','Dedo',0,0,60,s*.6);q.rotation.set(.5,-.35,.35);g.mou=q;}}
    else if(k==='pose'){if(d==='key')cru(TK.key);else{s=hh*.42;pone('Triangulo',0,s*.95);pone('Cuadrado',-s*1.15,0);pone('Equis',0,-s*.95);pone('Circulo',s*1.15,0);}}
    g.L=null;g.teclas=L;g.rapido=k0.includes('!');return 1;}
  /* en la demostración, el botón se hunde cuando el Vector de la escena lo aprieta de verdad */
  function copia(g,q,T){const k=g.vivo,pul=t=>q.t-t<.11;let P=[];if(k==='a'||k==='fa')P=[q.a||pul(q.ta)];else if(k==='fj')P=[q.b||pul(q.tb)];else if(k==='fz')P=[inp.zoom];else if(k==='fr')P=[q.pose===0&&q.t-q.tp<.25];else if(k==='fs')P=[Math.hypot(q.x,q.y)>.9];else if(k==='b')P=[q.b||pul(q.tb)];else if(k==='move')P=[q.y>.3,q.x<-.3,q.y<-.3,q.x>.3];else if(k==='x')P=[q.x<-.3,q.x>.3];else if(k==='pose')P=[0,1,2,3].map(i=>q.pose===i&&q.t-q.tp<.2);
    g.teclas.forEach((o,i)=>{const on=!!P[i];if(o.mouse){o.tapa.rotation.x=on?.16:0;return;}if(o.m){o.v=(o.v||0)+((on?1:0)-(o.v||0))*.5;o.tapa.position.z=-o.v*.14;o.m.position.y=-o.s*.06+(1-o.v)*o.s*.14;o.m.position.x=o.s*.12+(1-o.v)*o.s*.1;return;}aprieta(o,on);});
    if(g.pal){const x=k==='aim'?Math.cos(T*2.4):q.x||0,y=k==='aim'?Math.sin(T*2.4):q.y||0;g.pal.rotation.set(g.soloX?0:-y*.5,x*.5,0);g.pal.position.set(x*.12,g.soloX?0:y*.12,0);}if(g.mou){g.mou.position.x=clamp((q.ax||0)/7,-1,1)*30*U;g.mou.position.y=clamp(((q.ay||3.5)-3.5)/4,-1,1)*16*U;}}
  /* en la guía de la partida los botones se hunden cuando tú los aprietas */
  const YO={t:1,ta:-9,tb:-9,tp:-9,pose:-1};
  function mueve(g,T){if(g.mio){if(g.mio==='ay')return;YO.a=inp.a;YO.b=inp.b;YO.x=inp.x;YO.y=inp.y;YO.ax=inp.ax;YO.ay=inp.ay;g.vivo=g.mio;return copia(g,YO,T);}const dq=DEMO.q;if(dq&&g.vivo)return copia(g,dq,T);const v=g.rapido?9:3.2,n=g.teclas.length;g.teclas.forEach((q,i)=>{const on=n===1?Math.sin(T*v)>0:Math.floor(T*1.7)%n===i;if(q.mouse){q.tapa.rotation.x=on?.16:0;return;}if(q.m){q.v=(q.v||0)+((on?1:0)-(q.v||0))*.5;q.tapa.position.z=-q.v*.14;q.m.position.y=-q.s*.06+(1-q.v)*q.s*.14;q.m.position.x=q.s*.12+(1-q.v)*q.s*.1;return;}aprieta(q,on);q.rotation.z=on&&g.rapido?Math.sin(T*30)*.03:0;});
    if(g.pal){const a=T*2.4;g.pal.rotation.set(g.soloX?0:-Math.sin(a)*.5,Math.cos(a)*.55,0);g.pal.position.set(Math.cos(a)*.12,g.soloX?0:Math.sin(a)*.12,0);}if(g.mou){g.mou.position.x=Math.cos(T*2.2)*22*U;g.mou.position.y=Math.sin(T*4.4)*9*U;}}
  const llave=(k,e,r)=>{if(k==='guia')return e.dataset.k+inp.dev+cur+Math.round(r.width)+'|'+Math.round(r.height)+kk+kt;let s=k==='globo'?'':k==='nombre'?cfg.who:k==='tubo'||k==='senal'?'':e.textContent;if(k==='texto'||k==='boton')s+=e.className+(e.getAttribute('aria-pressed')||'')+(e.closest('li')?.className||'')+(k==='texto'?e.style.color:'');if(k==='check')s=e.checked;if(k==='panel')s='';if(k==='tira')s=e.className+e.style.cssText;if(k==='pad')s+=cur;if(k==='opcion')s=inp.dev+cur+(V.opKey?V.opKey(+e.dataset.p):'')+(V.icono?e.className:'');
    const w=k==='senal'?0:(k==='texto'&&e.closest('.tag,.pop,#info'))?0:Math.round(r.width),h=k==='senal'||k==='texto'?0:Math.round(r.height);return s+'|'+w+'|'+h+'|'+kk+kt;};
  let gen=0;
  function sigue(T,dt){
    gen++;const W=innerWidth,H=innerHeight;kk=PS1.h/Math.min(W,H);{const R=rend.getPixelRatio();kt=R/Math.max(1,Math.round(R/(kk*3)));}cm.right=W;cm.bottom=-H;cm.updateProjectionMatrix();
    for(const[sel,k,z]of SEL)for(const e of document.querySelectorAll(sel)){
      if(e.closest('[hidden]')||e.style.display==='none')continue;const r=e.getBoundingClientRect();if(!r.width||r.bottom<-60||r.top>H+60)continue;
      if(k==='nombre'&&!$('genL').hidden){const q=$('genL').getBoundingClientRect(),y=r.bottom+10*U;if(r.right>q.left-10*U&&y>q.top-8*U&&y<q.bottom+14*U)continue;}
      if(k==='texto'&&(!e.textContent.trim()||e.closest('.tag')&&document.body.classList.contains('sinnom')))continue;if(k==='senal'&&e.style.opacity==='0')continue;if(e.id==='bPause'&&state==='end')continue;
      let o=M.get(e);const ke=llave(k,e,r);if(!o||o.ke!==ke){const nace=o&&!o.muere?o.nace:undefined;if(o)limpia(o.g);const g=new THREE.Group();try{HACE[k](g,e,r);}catch(x){console.warn('pieza',k,x.message);}sc.add(g);M.set(e,o={g,ke,k,nace,hud:!!e.closest('#hud')});}
      if(o.muere)o.muere=0;if(o.nace===undefined)o.nace=T;o.gen=gen;const g=o.g,x=r.left+r.width/2,y=r.top+r.height/2,hud=!!e.closest('#hud');g.position.set(x,-y,(hud?-420:0)+z*2);
      if(k==='boton'){const f=e===document.activeElement&&e.matches(':focus-visible')||e.matches(':hover')&&inp.dev!=='touch';g.f=(g.f||0)+((f?1:0)-(g.f||0))*Math.min(1,dt*14);g.i.scale.setScalar(1+g.f*.06);g.i.rotation.z=calm?0:g.f*Math.sin(T*8)*.025;g.i.rotation.x=e.disabled?0:-g.f*.12;if(g.fi)g.fi.rotation.y=Math.sin(T*2.4+x)*.45;if(g.mo){g.mo.rotation.y=Math.sin(T*1.8+x)*.3;}g.position.z+=g.f*30;}
      if(k==='boton'&&e.matches(':active')&&!e.disabled){g.i.scale.setScalar(.93);g.i.position.set(2*U,-3*U,-8);}else if(k==='boton')g.i.position.set(0,0,0);
      if(k==='guia'&&g.teclas)mueve(g,T);
      if(k==='globo'){const t=$('dialT'),n=t.n|0,s=t.t||'';if(g.tn!==n||g.ts!==s||g.tk!==kk){g.tn=n;g.ts=s;g.tk=kk;if(g.tt){g.remove(g.tt);g.tt.geometry.dispose();g.tt.material.map.dispose();g.tt.material.dispose();g.tt=null;}if(n>0){g.tt=texto(g,s,{px:parseFloat(getComputedStyle(e).fontSize),c:'#2a1510',an:r.width-56*U,al:'left',hasta:n});const m=g.tt.material.map,re=new THREE.Mesh(g.tt.geometry,new THREE.MeshBasicMaterial({map:m,alphaTest:.5,color:'#000'}));re.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=vec3(1.,.97,.86);');};re.layers.set(1);re.position.set(2/kt*Math.max(1,kt*U*.5),-2/kt*Math.max(1,kt*U*.5),-1);g.tt.add(re);}}g.q.rotation.set(-.2+(calm?0:Math.sin(T*1.7)*.05),(calm?0:Math.sin(T*1.15)*.13),calm?0:Math.sin(T*1.4)*.012);const by=g.q.rotation.y*18*U;if(g.tt){const px=by-0-r.width/2+28*U+g.tt.wpx/2,f=(v,m)=>(Math.round(v*kt-m/2)+m/2)/kt;g.tt.position.set(f(x+px,g.tt.nw)-x,-(f(y,g.tt.nh)-y),150*U);}g.fl.visible=e.dataset.fin==='1'&&Math.sin(T*8)>-.3;g.fl.position.x=r.width/2-(30+Math.sin(T*8)*3)*U;}
      if(k==='titulo')g.L.forEach(l=>l.ls.forEach((q,i)=>{q.rotation.y=calm?0:Math.sin(T*2.2-i*.45)*.28;}));
      if(k==='texto'&&g.tx){const lx=g.al?r.left+g.tx.wpx/2:x;g.position.x=g.position.y=0;justo(g.tx,lx,y);if(e.id==='aviso'){g.children[0].position.set(x,-y,0);}if(e.id==='warn')g.position.z+=60;}
      if(k==='tubo'){const b=e.querySelector('i,b'),m=/scaleX\(([\d.]+)\)/.exec(b.style.transform),v=m?+m[1]:1,cl=e.className;let c='#f3b200';if(e.id==='bar'){c=/out/.test(cl)?(Math.sin(T*24)>0?'#ff5a4d':'#8a1008'):/low/.test(cl)?'#f26a00':/tubo/.test(cl)?'#f3b200':/cry/.test(cl)?'#5bb9e6':'#2fae4e';if(/cry/.test(cl)&&/low/.test(cl))c='#f3b200';}else if(e.closest('.tag'))c=b.style.background?'#d8231a':getComputedStyle(e).getPropertyValue('--c').trim()||c;llena(g.t,v,c);}
      if(k==='rango'){const v=(e.value-e.min)/(e.max-e.min||1);llena(g.t,v,'#f3b200');g.b.position.x=(v-.5)*(r.width-20*U);}
      if(k==='opcion'&&g.k){const pu=e.classList.contains('on')||(w.r[cfg.who]&&w.time-(w.r[cfg.who].poseT??-9)<.18&&(w.r[cfg.who].pose===+e.dataset.p||w.r[cfg.who].in?.at(-1)===+e.dataset.p));aprieta(g.k,pu);}
      if(k==='pad'){if(g.pal){g.pal.rotation.set(stick?-stick.vy*.5:0,stick?stick.vx*.5:0,0);g.pal.position.set(stick?stick.vx*.12:0,stick?stick.vy*.12:0,0);}else{const v=e.classList.contains('on');g.va=(g.va||0)+((v?1:0)-(g.va||0))*.5;g.ta.position.z=-g.va*.12;}}
      if(k==='senal'){g.tx2.needsUpdate=true;const m=/rotate\(([-\d.]+)deg\) scale\(([\d.]+)\)/.exec(e.style.transform),s=e.offsetWidth*(m?+m[2]:1);g.scale.set(s,s,40);g.rotation.z=m?-m[1]*Math.PI/180:0;g.position.y=-(e.offsetTop+s/2);}
    }
    for(const[e,o]of M){
      if(o.gen!==gen){if(!o.muere)o.muere=T;const q=(T-o.muere)/.13;if(o.hud||o.k==='guia'||calm||q>=1||q<0){limpia(o.g);M.delete(e);}else{const s=1-q;o.g.scale.set(1,Math.max(.01,s),1);o.g.position.y-=q*6*U;}continue;}
      /* las piezas caen y rebotan al abrir un menú, de arriba hacia abajo */
      if(!o.hud&&!calm&&o.k!=='senal'){const y=-o.g.position.y,d=o.k==='panel'||o.k==='globo'?0:.06+clamp(y/innerHeight,0,1)*.16,q=(T-o.nace-d)/.34;if(o.k==='texto'&&o.g.tx){o.g.visible=q>.25;if(q<1)o.g.position.y+=Math.max(0,1-q)*10*U;}else{const s=q<=0?.001:q>=1?1:1+2.2*(q-1)**3+1.2*(q-1)**2;o.g.visible=q>0;o.g.scale.set(q<1?Math.max(.001,s):1,q<1?Math.max(.001,s):1,1);if(q<1&&o.k!=='panel')o.g.rotation.z=(1-Math.min(1,q))*.12;else if(o.k!=='senal')o.g.rotation.z=0;}}
    }
  }
  Promise.all([kit('botones'),kit('fichas'),kit('formas'),kit('menu'),kit('fiesta'),PT.carga(),document.fonts?document.fonts.load('400 20px "Lilita One"').catch(()=>{}):0]).then(([a,b,c,d,f])=>{if(!LETRAS)return;K={botones:a,fichas:b,formas:c,menu:d,fiesta:f};on=true;document.body.classList.add('espejo');}).catch(e=>console.warn('Interfaz simple:',e.message));
  /* Vector de cuerpo entero sobre la pantalla, para los tutoriales */
  let vv=null;const vector=()=>{if(!vv){vv=person('#f1d579',{vector:true});sc.add(vv.g);vv.g.visible=false;}return vv;};
  return{ficha,vector,get vec(){return vv;},get on(){return on;},sigue,scene:sc,cam:cm,M,tecla,pieza,texto,tabla};
})();
