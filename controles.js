/* CONTROLES. Mando, mouse y teclado hechos por código: contornos curvos, piezas separadas y borde oscuro para que se lean en chico.
   Miran hacia +Z con el origen al centro. Se arman una vez y se clonan. */
const CTL=(()=>{
  const MM={},mt=c=>MM[c]||(MM[c]=new THREE.MeshLambertMaterial({color:c,flatShading:true})),NEG=new THREE.MeshBasicMaterial({color:'#170d0b'}),V=(x,y)=>new THREE.Vector3(x,y,0);
  const pon1=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;};
  /* contorno suave a partir de pocos puntos; simétrico si se pide */
  const suave=(P,n,sim)=>{const L=sim?[...P,...P.slice(1,-1).reverse().map(([x,y])=>[-x,y])]:P;return new THREE.Shape(new THREE.CatmullRomCurve3(L.map(p=>V(...p)),true,'centripetal').getPoints(n).slice(0,-1).map(p=>new THREE.Vector2(p.x,p.y)));};
  const saca=(s,d,b,t=b,seg=2)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:t,bevelOffset:-b,bevelSegments:seg,curveSegments:5});
  const redondo=(w,h,r)=>{const s=new THREE.Shape(),X=w/2,Y=h/2;s.moveTo(-X+r,-Y);s.lineTo(X-r,-Y);s.quadraticCurveTo(X,-Y,X,-Y+r);s.lineTo(X,Y-r);s.quadraticCurveTo(X,Y,X-r,Y);s.lineTo(-X+r,Y);s.quadraticCurveTo(-X,Y,-X,Y-r);s.lineTo(-X,-Y+r);s.quadraticCurveTo(-X,-Y,-X+r,-Y);return s;};
  const disco=(r,h,n=14,r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,h,n);g.rotateX(Math.PI/2);return g;};
  const guarda={},una=(k,f)=>()=>(guarda[k]||(guarda[k]=f())).clone();
  const mando=una('mando',()=>{const g=new THREE.Group(),C='#f2e6cc',N='#2b2430',R='#d5231c';
    const cont=[[0,.6],[.6,.63],[1.08,.6],[1.36,.36],[1.5,-.1],[1.6,-.62],[1.5,-1],[1.22,-1.08],[1,-.86],[.82,-.5],[.5,-.36],[0,-.36]];
    for(const s of[-1,1]){pon1(g,saca(redondo(.62,.3,.12),.1,.05),mt(R),s*.98,.62,-.06);pon1(g,saca(redondo(.56,.26,.12),.06,.05),mt(N),s*.98,.8,-.1);}
    const b=saca(suave(cont,56,true),.0,0);b.scale(1.055,1.08,1);pon1(g,b,NEG,0,0,-.08);
    for(const s of[-1,1]){const o=new THREE.Shape(redondo(.74,.42,.16).getPoints(3));pon1(g,new THREE.ShapeGeometry(o),NEG,s*.98,.78,-.16);}
    pon1(g,saca(suave(cont,56,true),.12,.17,.2,3),mt(C),0,0,-.12);
    /* zona oscura del centro y puntas de goma */
    pon1(g,saca(suave([[0,.02],[.4,.04],[.74,-.04],[.8,-.22],[.62,-.36],[.3,-.3],[0,-.29]],36,true),.06,.04),mt(N),0,-.02,.16);
    for(const s of[-1,1]){const p=[[1.18,-.52],[1.42,-.5],[1.5,-.75],[1.42,-.94],[1.24,-.97],[1.1,-.8]].map(([x,y])=>[x*s,y]);if(s<0)p.reverse();pon1(g,saca(suave(p,18),.05,.05),mt(N),0,0,.15);}
    pon1(g,saca(redondo(.62,.3,.07),.05,.03),mt('#8c8177'),0,.33,.2);pon1(g,disco(.06,.08,8),mt(R),0,-.13,.3);
    for(const s of[-1,1])pon1(g,saca(redondo(.07,.16,.03),.05,.015),mt(N),s*.45,.4,.2);
    /* palancas */
    for(const s of[-1,1]){pon1(g,disco(.27,.06),NEG,s*.5,-.16,.28);const p=new THREE.Group();p.position.set(s*.5,-.16,.3);pon1(p,disco(.12,.2,10),mt(N),0,0,.1);pon1(p,disco(.23,.1,14,.2),mt('#5d5364'),0,0,.24);pon1(p,disco(.14,.03,12),mt('#3a3240'),0,0,.3);g.add(p);p.name=s<0?'pl':'pr';}
    /* cruceta */
    const cr=new THREE.Group();cr.position.set(-.98,.22,.24);pon1(cr,disco(.33,.05,16),mt('#d8c8a6'),0,0,-.02);pon1(cr,saca(redondo(.17,.5,.04),.08,.025),mt(N));pon1(cr,saca(redondo(.5,.17,.04),.08,.025),mt(N));g.add(cr);
    /* cuatro botones con su símbolo */
    const bo=new THREE.Group();bo.position.set(.98,.22,.24);pon1(bo,disco(.36,.05,16),mt('#d8c8a6'),0,0,-.02);
    const barra=(x,c,a)=>{const m=pon1(x,new THREE.PlaneGeometry(.17,.045),new THREE.MeshBasicMaterial({color:c}),0,0,.1);m.rotation.z=a;};
    [[0,.2,'#35d07a'],[.2,0,'#ff4a4a'],[0,-.2,'#4a9bff'],[-.2,0,'#ff77c8']].forEach(([x,y,c],i)=>{const q=new THREE.Group();q.position.set(x,y,.03);bo.add(q);pon1(q,disco(.115,.12,12,.1),mt(N));const lu=new THREE.MeshBasicMaterial({color:c});
      if(i===0)pon1(q,new THREE.CircleGeometry(.075,3,Math.PI/2),lu,0,-.01,.1);else if(i===1)pon1(q,new THREE.RingGeometry(.038,.075,12),lu,0,0,.1);else if(i===2){barra(q,c,.785);barra(q,c,-.785);}else pon1(q,new THREE.PlaneGeometry(.12,.12),lu,0,0,.1);});g.add(bo);
    g.rotation.x=-.12;const f=new THREE.Group();f.add(g);return f;});
  /* mouse: un lomo continuo cortado en palma y dos botones */
  const lomo=(a0,a1,b0,b1,k=1,na=8,nb=8)=>{const p=[],q=[];for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){const a=a0+(a1-a0)*i/na,b=b0+(b1-b0)*j/nb,h=.5*Math.pow(Math.max(0,1-Math.abs(b)**2.7),1/2.7)*(1-.08*b);p.push(a*h*k,.75*b*k,.36*Math.sqrt(Math.max(0,1-Math.abs(a)**2.6))*Math.sqrt(Math.max(0,1-Math.abs(b)**3))*(1-.22*b)*k);}
    for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const v=j*(na+1)+i;q.push(v,v+1,v+na+2,v,v+na+2,v+na+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(q);g.computeVertexNormals();return g;};
  const mouse=(marca='')=>{const f=(guarda['m'+marca]||(guarda['m'+marca]=(()=>{const f=new THREE.Group(),g=new THREE.Group();f.add(g);const C=mt('#f2e6cc'),R=mt('#d5231c');
    const s=new THREE.Shape();for(let i=0;i<28;i++){const t=i/28*Math.PI*2,b=Math.sin(t),h=Math.pow(Math.max(0,1-Math.abs(b)**2.7),1/2.7);const x=Math.sign(Math.cos(t))*.5*h*(1-.08*b),y=.75*b;s[i?'lineTo':'moveTo'](x*1.13,y*1.09);}pon1(g,new THREE.ShapeGeometry(s),NEG,0,0,-.05);
    const cu=new THREE.CatmullRomCurve3([[0,.7,0],[.02,.95,0],[.2,1.08,0],[.34,1.24,0]].map(p=>new THREE.Vector3(...p)));pon1(g,new THREE.TubeGeometry(cu,8,.055,5),NEG);
    pon1(g,lomo(-1,1,-1,1,.97,10,10),mt('#2b2430'));pon1(g,lomo(-1,1,-.985,.06,1.02,10,8),C).name='Cuerpo';
    const iz=new THREE.Group(),de=new THREE.Group();iz.name='Izq';de.name='Der';for(const[o,a,b,n]of[[iz,-1,-.09,'Izq'],[de,.09,1,'Der']]){pon1(o,lomo(a,b,.14,.97,1.03,6,6),n===marca?R:C);g.add(o);}
    const ru=disco(.09,.15,10);ru.rotateY(Math.PI/2);const w=pon1(g,ru,mt('#8c8177'),0,.4,.33);w.name='Rueda';g.rotation.x=-.16;return f;})())).clone();return f;};
  /* teclado chico: pocas teclas, grandes; WASD en rojo */
  const tapa=(w,h)=>{const k='t'+w+'|'+h;if(guarda[k])return guarda[k];const g=saca(redondo(w,h,.07),.05,.045,.12,1);return guarda[k]=g;};
  const FILAS=[[['Esc',.5],['',.5],['W',.5,1],['',.5],['',.5],['',.5],['',.78]],[['',.62],['A',.5,1],['S',.5,1],['D',.5,1],['',.5],['',.5],['',.66]],[['',.78],['',.5],['',2],['',.5],['',.0]]];
  const teclado=letra=>{const f=new THREE.Group(),g=new THREE.Group();f.add(g);const W=4.12,H=1.9;
    pon1(g,new THREE.ShapeGeometry(redondo(W+.14,H+.14,.24)),NEG,0,0,-.12);pon1(g,saca(redondo(W,H,.2),.1,.08),mt('#3a3240'),0,0,-.18);
    FILAS.forEach((F,j)=>{const L=F.filter(t=>t[1]),an=L.reduce((s,t)=>s+t[1],0)+(L.length-1)*.055,esc=(W-.3)/an;let x=-(W-.3)/2;for(const[t,w0,r]of L){const w=(w0+.055)*esc-.055,y=.57-j*.57;const k=new THREE.Group();k.position.set(x+w/2,y,0);g.add(k);pon1(k,tapa(+w.toFixed(2),.5),mt(r?'#d5231c':'#f2e6cc'));if(r&&letra)letra(k,t);x+=w+.055;}});
    g.rotation.x=-.2;return f;};
  return{mando,mouse,teclado};
})();
