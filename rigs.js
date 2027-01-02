/* PERSONAJES REALES: malla con huesos de Mixamo movida por las mismas órdenes que la figura simple (body, legs, head, arm, face) */
const RIG={list:[],data:{},ready:false,names:['radec','rabo','keiri','moncha','celia']};
async function loadRig(url){
  const b=await bytes(url),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
  const at=(K,k,s,norm)=>new THREE.BufferAttribute(new K(b.slice(o+H[k],o+H[k]+H.v*s*K.BYTES_PER_ELEMENT)),s,norm);
  const tx=await Promise.all(H.img.map(([f,l])=>texOf(new Blob([new Uint8Array(b,o+f,l)],{type:'image/png'}))));
  const g=new THREE.BufferGeometry(),h=new THREE.BufferGeometry(),pos=at(Float32Array,'pos',3),ji=at(Uint8Array,'joi',4),we=at(Uint8Array,'wei',4,true),tot=H.mats.reduce((a,m)=>a+m.c,0),ix=new Uint32Array(tot);
  let q=0;H.mats.forEach((m,i)=>{ix.set(new Uint32Array(b.slice(o+m.i,o+m.i+m.c*4)),q);g.addGroup(q,m.c,i);q+=m.c;});const I=new THREE.BufferAttribute(ix,1);
  for(const e of[g,h]){e.setAttribute('position',pos);e.setAttribute('skinIndex',ji);e.setAttribute('skinWeight',we);e.setIndex(I);}
  g.setAttribute('normal',at(Int8Array,'nor',4,true));g.setAttribute('uv',at(Float32Array,'uv',2));h.setAttribute('normal',at(Int8Array,'sn',4,true));
  const M=H.mats.map(m=>snap(new THREE.MeshLambertMaterial(m.img<0?{color:new THREE.Color(...m.col)}:{map:tx[m.img],emissiveMap:tx[m.img],emissive:'#5a5a5a'}))),id={};
  H.bones.forEach((x,i)=>{id[x.n]=i;x.v=v3(...x.t);});
  /* papel de cada hueso */
  const role=H.bones.map(x=>{const m=x.n.match(/^(Left|Right)(.*)$/),s=m?(m[1]==='Right'?0:1):0,k=m?m[2]:x.n;
    return k==='Head'?['head']:k==='Spine1'?['aire']:k==='UpLeg'?['leg',s]:k==='Leg'?['knee',s]:k==='Shoulder'?['sho',s]:k==='Arm'?['arm',s]:k==='ForeArm'||k==='Hand'?['ik',s]:/^Hand(Index|Middle|Ring|Pinky)/.test(k)?['fin',s]:['fijo'];});
  return {g,h,M,H,id,role};
}
/* borde del color del jugador: la misma malla por detrás, empujada unos píxeles hacia afuera */
const edge=c=>{const m=new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 bk=projectionMatrix*(mvPosition-vec4(0.,0.,.38,0.));gl_Position.z=bk.z/bk.w*gl_Position.w;/* más atrás: solo queda la silueta */vec2 g=${PS1.grid};vec2 e=(projectionMatrix*vec4(-normalize(transformedNormal),0.)).xy;float l=length(e);if(gl_Position.w>0.){gl_Position.xy=floor(gl_Position.xy/gl_Position.w*g+.5)/g*gl_Position.w;if(l>1e-4)gl_Position.xy+=e/l*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*gl_Position.w*clamp(.05/gl_Position.w,.004,.0125);}}`);};m.customProgramCacheKey=()=>'edge';return m;};
const _m=new THREE.Matrix4(),_n=new THREE.Matrix4(),_i=new THREE.Matrix4(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion(),_e=new THREE.Euler(),_S=v3(),_H=v3(),_P=v3(),_d=v3(),_u=v3(),_w=v3(),_k=v3();
/* out = gira q y estira k a lo largo de a, llevando el punto from hasta to */
function limb(out,q,a,k,th,from,to){const e=_m.elements,s=k-th;e[0]=th+s*a.x*a.x;e[4]=s*a.x*a.y;e[8]=s*a.x*a.z;e[1]=e[4];e[5]=th+s*a.y*a.y;e[9]=s*a.y*a.z;e[2]=e[8];e[6]=e[9];e[10]=th+s*a.z*a.z;e[12]=e[13]=e[14]=0;e[3]=e[7]=e[11]=0;e[15]=1;
  out.makeRotationFromQuaternion(q).multiply(_m);_k.copy(from).applyMatrix4(out);out.setPosition(to.x-_k.x,to.y-_k.y,to.z-_k.z);}
const pivot=(out,par,v,q)=>{_n.makeRotationFromQuaternion(q);_k.copy(v).applyMatrix4(_n);_n.setPosition(v.x-_k.x,v.y-_k.y,v.z-_k.z);out.multiplyMatrices(par,_n);};
/* bailes de Mixamo: a 15 cuadros por segundo y sin suavizar, como en una consola vieja */
const BAILES={};
function baila(p,T){const R=p.rig,D=R.D,B=D.H.bones,W=R.W,A=BAILES[p.anim]||BAILES.disco,f=p.anim==='quieto'?0:p.una?Math.min(A.n-1,(T-p.una)*15|0):((T+R.ph)*15|0)%A.n;
  for(let i=0;i<B.length;i++){const b=B[i],o=W[i],par=b.p<0?_I:W[b.p],k=A.b[b.n];
    if(k===undefined){if(D.role[i][0]==='fin'){const s=D.role[i][1];pivot(o,par,b.v,_q.setFromEuler(_e.set(0,0,(s?-1:1)*(p.fist?1.1:.35))));}else o.copy(par);continue;}
    if(p.anim==='quieto'){const s=b.n[0]==='L'?1:-1;if(/^(Left|Right)Arm$/.test(b.n))pivot(o,par,b.v,_q.setFromEuler(_e.set(0,0,-s*1.15)));else o.copy(par);continue;}
    const j=(f*A.c+k)*4;_q.set(A.q[j]/32767,A.q[j+1]/32767,A.q[j+2]/32767,A.q[j+3]/32767).normalize();pivot(o,par,b.v,_q);
    if(b.p<0){const y=b.v.y,z=f*3;o.elements[12]+=A.p[z]/1e4*y;o.elements[13]+=A.p[z+1]/1e4*y;o.elements[14]+=A.p[z+2]/1e4*y;}}
  if(D.caras)p.mesh.material[D.cara]=D.caras[p.gesto||'ja'];const S=R.sk.boneMatrices;for(let i=0;i<B.length;i++)W[i].toArray(S,i*16);R.sk.boneTexture.needsUpdate=true;}
const _I=new THREE.Matrix4();
function solve(p,T){
  if(p.anim&&BAILES.disco)return baila(p,T);
  const R=p.rig,D=R.D,B=D.H.bones,W=R.W;
  for(let i=0;i<B.length;i++){const b=B[i],[k,s]=D.role[i],par=b.p<0?null:W[b.p],o=W[i];if(!par){o.identity();continue;}
    if(k==='fijo'){o.copy(par);continue;}
    if(k==='head'){const j=p.pan>.35&&!calm?(p.pan-.35)*.07:0;_e.set(p.head.rotation.x+Math.sin(T*47)*j,p.head.rotation.y+Math.sin(T*39+1)*j,p.head.rotation.z,'YXZ');pivot(o,par,b.v,_q.setFromEuler(_e));}
    else if(k==='aire')pivot(o,par,b.v,_q.setFromEuler(_e.set(Math.sin(T*2.4+R.ph)*.025,0,0)));
    else if(k==='leg')pivot(o,par,b.v,p.legs[s].quaternion);
    else if(k==='knee'){const x=p.legs[s].rotation.x;pivot(o,par,b.v,_q.setFromEuler(_e.set(p.knee??Math.max(0,x)*.9,0,0)));}
    else if(k==='sho'){const y=p.hand[s].y,up=clamp((y-1)*.7,0,.55);pivot(o,par,b.v,_q.setFromEuler(_e.set(0,0,(s?1:-1)*up)));}
    else if(k==='fin'){const t=p.fist?1.15:.4;pivot(o,par,b.v,_q.setFromEuler(_e.set(0,0,(s?-1:1)*t)));}
    else if(k==='arm'){const n=s?'Left':'Right',ie=D.id[n+'ForeArm'],ih=D.id[n+'Hand'],E0=B[ie].v,H0=B[ih].v,sx=s?1:-1;
      _S.copy(b.v).applyMatrix4(par);_H.copy(p.hand[s]);if(!p.hand[s].in)_H.applyMatrix4(_i.copy(p.body.matrix).invert());_d.subVectors(_H,_S);let L=_d.length();_H.addScaledVector(_d,-Math.min(.09,L*.3)/(L||1));_d.subVectors(_H,_S);L=_d.length()||1e-3;_d.divideScalar(L);
      const a=_u.subVectors(E0,b.v),l1=a.length(),l2=_w.subVectors(H0,E0).length();let st=1;
      if(L>=(l1+l2)*.995){st=L/(l1+l2);_P.copy(_S).addScaledVector(_d,l1*st);}
      else{const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));_k.set(sx*.7,_d.y>.2?-.1:-.6,-.6);_k.addScaledVector(_d,-_k.dot(_d)).normalize();_P.copy(_S).addScaledVector(_d,x).addScaledVector(_k,h);}
      const th=1/Math.pow(st,.18),a1=a.clone().normalize(),a2=_w.clone().normalize(),d1=v3().subVectors(_P,_S).normalize(),d2=v3().subVectors(_H,_P).normalize();
      _q.setFromUnitVectors(a1,d1);limb(o,_q,a1,st,th,b.v,_S);_r.setFromUnitVectors(a2.clone().applyQuaternion(_q),d2).multiply(_q);limb(W[ie],_r,a2,st,th,E0,_P);limb(W[ih],_r,a2,1,1,H0,_H);}
  }
  /* cara según el momento (por ahora solo Vector tiene sus expresiones) */
  if(D.caras)p.mesh.material[D.cara]=D.caras[p.gesto||(p.pan>.5?'ay':p.smile>.5?'ja':'ok')];
  const A=R.sk.boneMatrices;for(let i=0;i<B.length;i++)W[i].toArray(A,i*16);R.sk.boneTexture.needsUpdate=true;
}
function dress(p){
  const D=RIG.data[p.who];if(!D||p.rig)return;for(const m of p.simple)m.visible=false;
  const sk=new THREE.Skeleton(D.H.bones.map(()=>new THREE.Bone()));sk.update=()=>{};sk.computeBoneTexture();
  const add=(g,m)=>{const q=new THREE.SkinnedMesh(g,m);q.bindMode='detached';q.bind(sk,new THREE.Matrix4());q.frustumCulled=false;p.body.add(q);return q;};
  p.rig={D,sk,W:D.H.bones.map(()=>new THREE.Matrix4()),ph:Math.random()*6};p.mesh=add(D.g,D.caras?D.M.slice():D.M);if(p.who!=='vector')p.edge=add(D.h,edge(p.color));
}
/* antes de dibujar: posa a todos los que se ven */
function poseAll(T){for(const p of RIG.list){if(!p.rig||!p.g.visible)continue;let q=p.g,v=true;while(q){if(!q.visible){v=false;break;}q=q.parent;}if(v){if(self.SKV)SKV.mira(p);p.body.updateMatrix();solve(p,T);
  if(p.gorro){const[g,y,s]=p.gorro;if(g.parent!==p.body)p.body.add(g);g.matrixAutoUpdate=false;g.matrix.copy(p.rig.W[p.rig.D.id.Head]).multiply(_n.makeTranslation(0,y,-.02)).multiply(_i.makeScale(s,s,s));g.matrixWorldNeedsUpdate=true;}
  if(p.enMano){const[b,g,m]=p.enMano,k=p.rig.D.id[b];if(k!==undefined){g.matrix.copy(p.rig.W[k]).multiply(m).multiply(_i.makeScale(1.3,1.3,1.3));g.matrixWorldNeedsUpdate=true;}}}}}
async function caras(D,n){const i=D.H.mats.findIndex(m=>/ostro/.test(m.n)),o={};await Promise.all(['ok','ay','ja','pre','eno'].map(async k=>{const t=await loadTex(`assets/${n}_${k}.png`);o[k]=snap(new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:'#5a5a5a'}));}));D.cara=i;D.caras=o;}
/* cada personaje aparece apenas llega; si uno falla se queda la figura simple */
RIG.wait=Promise.all([...RIG.names,'vector'].map(n=>loadRig('assets/p_'+n+'.json').then(async d=>{if(n==='vector')await caras(d,n).catch(()=>{});RIG.data[n]=d;RIG.list.forEach(p=>p.who===n&&dress(p));}).catch(e=>console.warn('Figura simple para '+n+':',e.message)))).then(()=>{RIG.ready=true;for(const p of RIG.list)if(!p.rig)for(const m of p.simple)m.visible=true;});
