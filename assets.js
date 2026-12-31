/* MODELOS: lector de GLB, materiales PS1 y filtro de pantalla */
const PS1={h:360,grid:'vec2(480.,270.)',bits:31};   // h: alto interno en px; grid: cuánto tiemblan los vértices; bits: 31 = 15 bits de color
const snap=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  if(gl_Position.w>0.){vec2 g=${PS1.grid};gl_Position.xy=floor(gl_Position.xy/gl_Position.w*g+.5)/g*gl_Position.w;}`);};m.customProgramCacheKey=()=>'ps1';return m;};
const texOf=async blob=>{const im=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'}).catch(()=>createImageBitmap(blob)),t=new THREE.Texture(im);t.flipY=false;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t;};
/* los modelos viajan como texto (base64) para que también carguen en un link público */
/* si un archivo falla (internet flojo), insiste antes de rendirse */
/* si en 30 s el servidor ni contesta, corta y vuelve a pedir: antes se quedaba esperando para siempre */
const trae=async u=>{for(let i=0;;i++){const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);try{const r=await fetch(u,{signal:c.signal}).finally(()=>clearTimeout(t));if(r.ok||i>=4)return r;}catch(e){if(i>=4)throw e;}await new Promise(s=>setTimeout(s,400*2**i));}};
const bytes=async url=>{const r=await trae(url);if(!r.ok)throw new Error(url+' '+r.status);const s=atob((await r.json()).b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer;};
/* devuelve {nombre: grupo} con cada objeto del archivo; lum aclara u oscurece */
const GLBS={};
const loadGLB=(url,lum=1)=>GLBS[url+lum]||(GLBS[url+lum]=leeGLB(url,lum).catch(e=>{delete GLBS[url+lum];throw e;}));
async function leeGLB(url,lum){
  const b=await bytes(url),dv=new DataView(b),n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),o=28+n;
  const T={5120:Int8Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},S={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
  const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],K=T[a.componentType],off=o+(v.byteOffset||0)+(a.byteOffset||0);return new THREE.BufferAttribute(new K(b.slice(off,off+a.count*S[a.type]*K.BYTES_PER_ELEMENT)),S[a.type],!!a.normalized);};
  const tx=await Promise.all(j.images.map(i=>{const v=j.bufferViews[i.bufferView],s=o+(v.byteOffset||0);return texOf(new Blob([new Uint8Array(b,s,v.byteLength)],{type:i.mimeType}));}));
  const M=j.materials.map(m=>{const q=m.pbrMetallicRoughness.baseColorTexture;return snap(new THREE.MeshLambertMaterial({map:q?tx[j.textures[q.index].source]:null,color:new THREE.Color().setScalar(lum),side:THREE.DoubleSide,alphaTest:m.alphaMode==='MASK'?.5:0}));}),out={};
  for(const d of j.nodes){if(d.mesh===undefined)continue;const g=new THREE.Group();for(const p of j.meshes[d.mesh].primitives){const e=new THREE.BufferGeometry();e.setAttribute('position',acc(p.attributes.POSITION));e.setAttribute('normal',acc(p.attributes.NORMAL));e.setAttribute('uv',acc(p.attributes.TEXCOORD_0));if(p.indices!==undefined)e.setIndex(acc(p.indices));g.add(new THREE.Mesh(e,M[p.material]));}out[d.name]=g;}
  return out;
}
/* baja una textura a píxeles gordos y pocos tonos, como en PS1 */
const pixela=(t,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(t.image,0,0,w,h);const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){for(let k=0;k<3;k++)a[i+k]=Math.min(255,Math.round(((a[i+k]-128)*1.15+128)/14)*14);a[i+3]=a[i+3]>110?255:0;}x.putImageData(d,0,0);const q=new THREE.CanvasTexture(c);q.flipY=false;q.magFilter=q.minFilter=THREE.NearestFilter;q.generateMipmaps=false;q.colorSpace=THREE.SRGBColorSpace;q.wrapS=q.wrapT=THREE.RepeatWrapping;return q;};
const loadTex=async url=>{const r=await trae(url);if(!r.ok)throw new Error(url);return texOf(await r.blob());};
/* Filtro general: la escena se dibuja chica y se agranda con píxeles nítidos, 15 bits y tramado 4x4 */
const post=(()=>{let rt,q,c,s;const sd=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});return{
  /* prepara sombreadores y texturas detrás del telón, para que la primera imagen de cada juego no dé un tirón */
  calienta(g){if(self.noDraw||!rt||!g)return;try{rend.setRenderTarget(rt);rend.compile(g,cam,scene);const y=new Set();g.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k of['map','emissiveMap'])if(m[k]&&m[k].image&&!y.has(m[k])){y.add(m[k]);rend.initTexture(m[k]);}});}catch(e){console.warn('calienta',e.message);}finally{rend.setRenderTarget(null);}},
  render(){const W=innerWidth,H=innerHeight,k=PS1.h/Math.min(W,H),w=Math.round(W*k),h=Math.round(H*k);
    if(!rt){rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);s=new THREE.Scene();
      q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},r:{value:new THREE.Vector2()},k:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform float k;
        float B(vec2 p){vec2 a=mod(p,4.);int i=int(a.x)+int(a.y)*4;float m[16];m[0]=-4.;m[1]=0.;m[2]=-3.;m[3]=1.;m[4]=2.;m[5]=-2.;m[6]=3.;m[7]=-1.;m[8]=-3.;m[9]=1.;m[10]=-4.;m[11]=0.;m[12]=3.;m[13]=-1.;m[14]=2.;m[15]=-2.;for(int k=0;k<16;k++)if(k==i)return m[k];return 0.;}
        void main(){vec2 p=floor(v*r);vec3 c=clamp(texture2D(t,(p+.5)/r).rgb,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
          c=(c-.5)*1.06+.5;c=floor(clamp(c+B(p)/255.,0.,1.)*${PS1.bits}.+.5)/${PS1.bits}.;if(k>0.){vec2 g=floor(p/3.)*3.,d=abs(mod(g,36.)-18.)/18.;float s=(d.x+d.y)*.5,e=k*1.7-(g.x/r.x+1.-g.y/r.y)*.35;if(s<e)c=s<e-.12?vec3(.07,.03,.04):vec3(.78,.13,.1);}gl_FragColor=vec4(c,1.);}`}));q.frustumCulled=false;s.add(q);}
    if(rt.width!==w||rt.height!==h)rt.setSize(w,h);q.material.uniforms.r.value.set(w,h);q.material.uniforms.k.value=TELON.k;rend.setRenderTarget(rt);rend.render(scene,cam);if(H3.on&&!this.sinUI){const ac=rend.autoClear;rend.autoClear=false;rend.clearDepth();rend.render(H3.scene,H3.cam);rend.autoClear=ac;}rend.setRenderTarget(null);rend.render(s,c);
    /* las letras van aparte, a la resolución de la pantalla, para que se lean en monitores grandes; lo demás sigue en baja */
    if(H3.on&&!this.sinUI&&TELON.k<.3){const ac=rend.autoClear,q=H3.cam;rend.autoClear=false;rend.clearDepth();sd.colorWrite=false;H3.scene.overrideMaterial=sd;rend.render(H3.scene,q);H3.scene.overrideMaterial=null;q.layers.set(1);rend.render(H3.scene,q);q.layers.set(0);rend.autoClear=ac;}}};})();

