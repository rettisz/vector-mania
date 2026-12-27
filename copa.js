/* COPA VECTOR. El anfitrión lleva el guion y manda cada etapa; todos la representan con el mismo dato. */
const COPA=(()=>{
  const root=new THREE.Group();root.visible=false;scene.add(root);const PTS=[5,3,2,1,0],N=5,Q=()=>[0,1,2,3,4].filter(Sims.hay),X=i=>{const q=Q(),k=q.indexOf(i);return(k<0?i-2:k-(q.length-1)/2)*1.45;},sirve=k=>k!=='impostor'||Q().length>2,nom=i=>CAST[i][0];
  let listo=null,vec,P=[],R={},e=null,t=0,li=0,lt=0,n=0,bip=0,votado=true,fin=null,run=0,res=null,camP=v3(0,2.2,9),camT=v3(0,1.6,0),mus='dice',K={},gir=0,tic=0,dado=false,tut=null,mudo=false;
  const C={on:false};
  /* ---- lo que dice Vector ---- */
  const al=(L,r)=>L[r()*L.length|0],mezcla=L=>L.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
  const NOMBRE={combi:'¡Barandal de la combi! Agárrense, que este chofer aprendió ayer.',puerta:'¡Puerta de la combi! Al fondo hay sitio… mentira, no hay.',rappi:'¡Carrera de rappis! El pedido es para mí y lo quiero calientito.',ceviche:'¡Ceviche! Vamos a ver quién llora primero.',malecon:'¡Malecón! Bonita vista. Lástima que se van a caer.',selfie:'¡Selfie conmigo! Ya sé, no todos merecen tanto.',dice:'¡Vector dice! Mi juego favorito, por razones obvias.',formas:'¡Formas! Memoria, caramelos y cero misericordia.',pajaros:'¡Pajaritos! Son guapísimos. Me da pena que les disparen.',cohete:'¡Cohete caliente! Pásenlo rápido, que yo no pago hospital.'};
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
  Object.assign(TUT,X3.tut);Object.assign(NOMBRE,X3.nom);const NOM2={"combi": "¡Otra vez a la combi! El freno es opcional, el barandal también.", "puerta": "¡La puerta de la combi! Suban, suban, que atrás hay sitio… en la pista.", "rappi": "¡Rappis! Si mi comida llega fría, ustedes también se van a enfriar.", "ceviche": "¡Ceviche! Yo cocino. Es decir, miro.", "malecon": "¡Al malecón! El último que quede seco gana.", "selfie": "¡Foto conmigo! Hagan fila, no empujen. Mentira, empujen.", "dice": "¡Vector dice! Por fin un juego que respeta la jerarquía.", "formas": "¡Formas! Lo que un niño de tres años hace sin sudar.", "pajaros": "¡Pajaritos! Tienen mi cara, así que apunten con respeto.", "cohete": "¡Cohete caliente! Es como la papa, pero con seguro de vida.", "pista": "¡Crucen la pista! El semáforo está de vacaciones.", "parapente": "¡A volar! El seguro cubre todo menos caerse.", "pesca": "¡A pescar! Si sale una bota, es del pescador de ayer.", "ritmo": "¡A bailar! Intenten que parezca a propósito.", "pasaje": "¡Pasen el pasaje! Lo que se caiga es mío.", "lluvia": "¡Llueve! Y hoy llueve de mi clóset.", "pedidos": "¡Pedidos! Si se equivocan, se lo comen.", "preguntas": "¡Preguntas! La respuesta casi nunca es “Vector”. Una pena.", "penales": "¡Penales! Yo tapo. Traigan pañuelos.", "impostor": "¡Uno de ustedes soy yo! Felicidades al elegido.", "gigante": "¡Todos contra mí! Por fin un juego parejo.", "luz": "¡Un, dos, tres, Vector! El que respira fuerte, regresa.", "globo": "¡Inflen el globo! Con mi cara, así que con amor.", "carnaval": "¡Carnaval! El que se resfríe, que no me demande."};C.TUT=TUT;
  /* ---- escenario ---- */
  C.carga=()=>listo||(listo=(async()=>{
    const [te,tc,fi,fc]=await Promise.all([kit('teatro'),kit('teatro_cosas'),kit('fiesta'),kit('fichas'),PT.carga()]);
    for(const k of['Escenario','Telon','Podio','Letrero_Show','Focos_Piso']){const g=pon(root,te[k]);if(k==='Letrero_Show'){g.traverse(m=>{if(m.isMesh)m.visible=false;});}}for(const x of[-3.5,-1.75,0,1.75,3.5]){pon(root,te.Trampa_Izq,x-.65,0,1.6);pon(root,te.Trampa_Der,x+.65,0,1.6);}
    R.copa=letrero('COPA VECTOR',1.05,'#ff3b30',8);R.copa.position.set(0,4.35,-3.3);R.copa.s0=R.copa.scale.x;root.add(R.copa);R.tab=letrero('TABLERO VECTOR',1.05,'#ff3b30',8);R.tab.position.copy(R.copa.position);R.tab.s0=R.tab.scale.x*.86;root.add(R.tab);C.esCopa=true;
    for(const s of[-1,1]){pon(root,tc.Parlante,s*5.4,0,-2.9,-s*.25,1.4);pon(root,tc.Parlante,s*7.2,0,-2.6,-s*.35,1.4);}R.luz=[-3.6,3.6].map(x=>pon(root,tc.Reflector,x,6.6,-1.6,0,1.2));
    R.haz=[-1,1].map(s=>{const m=mesh(root,new THREE.ConeGeometry(1.7,9,20,1,true),new THREE.MeshBasicMaterial({color:'#fff2c4',transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}),s*2.2,4.4,-2);return m;});
    vec=person('#f1d579',{vector:true});root.add(vec.g);R.mic=pon(vec.body,fi.Microfono_Mano);R.mic.scale.setScalar(1.25);R.mic.matrixAutoUpdate=false;vec.enMano=['RightHand',R.mic,new THREE.Matrix4().makeTranslation(-.8,.97,.1)];
    P=CAST.map(([,c],i)=>{const p=person(c,{who:RIG.names[i]});root.add(p.g);p.so=mesh(root,new THREE.PlaneGeometry(1.4,1),sombraMat());p.so.rotation.x=-Math.PI/2;
      const q=p.col=new THREE.Group();root.add(q);const b=mesh(q,new THREE.BoxGeometry(1.15,1,1.05),c,0,-.5,0),t=mesh(q,new THREE.BoxGeometry(1.25,.1,1.15),'#f6e7c1',0,-.05,0);b.fijo=t.fijo=true;q.cu=b;q.h=0;return p;});
    R.rul=new THREE.Group();root.add(R.rul);pon(R.rul,fi.Ruleta_Soporte);R.disco=new THREE.Group();R.rul.add(R.disco);R.disco.position.z=.1;pon(R.disco,fi.Ruleta);R.fic={};R.pone=L=>{const s=L.join();if(R.lis===s)return;R.lis=s;for(const k in R.fic)R.fic[k].visible=false;R.fi=L.map((k,i)=>{let f=R.fic[k];if(!f){const n={combi:'Combi',puerta:'Puerta',ceviche:'Ceviche',malecon:'Malecon',dice:'Dice',pajaros:'Pajaros',rappi:'Rappi',selfie:'Selfie',formas:'Formas',cohete:'Cohete'}[k];if(n)f=pon(R.disco,fc['Ficha_'+n]);else{f=new THREE.Group();R.disco.add(f);miniFicha(f,k);}R.fic[k]=f;}const a=Math.PI/2-(i+.5)*Math.PI/5;f.position.set(Math.cos(a)*1.02,Math.sin(a)*1.02,.16);f.rotation.z=a-Math.PI/2;f.scale.setScalar(.6);f.a=a;return f;});};R.pone(VM.order.slice(0,10));R.ag=pon(R.rul,fi.Ruleta_Aguja,0,1.62,.3);
    R.pod=[1,2,3].map(i=>pon(root,fi['Podio_'+i]));R.pod[0].position.set(0,0,-.2);R.pod[1].position.set(-1.6,0,0);R.pod[2].position.set(1.6,0,0);R.caja=pon(root,fi.Podio_Ultimo,4.1,0,.8,-.3);
    R.corona=pon(root,fi.Corona);R.gorro=pon(root,fi.Gorro_Burro);R.saco=pon(root,fi.Saco_Monedas);R.mon=Array.from({length:6},()=>pon(root,fi.Moneda));C.listo=true;
  })().catch(x=>{listo=null;console.warn('Copa:',x.message);}));
  C.pone=on0=>{const on=on0&&!esT(),tb=on0&&esT();if(root.visible===on&&TAB.root.visible===tb)return;if(TAB.root.visible!==tb)TAB.pone(tb);root.visible=on;rootDe(cur).visible=!on0;if(tb)return;if(on){scene.background.set('#2a090c');scene.fog.color.set('#2a090c');hemi.intensity=2.3;gl.style.filter='';}else ambiente();};
  /* ---- hablar: letra por letra con pitidos ---- */
  const dial=$('dial'),dt0=$('dialT');
  /* los diálogos los pasa el anfitrión: manda por dónde va y los invitados lo siguen */
  let pz=null,fase=0;const manda=()=>NET.role!=='guest';
  C.pasa=d=>{pz=d;};
  function sigue(){if(manda()||!pz||!e||pz.id!==e.id)return;const m=pz.f>fase?e.L.length:pz.f===fase?pz.li:0;if(m>li){li=m;n=0;lt=0;pinta();}}
  const linea=()=>{const L=e&&e.L||[];return L[li];};
  function pinta(){const l=linea();dial.hidden=!l;document.body.toggleAttribute('data-hab',!!l&&!!l[0]);if(l&&!l[0])dial.hidden=true;if(!l)return;if(tut)DEMO.paso(li);dt0.t=l[0];dt0.n=n|0;dial.dataset.fin=manda()&&e.tipo!=='carga'&&n>=l[0].length?1:0;const k=l[2]||'';const q=$('tutK');q.hidden=!k;if(q.dataset.k!==k)q.dataset.k=k;}
  function habla(dt){const l=linea();if(!l)return true;lt+=dt;if(n<l[0].length){const a=n|0;n=Math.min(l[0].length,n+dt*36);if((n|0)!==a&&/[a-záéíóúñ0-9]/i.test(l[0][n|0]||'')&&(bip^=1)){const f=175+((l[0].charCodeAt(n|0)*37)%11)*16;tone(f*1.25,f,.045,.075,'square');}if(n>=l[0].length){lt=0;if(l[1]==='ja')SFX.play('risa',.7,1.15);}}
    pinta();return li>=e.L.length;}
  /* tocar: completa la frase, pasa a la siguiente o vota por seguir */
  C.toca=()=>{const l=linea();if(!e||e.tipo==='carga')return;if(l){if(n<l[0].length)n=l[0].length;else if(e.ask)return;else if(manda()){li++;n=0;lt=0;NET.pasa({id:e.id,f:fase,li});}else return;SFX.play('clic',.4);pinta();}};
  const cara=()=>{const l=linea();if(!l)return e&&e.cara||'ok';const ha=n<l[0].length&&!calm;return ha&&Math.sin(VM.T*22)>0&&l[1]!=='eno'?(l[1]==='ok'?'ja':'ok'):l[1]||'ok';};
  /* ---- etapas ---- */
  C.etapa=d=>{const ant=e;e={...d,L:d.L||[]};t=0;li=0;n=0;lt=0;fase=0;votado=false;gir=0;tic=0;dado=false;const entra=()=>{if(!e)return;state='copa';$('fell').hidden=true;gl.style.filter='';danger(0);warn('');$('say').hidden=true;scr('sCopa');pinta();opciones();$('tabT').textContent=e.ti||'';$('tabP').hidden=!/^t_(turno|dado|mueve|efecto|vector|ronda|salto|todos|apuesta)$/.test(e.tipo);$('bFoto').hidden=e.tipo!=='t_foto';};
    if(d.tipo==='intro'){P.forEach(p=>{p.col.h=0;});}if(state==='copa'&&(!ant||ant.tipo.startsWith('t_')===d.tipo.startsWith('t_')))entra();else cortina(entra);mus=/^(final|t_foto|t_premio)$/.test(d.tipo)?'campeon':/^t_(sino|soplon|pacto)$/.test(d.tipo)?'jugada':d.tipo.startsWith('t_')?'puerta':'dice';};
  C.voto=()=>{votado=true;NET.voto(e&&e.id);};
  /* anfitrión: manda la etapa y espera a que todos terminen de leer */
  const E=C.E=async d=>{const yo=run;d.id=++C.id;NET.copa(d);C.etapa(d);await NET.espera(d.id);if(yo!==run)throw 'fin';};
  C.id=0;C.termina=l=>{if(fin){const f=fin;fin=null;f(l);}};
  C.para=()=>{$('ops').hidden=$('sec').hidden=$('tabP').hidden=$('bFoto').hidden=true;$('tabT').textContent='';DEMO.cierra();run++;pz=null;C.on=false;e=null;fin=null;tut=null;if(H3.vec)H3.vec.g.visible=false;};
  C.empieza=()=>{C.on=true;};
  /* ---- lo que comenta entre juegos: mira rachas, remontadas y a Rabo, que es un mentiroso ---- */
  const cron=()=>{let ug=-1,up=-1;return(a,z,antes,g)=>{const q=Q(),ot=q.filter(i=>i!==a&&i!==z),v={g:nom(a),p:nom(z),x:ot.length?nom(ot[Math.random()*ot.length|0]):'Vector'},r=Math.random,L0=q.map(i=>antes[i]),mx=Math.max(...L0),mn=Math.min(...L0);let k='tras';
      if(v.p==='Rabo'&&r()<.6)k='raboP';else if(v.g==='Rabo'&&r()<.6)k='raboG';else if(a===ug)k='racha';else if(z===up)k='hundido';else if(mx>mn&&antes[a]===mn)k='remonta';else if(r()<.16)k='raboX';ug=a;up=z;
      const L=[[DICE.di(k,v),al(['ja','pre','ok'],r)]];const pg=g&&DICE.L['p_'+g];if(pg&&r()<.6)L.push([DICE.di('p_'+g,v),al(['ja','pre'],r)]);if(r()<.3)DICE.pick('cuento').forEach((t,i,A)=>L.push([t,i===A.length-1?'ja':'pre']));return L;};};
  const fuera=()=>{C.para();cortina(()=>{NET.sala();hub();});};
  const guion=async f=>{C.para();C.on=true;const yo=run;const vivo=()=>yo===run;await C.carga();try{await f(vivo);if(vivo())fuera();}catch(x){if(x!=='fin')console.warn('Copa:',x.stack||x);}};
  const juega=g=>new Promise(f=>{fin=f;NET.jugar(g);}),gira=(g,rueda,x={})=>E({tipo:'ruleta',g,rueda,usados:[],min:4.6,L:[[DICE.di('anuncio'),'pre']],L2:[[Math.random()<.5?NOMBRE[g]:NOM2[g],'ja']],...x});
  C.anfitrion=()=>guion(async vivo=>{const r=Math.random,di=DICE.di,pts=[0,0,0,0,0],rueda=mezcla(VM.order.filter(sirve)).slice(0,10),juegos=mezcla(rueda).slice(0,N),usados=[],tr=mezcla([1,2,3]).slice(0,2),cuenta=cron();
      {const q=Q(),L=[...DICE.pick('abre'),[di('intro2'),'pre']];for(const i of mezcla(q).slice(0,2))if(DICE.L['a'+nom(i)])L.push([di('a'+nom(i)),al(['ja','pre'],r)]);if(q.length<5)L.push([di('pocos'),'ja']);await E({tipo:'intro',min:4,L});}
      for(let i=0;i<N;i++){const g=juegos[i],ult=i===N-1;if(ult)await E({tipo:'aviso',L:DICE.pick('doble')});
        await gira(g,rueda,{usados:[...usados],i});usados.push(g);const l=await juega(g);if(!vivo())return;
        const antes=[...pts],suma=[0,0,0,0,0];l.forEach((q,k)=>{suma[q.i]=PTS[k]*(ult?2:1);pts[q.i]+=suma[q.i];});const a=l[0].i,z=l[l.length-1].i,L=cuenta(a,z,antes,g),o2=Q().map(i=>pts[i]).sort((p,q)=>q-p);{const od=Q().sort((p,q)=>pts[q]-pts[p]),v={g:nom(od[0]),p:nom(od[od.length-1])};if(!ult){if(o2[0]===o2[1]&&r()<.6)L.push([di('empate'),'pre']);else if(i===2)L.push([di('media',v),'pre']);else if(i&&!o2[o2.length-1]&&r()<.6)L.push([di('ceros',v),'ja']);else if(i&&o2[0]-o2[1]===1&&r()<.5)L.push([di('cerca',v),'pre']);else if(i&&o2[0]-o2[1]>=6&&r()<.7)L.push([di('paliza',v),'eno']);}}
        await E({tipo:'tabla',antes,pts:[...pts],suma,min:4.2,gana:a,pierde:z,ult,L});
        if(tr.includes(i+1)&&!ult){const o=Q().map(k=>[pts[k],k]).sort((a,b)=>b[0]-a[0]),g1=o[0][1],p1=o[o.length-1][1],an=[...pts],q=r(),v={g:nom(g1),p:nom(p1)};
          if(q<.5){const c=Math.min(2,pts[g1]);pts[g1]-=c;pts[p1]+=c;await E({tipo:'trampa',de:g1,a:p1,c,antes:an,pts:[...pts],min:4,L:[[di('robo',v),'pre'],[di('regalo',v),'ja']]});}
          else if(q<.75){const c=Math.min(1,pts[g1]);pts[g1]-=c;await E({tipo:'trampa',de:g1,a:-1,c,antes:an,pts:[...pts],min:4,L:[[di('multa',v),'eno'],[di('guarda'),'ja']]});}
          else{pts[p1]+=2;await E({tipo:'trampa',de:-1,a:p1,c:2,antes:an,pts:[...pts],min:4,L:[[di('propina',v),'pre']]});}}}
      await final(Q().map(k=>[pts[k],k,r()]).sort((a,b)=>b[0]-a[0]||a[2]-b[2]).map(x=>x[1]),pts);});
  const final=(o,pts)=>E({tipo:'final',orden:o,pts:[...pts],min:9,L:[[DICE.di(nom(o[0])==='Rabo'?'campeonRabo':'campeon',{g:nom(o[0])}),'ja'],[DICE.di(nom(o[o.length-1])==='Rabo'?'gorroRabo':'gorro',{p:nom(o[o.length-1])}),'pre'],[DICE.di('fin'),'ja']]});
  /* ---- tablero: mismas etapas, más preguntas que solo contesta quien debe ---- */
  const espera=ms=>new Promise(f=>setTimeout(f,ms));
  async function pide(d,q,ops,seg,bot,ms=0){q=q.filter(Sims.hay);const yo=run,hum=q.filter(i=>NET.quien(i)!==null);d.id=++C.id;d.ask={q:hum,ops};NET.copa(d);C.etapa(d);const min=Math.max(ms,d.L?d.L[0][0].length/36*1000+900:0);const[r]=await Promise.all([hum.length?NET.pide(d.id,hum,seg*1000+min):{},espera(self.PRISA?60:min)]);if(yo!==run)throw'fin';for(const i of q)if(r[i]===undefined)r[i]=bot(i);return r;}
  const unas=new Set(),api={E,pide,mezcla,Q,sirve,jugar:juega,gira,final,linea:()=>linea(),cara:()=>cara(),get n(){return n;},una(k){if(unas.has(k))return false;unas.add(k);return true;}};
  C.tablero=modo=>guion(vivo=>{const cuenta=cron();return TAB.guion(modo,{...api,vivo,tabla:d=>E({tipo:'tabla',min:4.2,ult:false,L:cuenta(d.gana,d.pierde,d.antes,d.g),...d})});});
  const esT=()=>!!e&&e.tipo.startsWith('t_');C.esTab=esT;
  /* botones de la pregunta: solo los ve quien tiene que contestar */
  function opciones(){const a=e&&e.ask,mia=a&&a.q.includes(cfg.who)&&!e.ya,b=$('ops');b.hidden=!mia;$('opK').hidden=true;$('sec').hidden=!(mia&&e.priv===cfg.who);if(!mia)return;$('secT').textContent=e.sec||'';b.innerHTML=a.ops.map((t,i)=>`<button class="opb${i?'':' go'}" style="${e.col?'--c:'+CAST[e.col[i]][1]:''}">${t}</button>`).join('');b.className=a.ops.length>3?'mu':'';const id=e.id;[...b.children].forEach((o,i)=>o.onclick=()=>{if(!e||e.id!==id||e.ya)return;e.ya=true;SFX.play('ok',.9);NET.resp(id,i);opciones();});const k=$('opK');k.hidden=!(a.ops.length===1);if(b.children[0]&&inp.dev!=='touch')b.children[0].focus({preventScroll:true});}
  /* ---- tutorial: Vector explica mientras los bots juegan detrás ---- */
  C.tutorial=(g,f,id)=>{tut=f;fase=0;e={tipo:'tut',id,L:TUT[g].map(([s,k])=>[s,'ok',k])};li=n=lt=t=0;votado=false;scr('sCopa');const v=H3.vector();v.g.visible=true;DEMO.empieza(g);$('hud').hidden=false;pinta();SFX.play('entra',.6);};
  C.cargando=s=>{e={tipo:'carga',L:[[s,'ok','']]};li=n=lt=t=0;scr('sCopa');pinta();};
  C.cierra=()=>{DEMO.cierra();tut=null;e=null;dial.hidden=true;$('tutK').hidden=true;if(H3.vec)H3.vec.g.visible=false;};
  /* comentarios sueltos durante el minijuego */
  let vq=8,vt=0;const vox=dt=>{const x=$('vox');if(state!=='run'||cur==='preguntas'){if(!x.hidden)x.hidden=true;vq=Math.max(vq,6);return;}vq-=dt;vt-=dt;if(vt<=0&&!x.hidden)x.hidden=true;if(vq<=0){vq=11+Math.random()*8;vt=2.8;x.textContent='“'+DICE.di('vox')+'”';x.hidden=false;for(let i=0;i<7;i++)tone(200+Math.random()*90,180,.04,.035,'square',i*.07);}};
  C.paso=dt=>{/* corre en cada cuadro, haya o no escenario */vox(dt);
    if(!e||state!=='copa'&&state!=='pre')return;t+=dt;$('sVota').setAttribute('aria-label',votado?'Esperando a los demás':'Seguir');sigue();
    if(e.tipo==='ruleta'&&li>=e.L.length&&e.L2&&t>4.1){e.L=e.L2;e.L2=null;li=n=lt=0;fase=1;SFX.play('aplauso',.5);}
    const ya=habla(dt)&&t>(e.min||0)&&!e.L2;if(ya&&!votado){votado=true;if(e.tipo==='tut'){const f=tut;tut=null;e={tipo:'carga',L:[]};dial.hidden=true;$('tutK').hidden=true;f&&f();}else if(e.id)NET.voto(e.id);}
    if(H3.vec&&H3.vec.g.visible){const v=H3.vec,k=Math.min(1,t*3),W=innerWidth,H=innerHeight,tall=H>W,h=Math.min(H*(tall?.2:.36),W*.42),b=dial.getBoundingClientRect();v.g.scale.setScalar(h/1.9);const by=dial.hidden?H*.7:b.top;v.g.position.set(lerp(-h,tall?W*.2:Math.max(h*.42,b.left-h*.28),k===1?1:1+Math.sin(k*3)*.0+k-1),-(tall?by+4*U:H-8*U)+Math.abs(Math.sin(VM.T*5))*3*U,-150);v.g.rotation.y=.35;gestos(v,VM.T,true);}
  };
  function gestos(v,T,ov){const l=linea(),ha=l&&n<l[0].length;v.gesto=cara();v.body.rotation.z=calm?0:Math.sin(T*3.1)*.03;v.head.rotation.set(ha?Math.sin(T*9)*.05:0,Math.sin(T*1.3)*.15,Math.sin(T*2.2)*.06);if(!ov){v.arm(0,-.2,1.12,.42);v.fist=true;}else v.arm(0,-.5,.75,.2);const m=ha?Math.sin(T*5.2):0;v.arm(1,.5+.12*m,ha?1.25+.25*m:.6,.35);}
  /* ---- dibujo ---- */
  C.draw=(dt,T)=>{
    if(!e||!C.listo)return;if(e.tipo==='intro')C.esCopa=true;if(esT()){C.esCopa=false;for(let i=0;i<5;i++)$('mk'+i).hidden=true;TAB.draw(e,t,dt,T,api);return;}const W=innerWidth,H=innerHeight,tall=H>W,a=W/H,k=e.tipo;let cp,ct;cam.clearViewOffset();cam.aspect=a;cam.fov=tall?56:36;cam.updateProjectionMatrix();const F=tall?1.18:1;
    R.copa.visible=C.esCopa;R.tab.visible=!C.esCopa;{const q=C.esCopa?R.copa:R.tab;olas(q,T);q.scale.setScalar(q.s0*(tall?.6:1));}R.luz.forEach((r,i)=>r.rotation.set(.7,(i?-.6:.6)+Math.sin(T*1.6+i*2)*.25,0,'YXZ'));R.haz.forEach((m,i)=>m.rotation.z=(i?-.35:.35)+Math.sin(T*1.6+i*2)*.12);
    const fi=k==='final',ta=k==='tabla'||k==='trampa',ru=k==='ruleta';R.rul.visible=ru;for(const p of R.pod)p.visible=fi;R.caja.visible=fi;R.corona.visible=R.gorro.visible=false;R.saco.visible=false;for(const m of R.mon)m.visible=false;
    const lado=ta&&!tall;vec.g.position.set(ru?(tall?-1.5:-3.1):fi?(tall?-3:-4.1):lado?-5.1:0,ru||fi||lado?0:ta?1.3:.65,ru?.4:fi?.5:lado?.3:-2);vec.g.rotation.y=ru?.35:fi?.5:lado?.45:0;vec.g.scale.setScalar(ru||fi?1.25:1.35);gestos(vec,T,false);
    P.forEach((p,i)=>{if(!Sims.hay(i)){p.g.visible=p.so.visible=p.col.visible=false;$('mk'+i).hidden=true;return;}p.g.visible=p.so.visible=!ru;p.col.visible=ta;p.anim=null;p.gorro=null;p.una=0;p.g.scale.setScalar(1);p.g.rotation.set(0,0,0);p.body.rotation.set(0,0,0);p.body.position.y=0;p.head.rotation.set(0,Math.sin(T*.9+i*2)*.2,0);p.arm(0,-.52,.55,.08);p.arm(1,.52,.55,.08);p.pan=0;let y=0,x=X(i)*(tall?.8:1),z=1.5;
      if(k==='intro'){const s=clamp((t-.5-i*.22)*2.4,0,1);x=lerp(i<2.5?-9:9,x,1-(1-s)**2);if(s<1)p.walk(1,T,i);else{p.anim=t<9?['baile','swing','break','samba','hiphop'][i]:null;}if(s>=1&&!p.pu){p.pu=1;SFX.play('salto',.3,1+i*.1);}if(s<1)p.pu=0;}
      if(ta){const an=e.antes[i],fn=e.pts[i],q=k==='tabla'?clamp((t-1)/1.3,0,1):clamp((t-(e.L[0][0].length/36+1.2))/1,0,1),v=lerp(an,fn,q);p.col.h+=(v*(tall?.075:.09)+.12-p.col.h)*Math.min(1,dt*12);y=p.col.h;z=.3;p.col.position.set(x,y,z);p.col.scale.x=p.col.scale.z=tall?.85:1;p.col.cu.scale.y=Math.max(.01,y);p.col.cu.position.y=-y/2-.02;
        const s=e.suma?e.suma[i]:0;marca(i,x,y+2.15,z,Math.round(v),k==='tabla'&&t<3.4&&t>.3&&s?'+'+s:k==='trampa'&&t<9&&fn!==an&&q>0?(fn>an?'+':'')+(fn-an):'');
        if(k==='tabla'){if(i===e.gana&&t>2)p.anim='baile';if(i===e.pierde&&t>2)p.pan=.9,p.head.rotation.x=.35;}else{if(i===e.de){p.pan=1;p.arm(0,-.45,1.7,.1);p.arm(1,.45,1.7,.1);}if(i===e.a&&q>=1)p.anim='swing';}}
      if(fi){const oo=e.orden.indexOf(i),o=oo===e.orden.length-1&&oo?4:oo,pos=[[0,1.2,-.2],[-1.6,.8,0],[1.6,.5,0],[2.95,0,1],[4.1,.2,.8]][o],s=clamp((t-.4-(4-o)*.55)*2.6,0,1);x=pos[0];z=pos[2];y=pos[1]+(1-s)*(1-s)*7;p.g.visible=p.so.visible=s>0;if(s>=1&&!p.pu){p.pu=1;SFX.play(o===4?'bonk':'golpe',.6);VM.jolt=.5;}if(s<1)p.pu=0;p.anim=s<1?null:o===0?'baile':o===4?'triste':o===3?null:o===1?'samba':'swing';if(s<1){p.arm(0,-.5,1.7,0);p.arm(1,.5,1.7,0);p.pan=1;}
        if(o===0&&s>=1){R.corona.visible=true;p.gorro=[R.corona,1.79,1.12];}if(o===4&&s>=1){R.gorro.visible=true;p.gorro=[R.gorro,1.93,1.05];}marca(i,x,y+(o===0?2.6:o===4?2.9:2.15),z,e.pts[i],'');if(o===0&&s>=1&&Math.random()<.5&&!self.noDraw)burst((Math.random()-.5)*7,6,Math.random()*2-1,['#ff5a4d','#f7dc85','#6fe08a','#7fb7ff','#e58aff'][Math.random()*5|0],1,.8,.13,3);}
      p.g.position.set(x,y,z);p.so.position.set(x,y+.012,z);p.edge&&p.edge.material.color.set(p.color);});
    if(!ta&&!fi)for(let i=0;i<5;i++)$('mk'+i).hidden=true;
    if(ru){R.rul.position.set(tall?.55:1.15,2.3,-.6);R.rul.scale.setScalar(tall?.92:1.05);R.pone(e.rueda);const j=e.rueda.indexOf(e.g),meta=-( -(j+.5)*Math.PI/5 )+Math.PI*2*5,q=clamp((t-.7)/3.2,0,1),s=1-(1-q)**3;R.disco.rotation.z=meta*s;const pa=Math.floor(R.disco.rotation.z/(Math.PI/5));if(pa!==tic&&q<1){tic=pa;SFX.play('tic',.9);R.gA=.5;}R.gA=(R.gA||0)*Math.exp(-dt*16);R.ag.rotation.z=R.gA;R.fi.forEach((f,i)=>{f.visible=!e.usados.includes(e.rueda[i]);f.scale.setScalar(.6*(i===j&&q>=1?1.25+Math.sin(T*9)*.12:1));});if(q>=1&&!dado){dado=true;SFX.play('ok',1);SFX.play('explota',.3,1.4);burst(R.rul.position.x,3.8,.3,'#f7dc85',16,5,.16);}}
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
/* espera: no se abre hasta que llegue lo que falta cargar, así nunca se ven figuras a medias */
const TELON={k:1,dir:0,fn:null,espera:1,hasta(p){this.espera++;const f=()=>{this.espera--;};Promise.race([p,new Promise(r=>setTimeout(r,20000))]).then(f,f);},paso(dt){if(!this.dir&&this.k>=1&&!this.espera&&!this.fn)this.dir=-1;if(!this.dir||this.dir<0&&this.espera)return;this.k=clamp(this.k+this.dir*dt/.26,0,1);if(this.dir>0&&this.k>=1){const f=this.fn;this.fn=null;this.dir=-1;f&&f();}else if(this.dir<0&&this.k<=0)this.dir=0;}};
function cortina(f){if(TELON.fn){const g=TELON.fn;TELON.fn=()=>{g();f();};return;}TELON.fn=f;TELON.dir=1;SFX.play('zas',.5,.8);}
