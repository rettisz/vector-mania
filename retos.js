/* RETOS CONTRA VECTOR: minijuegos de siempre, uno contra uno. Se usa el asiento de un bot (j) disfrazado de Vector.
   El primer intento de cada jugador es imposible: Vector hace trampa a la vista. Del segundo en adelante juega limpio, pero bien. */
const RETO=(()=>{
  const S=Sims,cl=S.clamp;
  const J={box:{P:{T:34}},malecon:{P:{shrink:1.25}},choques:{P:{T:32,vector:0}},cohete:{P:{},vid:2},penales:{P:{vueltas:3,vector:0}},tenis:{P:{a:3,T:40}},basket:{P:{T:28,vector:.8}},tiros:{P:{T:40,vector:0}}};
  const adentro=(o,r)=>{const l=Math.hypot(o.x,o.z);if(l>r){o.x*=r/l;o.z*=r/l;const v=(o.vx*o.x+o.vz*o.z)/(r*r);if(v>0){o.vx-=o.x*v;o.vz-=o.z*v;}return 1;}return 0;},fuera=(o,f)=>{const l=Math.hypot(o.x,o.z)||1;o.vx+=o.x/l*f;o.vz+=o.z/l*f;};
  /* I: el que reta, V: Vector. Corre después de cada paso, solo en el anfitrión y solo en el primer intento */
  const T={
    box(w,I,V,dt){if(V.hp<45&&w.ph==='pelea'){V.hp=100;w.tr=w.time;}V.cu=0;V.kd=0;V.stun=Math.min(V.stun,.12);if(w.pt>5&&w.pt%3.5<dt*1.5)V.gig=1;if(w.pt>w.tp-1.5&&I.hp>1&&!I.cu)I.hp=Math.max(1,I.hp-60*dt);},
    malecon(w,I,V,dt){V.stun=0;V.dcd=Math.min(V.dcd,.4);if(adentro(V,Math.max(.1,w.rad-.42)))w.tr=w.time;if(w.time>9)fuera(I,(w.time-7)*.55*dt);},
    choques(w,I,V,dt){V.cd=Math.min(V.cd,.6);if(adentro(V,S.choques.radio(w)-.8))w.tr=w.time;if(w.time>7)fuera(I,(w.time-5)*.5*dt);},
    cohete(w,I,V){if(w.ph==='run'&&w.h===V.id&&w.T-w.pt<.3){w.h=I.id;w.fly=null;w.got=w.time;w.tr=w.time;}},
    penales(w,I,V){if(w.ph!=='tiro')return;if(w.k===I.id){V.gx=cl(w.bx*2.3,-2.1,2.1);V.sal=.3;V.sd=Math.sign(V.gx);w.by=Math.min(w.by,.9);if(I.pw>.93)I.pw=.9;w.bx=cl(w.bx,-.9,.9);w.tr=w.time;}else if(w.k===V.id){const s=I.gx>0?-1:1;w.bx=s*.72;w.by=.45;V.pw=.7;}},
    tenis(w,I,V,dt){const b=w.b;V.stun=0;if(b.on&&b.l!==V.e&&w.ph==='juega'){const[x,z]=S.tenis.cae(b),k=Math.min(1,dt*14);V.x+=(cl(x,-4,4)-V.x)*k;V.z+=(cl(z,V.e?-6:.8,V.e?-.8:6)-V.z)*k;V.cd=0;}w.tr=w.time;},
    basket(w,I,V){if(w.v)w.v.i=I.id;else if(w.time>3)w.v={i:I.id,t:0};if(V.score<=I.score&&w.time>4){V.score=I.score+10;w.tr=w.time;}},
    tiros(w,I,V,dt){V.hp=w.P.vida;V.mu=0;V.ba=Math.max(V.ba,3);V.re=0;V.tri=1;if(V.score<=I.score&&w.time>6){V.score=I.score+15;w.tr=w.time;}}};
  /* del segundo en adelante: sin trampas a la vista, pero con ventaja. f baja en cada intento */
  const D={
    box(w,I,V,dt,f){if(w.ph==='pelea'&&!V.cu&&V.hp>0)V.hp=Math.min(100,V.hp+2.6*f*dt);},
    malecon(w,I,V,dt,f){if(w.time>4)fuera(I,1.5*f*dt);if(Math.hypot(V.x,V.z)>w.rad-.5)fuera(V,-2.6*f*dt);},
    choques(w,I,V,dt,f){if(w.time>4)fuera(I,.9*f*dt);if(Math.hypot(V.x,V.z)>S.choques.radio(w)-1.2)fuera(V,-1.6*f*dt);},
    cohete(w,I,V,dt,f){if(w.ph==='run'&&w.h===V.id&&w.T-w.pt<.3&&w.T-w.pt>.3-dt*1.5&&(w.T*977%1)<.45*f){w.h=I.id;w.fly=null;w.got=w.time;}},
    penales(w,I,V,dt,f){if(w.ph==='tiro'&&w.k===I.id&&(I.pw*977%1)<.6*f)V.gx+=(cl(w.bx*2.3,-2.1,2.1)-V.gx)*Math.min(1,dt*6);},
    tenis(w,I,V,dt,f){const b=w.b;if(b.on&&b.l!==V.e&&w.ph==='juega'){const[x,z]=S.tenis.cae(b),k=Math.min(1,dt*3.2*f);V.x+=(cl(x,-4,4)-V.x)*k;V.z+=(cl(z,V.e?-6:.8,V.e?-.8:6)-V.z)*k;}},
    basket(w,I,V,dt,f){if(w.v&&w.v.t<dt*1.5&&(w.time*7%1)<.5*f)w.v.i=I.id;},
    tiros(w,I,V,dt,f){if(!V.mu&&(w.time%4)<dt)V.hp=Math.min(w.P.vida,V.hp+(f>.4?1:0));}};
  const hab=n=>[1,1,1,.92,.8,.65][Math.min(n,5)]??.65,vent=n=>[0,0,1,.65,.35,.15][n]??0;
  /* el bot que maneja a Vector: en el imposible empieza tranquilo, para que uno se confíe */
  function bot(k,f,n,i,j){if(n>1)return f;return w=>{const q=f(w),V=w.r[j],I=w.r[i];if((k==='malecon'||k==='choques')&&w.time<7)q.aP=false;
    if(k==='tenis'){const b=w.b;q.aP=false;if(b.on&&b.l!==V.e&&w.ph==='juega'&&Math.hypot(b.x-V.x,b.z-V.z)<1.3&&b.y<1.7&&(V.e?b.z<-.3:b.z>.3)){const s=V.e?-1:1;q.aP=true;q.x=(I.x>0?-1:1)*s;q.y=1;}}return q;};}
  const paso=(k,w,i,j,n,dt)=>{const I=w.r[i],V=w.r[j];n<2?T[k](w,I,V,dt):D[k](w,I,V,dt,vent(n));};
  function prepara(k,w,i,j){for(const o of[w.r[i],w.r[j]])if('vid'in o)o.vid=J[k].vid||1;}
  /* n: intento (1 = imposible). Devuelve el orden final: si aun así ganara el jugador, lo arregla el reglamento */
  const orden=(l,i,j,n)=>{const g=l[0].i===i;return{gana:n>1&&g,robo:n<2&&g};};
  return{J,hab,bot,paso,prepara,orden,lista:Object.keys(J),texto:{box:'¡Se tomó un emoliente y volvió!',malecon:'¡Tiene imán en los zapatos!',choques:'¡Su carro es de tren!',cohete:'¡El cohete volvió solo!',penales:'¡Guantes con imán!',tenis:'¡Llega a todas!',basket:'¡Sus puntos valen más!',tiros:'¡La pintura no le hace nada!'}};
})();
