/* COPA VECTOR. El anfitrión lleva el guion y manda cada etapa; todos la representan con el mismo dato. */
const COPA=(()=>{
  const root=new THREE.Group();root.visible=false;scene.add(root);const PTS=[5,3,2,1,0],N=5,X=i=>(i-2)*1.45,nom=i=>CAST[i][0];
  let listo=null,vec,P=[],R={},e=null,t=0,li=0,lt=0,n=0,bip=0,votado=true,fin=null,run=0,res=null,camP=v3(0,2.2,9),camT=v3(0,1.6,0),mus='dice',K={},gir=0,tic=0,dado=false,tut=null,mudo=false;
  const C={on:false};
  /* ---- lo que dice Vector ---- */
  const al=(L,r)=>L[r()*L.length|0];
  const INTRO=[['¡Buenas noches, Perú! ¿Me escuchan al fondo?','ok'],['Soy Vector: guapo, humilde y dueño del reglamento.','pre'],['Cinco juegos, un campeón y cuatro que van a decir que fue el lag.','ja']];
  const INTRO2=['El que gana se lleva la copa. El que pierde se lleva el gorrito.','Acá no se hace trampa. Bueno, ustedes no.','Si algo sale mal, fue culpa de ustedes. Si sale bien, fue idea mía.','Jueguen limpio, que para jugar sucio estoy yo.'];
  const ANUNCIO=['¿Qué nos toca, ruletita?','Gira, gira, que yo ya sé dónde cae.','La ruleta es cien por ciento legal. Casi.','A ver qué sale… y si no me gusta, giro otra vez.'];
  const NOMBRE={combi:'¡Barandal de la combi! Agárrense, que este chofer aprendió ayer.',puerta:'¡Puerta de la combi! Al fondo hay sitio… mentira, no hay.',rappi:'¡Carrera de rappis! El pedido es para mí y lo quiero calientito.',ceviche:'¡Ceviche! Vamos a ver quién llora primero.',malecon:'¡Malecón! Bonita vista. Lástima que se van a caer.',selfie:'¡Selfie conmigo! Ya sé, no todos merecen tanto.',dice:'¡Vector dice! Mi juego favorito, por razones obvias.',formas:'¡Formas! Memoria, caramelos y cero misericordia.',pajaros:'¡Pajaritos! Son guapísimos. Me da pena que les disparen.',cohete:'¡Cohete caliente! Pásenlo rápido, que yo no pago hospital.'};
  const TRAS=['{g} ganó. Yo ayudé, pero no quiere que cuente.','Qué bien, {g}. Dicen que el que gana hoy invita la gaseosa.','{p}, tranquilo: alguien tenía que calentar la banca.','{p} jugó tan bien que ni se notó que estaba jugando.','{g}, mucho talento. ¿Y para las tareas de la casa, cuándo?','Un aplauso para {p}, que vino a hacer bulto y cumplió.','{g} celebra como si fuera la final. Todavía falta, calmado.','{p}, te vi. Todos te vimos. Ya fue.','{g} viene fuerte. {p} viene.','Entre {g} y {p} hay talento. Casi todo lo tiene {g}.','{p}, ¿jugaste con los pies? Con respeto, pero ¿sí?','{g}, no te agrandes, que te cambio el reglamento.','Me contaron que {p} practicó toda la semana. Imagínense si no.','{p} dice que fue el control. El control dice que fue {p}.'];
  const ROBO=['Momentito. {g} no pagó su impuesto de ganador.','Encontré estas moneditas tiradas en el bolsillo de {g}.','Reviso las cuentas y {g} tiene de más. Lo arreglo.'];
  const REGALO=['Se las paso a {p}, que me cae bien y me da penita.','Esto va para {p}. Soy un santo.'];
  const MULTA=['Multa para {g} por celebrar sin permiso.','Multa para {g} por mirarme feo. Yo vi.'];
  const PROPINA=['{p} me hizo un favor. No pregunten cuál.','Bono para {p} por participar. Los demás, calladitos.'];
  const DOBLE=[['Último juego. Y como la tabla me aburre…','pre'],['¡Vale el doble! Lo acabo de inventar. Está en el reglamento, página que me dé la gana.','ja']];
  const FINAL=['¡Tenemos campeón! {g}, la copa es tuya. La factura también.','{p}, ven por tu gorrito. Te lo ganaste con esfuerzo.','Eso es todo. ¡Paguen la luz antes de irse!'];
  /* cómo se juega: frase, botón que se ve hundirse */
  const TUT={
    combi:[['La combi va volando. Cuando venga la señal, agárrate fuerte.','a'],['Inclínate hacia donde dobla y aguantas el doble.','x'],['Agarrado te cansas. En la recta, suéltate y respira.','']],
    puerta:[['Se abre la puerta y corres. Siempre falta un asiento.','move'],['Puerta baja: agáchate y entra.','b'],['Puerta alta: ¡salta! Y ojo, que a veces la cambio.','a']],
    rappi:[['Llega primero con el pedido entero. Esquiva todo.','x'],['Mantén el turbo para ganar, pero la mochila baila.','a'],['Si se cae el pedido, pierdes tiempo. Y mi respeto.','']],
    ceviche:[['Pica la cebolla lo más rápido que puedas.','a'],['Yo cambio el botón cuando quiero. Mira cuál te muestro.','b'],['Si picas sin parar, lloras. Descansa un segundito.','']],
    malecon:[['Corre y no te caigas. El borde se va rompiendo.','move'],['Con esto empujas. Úsalo sin cariño.','a'],['Con esto te plantas, y el que te choque rebota.','b']],
    selfie:[['Métete al cuadro que marco en el piso.','move'],['Cuando suene el flash, ¡quieto! Si te mueves, sales borroso.',''],['Un codazo a tiempo le arruina la foto a otro.','a']],
    dice:[['Haz la pose solo si digo “Vector dice”.','pose'],['Si no lo digo y te mueves, te vas por el hueco. Fácil.','']],
    formas:[['Muestro unos caramelos. Memorízalos.',''],['Repítelos en orden con estos botones.','pose'],['Si digo “¡al revés!”, es al revés. No es tan difícil.','']],
    pajaros:[['Apunta a mis pajaritos.','aim'],['Dispara. El rojo vale más y la paloma te quita.','a'],['Tres tiros y recargas.','b']],
    cohete:[['Corre, que alguien tiene el cohete.','move'],['Si lo tienes tú, lánzalo antes de que explote.','a'],['Si no lo tienes, el mismo botón te hace esquivar.','a']]};
  C.TUT=TUT;
  /* ---- escenario ---- */
  C.carga=()=>listo||(listo=(async()=>{
    const [te,tc,fi,fc]=await Promise.all([kit('teatro'),kit('teatro_cosas'),kit('fiesta'),kit('fichas'),PT.carga()]);
    for(const k of['Escenario','Telon','Podio','Letrero_Show','Focos_Piso']){const g=pon(root,te[k]);if(k==='Letrero_Show'){g.traverse(m=>{if(m.isMesh)m.visible=false;});}}for(const x of[-3.5,-1.75,0,1.75,3.5]){pon(root,te.Trampa_Izq,x-.65,0,1.6);pon(root,te.Trampa_Der,x+.65,0,1.6);}
    R.copa=letrero('COPA VECTOR',1.05,'#ff3b30',8);R.copa.position.set(0,4.35,-3.3);R.copa.s0=R.copa.scale.x;root.add(R.copa);
    for(const s of[-1,1]){pon(root,tc.Parlante,s*5.4,0,-2.9,-s*.25,1.4);pon(root,tc.Parlante,s*7.2,0,-2.6,-s*.35,1.4);}R.luz=[-3.6,3.6].map(x=>pon(root,tc.Reflector,x,6.6,-1.6,0,1.2));
    R.haz=[-1,1].map(s=>{const m=mesh(root,new THREE.ConeGeometry(1.7,9,20,1,true),new THREE.MeshBasicMaterial({color:'#fff2c4',transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}),s*2.2,4.4,-2);return m;});
    vec=person('#f1d579',{vector:true});root.add(vec.g);R.mic=pon(vec.body,fi.Microfono_Mano);R.mic.scale.setScalar(1.25);R.mic.matrixAutoUpdate=false;vec.enMano=['RightHand',R.mic,new THREE.Matrix4().makeTranslation(-.8,.97,.1)];
    P=CAST.map(([,c],i)=>{const p=person(c,{who:RIG.names[i]});root.add(p.g);p.so=mesh(root,new THREE.PlaneGeometry(1.4,1),sombraMat());p.so.rotation.x=-Math.PI/2;
      const q=p.col=new THREE.Group();root.add(q);const b=mesh(q,new THREE.BoxGeometry(1.15,1,1.05),c,0,-.5,0),t=mesh(q,new THREE.BoxGeometry(1.25,.1,1.15),'#f6e7c1',0,-.05,0);b.fijo=t.fijo=true;q.cu=b;q.h=0;return p;});
    R.rul=new THREE.Group();root.add(R.rul);pon(R.rul,fi.Ruleta_Soporte);R.disco=new THREE.Group();R.rul.add(R.disco);R.disco.position.z=.1;pon(R.disco,fi.Ruleta);R.fi=VM.order.map((k,i)=>{const f=pon(R.disco,fc['Ficha_'+{combi:'Combi',puerta:'Puerta',ceviche:'Ceviche',malecon:'Malecon',dice:'Dice',pajaros:'Pajaros',rappi:'Rappi',selfie:'Selfie',formas:'Formas',cohete:'Cohete'}[k]]),a=Math.PI/2-(i+.5)*Math.PI/5;f.position.set(Math.cos(a)*1.02,Math.sin(a)*1.02,.16);f.rotation.z=a-Math.PI/2;f.scale.setScalar(.6);f.a=a;return f;});R.ag=pon(R.rul,fi.Ruleta_Aguja,0,1.62,.3);
    R.pod=[1,2,3].map(i=>pon(root,fi['Podio_'+i]));R.pod[0].position.set(0,0,-.2);R.pod[1].position.set(-1.6,0,0);R.pod[2].position.set(1.6,0,0);R.caja=pon(root,fi.Podio_Ultimo,4.1,0,.8,-.3);
    R.corona=pon(root,fi.Corona);R.gorro=pon(root,fi.Gorro_Burro);R.saco=pon(root,fi.Saco_Monedas);R.mon=Array.from({length:6},()=>pon(root,fi.Moneda));C.listo=true;
  })().catch(x=>{listo=null;console.warn('Copa:',x.message);}));
  C.pone=on=>{if(root.visible===on)return;root.visible=on;rootDe(cur).visible=!on;if(on){scene.background.set('#2a090c');scene.fog.color.set('#2a090c');hemi.intensity=2.3;gl.style.filter='';}else ambiente();};
  /* ---- hablar: letra por letra con pitidos ---- */
  const dial=$('dial'),dt0=$('dialT');
  /* los diálogos los pasa el anfitrión: manda por dónde va y los invitados lo siguen */
  let pz=null,fase=0;const manda=()=>NET.role!=='guest';
  C.pasa=d=>{pz=d;};
  function sigue(){if(manda()||!pz||!e||pz.id!==e.id)return;const m=pz.f>fase?e.L.length:pz.f===fase?pz.li:0;if(m>li){li=m;n=0;lt=0;pinta();}}
  const linea=()=>{const L=e&&e.L||[];return L[li];};
  function pinta(){const l=linea();dial.hidden=!l;if(!l)return;if(tut)DEMO.paso(li);dt0.t=l[0];dt0.n=n|0;dial.dataset.fin=manda()&&e.tipo!=='carga'&&n>=l[0].length?1:0;const k=l[2]||'';const q=$('tutK');q.hidden=!k;if(q.dataset.k!==k)q.dataset.k=k;}
  function habla(dt){const l=linea();if(!l)return true;lt+=dt;if(n<l[0].length){const a=n|0;n=Math.min(l[0].length,n+dt*36);if((n|0)!==a&&/[a-záéíóúñ0-9]/i.test(l[0][n|0]||'')&&(bip^=1)){const f=175+((l[0].charCodeAt(n|0)*37)%11)*16;tone(f*1.25,f,.045,.075,'square');}if(n>=l[0].length){lt=0;if(l[1]==='ja')SFX.play('risa',.7,1.15);}}
    pinta();return li>=e.L.length;}
  /* tocar: completa la frase, pasa a la siguiente o vota por seguir */
  C.toca=()=>{const l=linea();if(!e||e.tipo==='carga')return;if(l){if(n<l[0].length)n=l[0].length;else if(manda()){li++;n=0;lt=0;NET.pasa({id:e.id,f:fase,li});}else return;SFX.play('clic',.4);pinta();}};
  const cara=()=>{const l=linea();if(!l)return e&&e.cara||'ok';const ha=n<l[0].length&&!calm;return ha&&Math.sin(VM.T*22)>0&&l[1]!=='eno'?(l[1]==='ok'?'ja':'ok'):l[1]||'ok';};
  /* ---- etapas ---- */
  C.etapa=d=>{e={...d,L:d.L||[]};t=0;li=0;n=0;lt=0;fase=0;votado=false;gir=0;tic=0;dado=false;const entra=()=>{state='copa';$('fell').hidden=true;gl.style.filter='';danger(0);warn('');$('say').hidden=true;scr('sCopa');pinta();};
    if(d.tipo==='intro'){P.forEach(p=>{p.col.h=0;});}if(state==='copa')entra();else cortina(entra);mus=d.tipo==='final'?'campeon':'dice';};
  C.voto=()=>{votado=true;NET.voto(e&&e.id);};
  /* anfitrión: manda la etapa y espera a que todos terminen de leer */
  const E=async d=>{const yo=run;d.id=++C.id;NET.copa(d);C.etapa(d);await NET.espera(d.id);if(yo!==run)throw 'fin';};
  C.id=0;C.termina=l=>{if(fin){const f=fin;fin=null;f(l);}};
  C.para=()=>{DEMO.cierra();run++;pz=null;C.on=false;e=null;fin=null;tut=null;if(H3.vec)H3.vec.g.visible=false;};
  C.empieza=()=>{C.on=true;};
  C.anfitrion=async()=>{
    C.para();C.on=true;const yo=run,r=Math.random,pts=[0,0,0,0,0];let juegos=[...VM.order].sort(()=>r()-.5).slice(0,N);const usados=[],fr=[...TRAS].sort(()=>r()-.5);
    const nm=(s,g,p)=>s.replaceAll('{g}',nom(g)).replaceAll('{p}',nom(p));let tr=[1,2,3].sort(()=>r()-.5).slice(0,2);await C.carga();
    try{
      await E({tipo:'intro',min:4,L:[...INTRO,[al(INTRO2,r),'pre']]});
      for(let i=0;i<N;i++){const g=juegos[i],ult=i===N-1;
        if(ult)await E({tipo:'aviso',L:DOBLE});
        await E({tipo:'ruleta',g,usados:[...usados],min:4.6,i,L:[[al(ANUNCIO,r),'pre']],L2:[[NOMBRE[g],'ja']]});usados.push(g);
        const l=await new Promise(f=>{fin=f;NET.jugar(g);});if(yo!==run)return;
        const antes=[...pts],suma=[0,0,0,0,0];l.forEach((q,k)=>{suma[q.i]=PTS[k]*(ult?2:1);pts[q.i]+=suma[q.i];});const a=l[0].i,z=l[4].i;
        await E({tipo:'tabla',antes,pts:[...pts],suma,min:4.2,gana:a,pierde:z,ult,L:[[nm(fr[i],a,z),al(['ja','pre','ok'],r)]]});
        if(tr.includes(i+1)&&!ult){const o=pts.map((v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]),g1=o[0][1],p1=o[4][1],an=[...pts],q=r();
          if(q<.5){const c=Math.min(2,pts[g1]);pts[g1]-=c;pts[p1]+=c;await E({tipo:'trampa',de:g1,a:p1,c,antes:an,pts:[...pts],min:4,L:[[nm(al(ROBO,r),g1,p1),'pre'],[nm(al(REGALO,r),g1,p1),'ja']]});}
          else if(q<.75){const c=Math.min(1,pts[g1]);pts[g1]-=c;await E({tipo:'trampa',de:g1,a:-1,c,antes:an,pts:[...pts],min:4,L:[[nm(al(MULTA,r),g1,p1),'eno'],['La plata queda en buenas manos. Las mías.','ja']]});}
          else{pts[p1]+=2;await E({tipo:'trampa',de:-1,a:p1,c:2,antes:an,pts:[...pts],min:4,L:[[nm(al(PROPINA,r),g1,p1),'pre']]});}}
      }
      const o=pts.map((v,k)=>[v,k,r()]).sort((a,b)=>b[0]-a[0]||a[2]-b[2]).map(x=>x[1]);
      await E({tipo:'final',orden:o,pts:[...pts],min:9,L:FINAL.map((s,i)=>[nm(s,o[0],o[4]),['ja','pre','ja'][i]])});
      if(yo===run){C.para();cortina(()=>{NET.sala();hub();});}
    }catch(x){if(x!=='fin')console.warn('Copa:',x);}
  };
  /* ---- tutorial: Vector explica mientras los bots juegan detrás ---- */
  C.tutorial=(g,f,id)=>{tut=f;fase=0;e={tipo:'tut',id,L:TUT[g].map(([s,k])=>[s,'ok',k])};li=n=lt=t=0;votado=false;scr('sCopa');const v=H3.vector();v.g.visible=true;DEMO.empieza(g);$('hud').hidden=false;pinta();SFX.play('entra',.6);};
  C.cargando=s=>{e={tipo:'carga',L:[[s,'ok','']]};li=n=lt=t=0;scr('sCopa');pinta();};
  C.cierra=()=>{DEMO.cierra();tut=null;e=null;dial.hidden=true;$('tutK').hidden=true;if(H3.vec)H3.vec.g.visible=false;};
  C.paso=dt=>{/* corre en cada cuadro, haya o no escenario */
    if(!e||state!=='copa'&&state!=='pre')return;t+=dt;$('sVota').setAttribute('aria-label',votado?'Esperando a los demás':'Seguir');sigue();
    if(e.tipo==='ruleta'&&li>=e.L.length&&e.L2&&t>4.1){e.L=e.L2;e.L2=null;li=n=lt=0;fase=1;SFX.play('aplauso',.5);}
    const ya=habla(dt)&&t>(e.min||0)&&!e.L2;$('copaE').textContent=votado&&NET.varios?'Esperando a los demás…':!manda()&&e.tipo!=='carga'&&linea()&&n>=linea()[0].length&&lt>1?'El anfitrión pasa el diálogo':'';if(ya&&!votado){votado=true;if(e.tipo==='tut'){const f=tut;tut=null;e={tipo:'carga',L:[]};dial.hidden=true;$('tutK').hidden=true;f&&f();}else if(e.id)NET.voto(e.id);}
    if(H3.vec&&H3.vec.g.visible){const v=H3.vec,k=Math.min(1,t*3),W=innerWidth,H=innerHeight,tall=H>W,h=Math.min(H*(tall?.2:.36),W*.42),b=dial.getBoundingClientRect();v.g.scale.setScalar(h/1.9);const by=dial.hidden?H*.7:b.top;v.g.position.set(lerp(-h,tall?W*.2:Math.max(h*.42,b.left-h*.28),k===1?1:1+Math.sin(k*3)*.0+k-1),-(tall?by+4*U:H-8*U)+Math.abs(Math.sin(VM.T*5))*3*U,-150);v.g.rotation.y=.35;gestos(v,VM.T,true);}
  };
  function gestos(v,T,ov){const l=linea(),ha=l&&n<l[0].length;v.gesto=cara();v.body.rotation.z=calm?0:Math.sin(T*3.1)*.03;v.head.rotation.set(ha?Math.sin(T*9)*.05:0,Math.sin(T*1.3)*.15,Math.sin(T*2.2)*.06);if(!ov){v.arm(0,-.2,1.12,.42);v.fist=true;}else v.arm(0,-.5,.75,.2);const m=ha?Math.sin(T*5.2):0;v.arm(1,.5+.12*m,ha?1.25+.25*m:.6,.35);}
  /* ---- dibujo ---- */
  C.draw=(dt,T)=>{
    if(!e||!C.listo)return;const W=innerWidth,H=innerHeight,tall=H>W,a=W/H,k=e.tipo;let cp,ct;cam.clearViewOffset();cam.aspect=a;cam.fov=tall?56:36;cam.updateProjectionMatrix();const F=tall?1.18:1;
    olas(R.copa,T);R.copa.scale.setScalar(R.copa.s0*(tall?.6:1));R.luz.forEach((r,i)=>r.rotation.set(.7,(i?-.6:.6)+Math.sin(T*1.6+i*2)*.25,0,'YXZ'));R.haz.forEach((m,i)=>m.rotation.z=(i?-.35:.35)+Math.sin(T*1.6+i*2)*.12);
    const fi=k==='final',ta=k==='tabla'||k==='trampa',ru=k==='ruleta';R.rul.visible=ru;for(const p of R.pod)p.visible=fi;R.caja.visible=fi;R.corona.visible=R.gorro.visible=false;R.saco.visible=false;for(const m of R.mon)m.visible=false;
    const lado=ta&&!tall;vec.g.position.set(ru?(tall?-1.5:-3.1):fi?(tall?-3:-4.1):lado?-5.1:0,ru||fi||lado?0:ta?1.3:.65,ru?.4:fi?.5:lado?.3:-2);vec.g.rotation.y=ru?.35:fi?.5:lado?.45:0;vec.g.scale.setScalar(ru||fi?1.25:1.35);gestos(vec,T,false);
    P.forEach((p,i)=>{p.g.visible=p.so.visible=!ru;p.col.visible=ta;p.anim=null;p.gorro=null;p.una=0;p.g.scale.setScalar(1);p.g.rotation.set(0,0,0);p.body.rotation.set(0,0,0);p.body.position.y=0;p.head.rotation.set(0,Math.sin(T*.9+i*2)*.2,0);p.arm(0,-.52,.55,.08);p.arm(1,.52,.55,.08);p.pan=0;let y=0,x=X(i)*(tall?.8:1),z=1.5;
      if(k==='intro'){const s=clamp((t-.5-i*.22)*2.4,0,1);x=lerp(i<2.5?-9:9,x,1-(1-s)**2);if(s<1)p.walk(1,T,i);else{p.anim=t<9?['baile','swing','break','samba','hiphop'][i]:null;}if(s>=1&&!p.pu){p.pu=1;SFX.play('salto',.3,1+i*.1);}if(s<1)p.pu=0;}
      if(ta){const an=e.antes[i],fn=e.pts[i],q=k==='tabla'?clamp((t-1)/1.3,0,1):clamp((t-(e.L[0][0].length/36+1.2))/1,0,1),v=lerp(an,fn,q);p.col.h+=(v*(tall?.075:.09)+.12-p.col.h)*Math.min(1,dt*12);y=p.col.h;z=.3;p.col.position.set(x,y,z);p.col.scale.x=p.col.scale.z=tall?.85:1;p.col.cu.scale.y=Math.max(.01,y);p.col.cu.position.y=-y/2-.02;
        const s=e.suma?e.suma[i]:0;marca(i,x,y+2.15,z,Math.round(v),k==='tabla'&&t<3.4&&t>.3&&s?'+'+s:k==='trampa'&&t<9&&fn!==an&&q>0?(fn>an?'+':'')+(fn-an):'');
        if(k==='tabla'){if(i===e.gana&&t>2)p.anim='baile';if(i===e.pierde&&t>2)p.pan=.9,p.head.rotation.x=.35;}else{if(i===e.de){p.pan=1;p.arm(0,-.45,1.7,.1);p.arm(1,.45,1.7,.1);}if(i===e.a&&q>=1)p.anim='swing';}}
      if(fi){const o=e.orden.indexOf(i),pos=[[0,1.2,-.2],[-1.6,.8,0],[1.6,.5,0],[2.95,0,1],[4.1,.2,.8]][o],s=clamp((t-.4-(4-o)*.55)*2.6,0,1);x=pos[0];z=pos[2];y=pos[1]+(1-s)*(1-s)*7;p.g.visible=p.so.visible=s>0;if(s>=1&&!p.pu){p.pu=1;SFX.play(o===4?'bonk':'golpe',.6);VM.jolt=.5;}if(s<1)p.pu=0;p.anim=s<1?null:o===0?'baile':o===4?'triste':o===3?null:o===1?'samba':'swing';if(s<1){p.arm(0,-.5,1.7,0);p.arm(1,.5,1.7,0);p.pan=1;}
        if(o===0&&s>=1){R.corona.visible=true;p.gorro=[R.corona,1.79,1.12];}if(o===4&&s>=1){R.gorro.visible=true;p.gorro=[R.gorro,1.93,1.05];}marca(i,x,y+(o===0?2.6:o===4?2.9:2.15),z,e.pts[i],'');if(o===0&&s>=1&&Math.random()<.5&&!self.noDraw)burst((Math.random()-.5)*7,6,Math.random()*2-1,['#ff5a4d','#f7dc85','#6fe08a','#7fb7ff','#e58aff'][Math.random()*5|0],1,.8,.13,3);}
      p.g.position.set(x,y,z);p.so.position.set(x,y+.012,z);p.edge&&p.edge.material.color.set(p.color);});
    if(!ta&&!fi)for(let i=0;i<5;i++)$('mk'+i).hidden=true;
    if(ru){R.rul.position.set(tall?.55:1.15,2.3,-.6);R.rul.scale.setScalar(tall?.92:1.05);const j=VM.order.indexOf(e.g),meta=-( -(j+.5)*Math.PI/5 )+Math.PI*2*5,q=clamp((t-.7)/3.2,0,1),s=1-(1-q)**3;R.disco.rotation.z=meta*s;const pa=Math.floor(R.disco.rotation.z/(Math.PI/5));if(pa!==tic&&q<1){tic=pa;SFX.play('tic',.9);R.gA=.5;}R.gA=(R.gA||0)*Math.exp(-dt*16);R.ag.rotation.z=R.gA;R.fi.forEach((f,i)=>{f.visible=!e.usados.includes(VM.order[i]);f.scale.setScalar(.6*(i===j&&q>=1?1.25+Math.sin(T*9)*.12:1));});if(q>=1&&!dado){dado=true;SFX.play('ok',1);SFX.play('explota',.3,1.4);burst(R.rul.position.x,3.8,.3,'#f7dc85',16,5,.16);}}
    if(k==='trampa'){const t0=e.L[0][0].length/36+.9,q=clamp((t-t0)/1.3,0,1),A=e.de>=0?[X(e.de)*(tall?.8:1),1.6]:[tall?0:-5,1.9],B=e.a>=0?[X(e.a)*(tall?.8:1),1.6]:[tall?0:-5,1.9];if(q>0&&q<1){const c=Math.min(6,e.c*3);for(let i=0;i<c;i++){const m=R.mon[i],s=clamp(q*1.5-i*.09,0,1);m.visible=s>0&&s<1;m.position.set(lerp(A[0],B[0],s),lerp(A[1],B[1],s)+Math.sin(s*3.14)*1.8,.9);m.rotation.y=T*9+i;}if(!dado){dado=true;SFX.play('risa',1);SFX.play('cambia',.8);}}R.saco.visible=e.a<0;R.saco.position.set(tall?1.2:-4.1,tall?.65:0,tall?-1.5:1.1);}
    /* cámara: se acerca a quien toca */
    const L=linea();if(k==='intro'){const cer=t<1.9||li>=1&&li<=1;cp=cer?[0,2.5,3.6*F]:[0,2.4,11.6*F];ct=cer?[0,1.95,-2]:[0,1.15,0];}else if(k==='aviso'){cp=[.4,2.5,3.4*F];ct=[0,2.1,-2];}else if(ru){cp=[0,2.2,(tall?11.5:9.6)];ct=[0,tall?1.5:1.9,0];}else if(k==='trampa'&&li===0&&t<e.L[0][0].length/36+.7){cp=tall?[.5,3,3.4*F]:[-3.7,2.3,4.4];ct=tall?[0,2.7,-2]:[-4.9,1.55,.3];}else if(ta){cp=[0,2.9,12.4*F];ct=[0,1.35,0];}else{cp=[.4,2.5,12.6*F];ct=[.1,1.3,0];if(t>4.6&&t<7.2){const o=e.orden[0];cp=[0,2.7,5.2*F];ct=[0,2.1,0];}}
    if(tall){ct[1]-=.5;}const v=t<.05&&dado===false&&k!=='trampa'?1:Math.min(1,dt*5);camP.lerp(T1.set(...cp),v);camT.lerp(T1.set(...ct),v);cam.position.copy(camP);cam.position.y+=Math.sin(T*50)*VM.jolt*.12;cam.lookAt(camT);cam.updateMatrixWorld();
  };
  const olas=(g,T)=>g.ls.forEach((q,i)=>{q.position.y=calm?0:Math.max(0,Math.sin(T*3-i*.5))*.12;});
  function marca(i,x,y,z,v,m){const d=$('mk'+i);d.hidden=false;const s=m||String(v);if(d._t!==s){d._t=s;d.textContent=s;d.style.color=m?(m[0]==='-'?'#ff6a5a':'#7dff8a'):'#fff6e0';}T1.set(x,y,z).project(cam);d.style.transform=`translate(-50%,-50%) translate(${Math.round((T1.x*.5+.5)*innerWidth)}px,${Math.round((-T1.y*.5+.5)*innerHeight)}px)`;}
  C.musica=()=>[mus,e&&e.tipo==='ruleta'?1.04+.16*clamp(t/4,0,1):e&&e.tipo==='trampa'?.92:1];C.tono=()=>e;
  return C;
})();
/* cortina: rombos gruesos que cierran, cambia la escena y vuelven a abrir */
const TELON={k:0,dir:0,fn:null,paso(dt){if(!this.dir)return;this.k=clamp(this.k+this.dir*dt/.26,0,1);if(this.dir>0&&this.k>=1){const f=this.fn;this.fn=null;this.dir=-1;f&&f();}else if(this.dir<0&&this.k<=0)this.dir=0;}};
function cortina(f){if(TELON.fn){const g=TELON.fn;TELON.fn=()=>{g();f();};return;}TELON.fn=f;TELON.dir=1;SFX.play('zas',.5,.8);}