/* ---------- Armar escenarios ---------- */
/* borra: quita de la vista las figuras simples (aunque el juego les cambie visible o material) */
const borra=(...L)=>L.flat().forEach(o=>o.traverse(m=>{if(m.isMesh&&!m.fijo)m.layers.disableAll();}));
/* pone una copia de un modelo; las piezas de escenario ya vienen en su sitio */
const pon=(p,g,x=0,y=0,z=0,ry=0,s=1)=>{const c=g.clone();c.traverse(m=>m.fijo=true);c.position.set(x,y,z);c.rotation.y=ry;c.scale.setScalar(s);p.add(c);return c;};
const kit=n=>loadGLB('assets/'+n+'.json',{edificios:1.12,calle:1.15,vector_barrio:1.1,vector_casero:1.1,vector_deportivo:1.1}[n]||1.12);
const kits=(...n)=>Promise.all(n.map(kit));
const TEXS={},texa=n=>TEXS[n]||(TEXS[n]=loadTex('assets/'+n+'.png').then(t=>/vereda|asfalto|plaza|mar$/.test(n)?pixela(t,64,64):t));
/* piso repetible: ancho w, fondo d, una loseta cada t metros */
const piso=(p,tex,x,y,z,w,d,t,c='#e6e2da')=>{const g=new THREE.PlaneGeometry(w,d,Math.ceil(w/6),Math.ceil(d/6)),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/t,u.getY(i)*d/t);const m=mesh(p,g,snap(new THREE.MeshBasicMaterial({map:tex,color:c})),x,y,z);m.rotation.x=-Math.PI/2;m.fijo=true;return m;};
/* copia con material propio, para teñirla o hacerla brillar sin tocar a las demás */
const propio=(g,f)=>{let q;g.traverse(m=>{if(m.isMesh){m.material=q||(q=snap(m.material.clone()));f(q);}});return q;};
