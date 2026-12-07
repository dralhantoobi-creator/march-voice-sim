/* MARCH simulator — 3D casualty, aid bag and placement rules.
   Reads the main engine through window.MARCH; every action commits the same steps the voice and keypad use. */
(function(){
'use strict';
const M=window.MARCH,T=window.THREE;
const cv=document.getElementById('c3d');
if(!M||!T||!cv){const s=document.getElementById('stage');if(s)s.hidden=true;return}
const $=s=>document.querySelector(s);
const K=(e,a)=>[e,a],tr=x=>M.tr(x);
const S=()=>M.S;

/* ---------------- scenario anatomy ---------------- */
// patient's right = -x (lying on the back, head toward +z, face up +y)
const SC={
 ied:{limb:'legR',amp:.62,wound:{limb:'legR',seg:'upper',u:.62},chest:'L'},
 arm:{limb:'armR',wound:{limb:'armR',seg:'upper',u:.5}},
 groin:{junc:'R',out:1},
 chest:{chest:'R'},
 rollover:{head:1,out:1},
 blast:{junc:'L',chest:'R',head:1,night:1},
 pcc:{limb:'armL',prior:1,head:1},
 bilat:{limbs:[{limb:'legR',amp:{seg:'upper',u:.62}},{limb:'legL',amp:{seg:'lower',u:.35}}]},
 triple:{limbs:[{limb:'legR',amp:{seg:'upper',u:.6}},{limb:'legL',amp:{seg:'lower',u:.4}},{limb:'armL',amp:{seg:'lower',u:.5}}]},
 tqfail:{limbs:[{limb:'legR',wound:{seg:'upper',u:.55}}]},
 nearamp:{limbs:[{limb:'legL',near:1,wound:{seg:'lower',u:.4}}]},
 burnbleed:{burn:1,limbs:[{limb:'legR',wound:{seg:'upper',u:.55}}]},
 tbishock:{head:1,limbs:[{limb:'legL',amp:{seg:'lower',u:.4}}]},
 facegsw:{face:1},airburn:{burn:1,soot:1},neckwound:{neck:1},vomit:{vomit:1},faceprotect:{face:2},
 blunttension:{ptx:'R'},ndcfail:{ptx:'L'},arrest:{chest:'R',abd:1},exitwound:{chest:'R'},blastlung:{soot:1},flail:{flail:'L'},
 severetbi:{head:1},headpen:{headPen:1},botheyes:{eye:2},fall:{},femur:{femur:'legR'},opentib:{limbs:[{limb:'legL',wound:{seg:'lower',u:.5}}],bone:1},crush:{crush:1},
 axilla:{axilla:'R'},neckbleed:{neck:1},scalp:{scalp:1},longtq:{limb:'armL',prior:1},smallburn:{burnHF:1},circburn:{circ:'armR'},
 wetcold:{junc:'L',night:1},heat:{},immersion:{},chem:{limbs:[{limb:'legL',wound:{seg:'upper',u:.55}}]},dogbite:{bite:'armR'},painfight:{},
 abdgsw:{abd:1},noblood:{junc:'R'},flightshock:{limbs:[{limb:'legR',wound:{seg:'upper',u:.55}}]},handover:{limbs:[{limb:'armL',amp:{seg:'lower',u:.5}}],chest:'L'},
 altitude:{chest:'R'},ambush:{limbs:[{limb:'legL',wound:{seg:'upper',u:.55}}]},overnight:{limbs:[{limb:'armR',wound:{seg:'upper',u:.5}}],night:1},twocas:{limbs:[{limb:'legR',amp:{seg:'upper',u:.6}}]},
 masscal:{limbs:[{limb:'legR',amp:{seg:'lower',u:.4}}]},child:{child:1,limbs:[{limb:'legL',amp:{seg:'lower',u:.45}}]},detainee:{limbs:[{limb:'armR',wound:{seg:'upper',u:.5}}]},selfaid:{limbs:[{limb:'armL',wound:{seg:'upper',u:.55}}]},
 pelvis:{pelvic:1},
 evis:{evis:1},
 eye:{eye:1},
 burn:{burn:1}
};
Object.assign(SC,window.MARCH_SC_EXTRA||{});
const sideX=s=>s==='R'?-1:1;
const LBS=sc=>sc.limbs||(sc.limb&&!sc.prior?[{limb:sc.limb,amp:sc.amp?{seg:'upper',u:sc.amp}:null,wound:sc.wound}]:[]);
const LIMBNAME={legR:K('right leg','الساق اليمنى'),legL:K('left leg','الساق اليسرى'),armR:K('right arm','الذراع اليمنى'),armL:K('left arm','الذراع اليسرى')};
const SIDE={R:K('right','الأيمن'),L:K('left','الأيسر')};
const STEP={P:K('PAWS — pain, antibiotics, wounds, splints','PAWS — الألم والمضادات والجروح والتجبير'),E:K('evacuation care','رعاية الإخلاء'),CUF:K('Care under fire','الرعاية تحت النيران'),M:K('M — massive bleeding','M — النزيف الشديد'),A:K('A — airway','A — مجرى الهواء'),R:K('R — respiration','R — التنفس'),C:K('C — circulation','C — الدورة الدموية'),H:K('H — hypothermia and head','H — انخفاض الحرارة والرأس'),END:K('reassessment','إعادة التقييم')};

const P=(x,y,z)=>new T.Vector3(x,y,z);
const JT={hipR:P(-.11,.11,-.04),kneeR:P(-.13,.09,-.48),ankR:P(-.14,.075,-.88),hipL:P(.11,.11,-.04),kneeL:P(.13,.09,-.48),ankL:P(.14,.075,-.88),
 shR:P(-.24,.13,.53),elR:P(-.31,.09,.28),wrR:P(-.34,.07,.05),shL:P(.24,.13,.53),elL:P(.31,.09,.28),wrL:P(.34,.07,.05)};
const LIMB={legR:['hipR','kneeR','ankR',.075,.06],legL:['hipL','kneeL','ankL',.075,.06],armR:['shR','elR','wrR',.052,.045],armL:['shL','elL','wrL',.052,.045]};
const segEnds=(l,seg)=>{const d=LIMB[l];return seg==='upper'?[JT[d[0]],JT[d[1]]]:[JT[d[1]],JT[d[2]]]};
const segR=(l,seg)=>LIMB[l][seg==='upper'?3:4];
const limbPt=(l,seg,u)=>{const [a,b]=segEnds(l,seg);return a.clone().lerp(b,u)};
const limbPos=(seg,u)=>(seg==='upper'?0:1)+u;           // 0 = top of limb, 2 = wrist/ankle
const yTop=x=>.13+.1445*Math.sqrt(Math.max(0,1-(x/.2125)**2));
let SURF={};
const LM=s=>SURF['lm'+s]||{mcl2:P(sideX(s)*.085,yTop(.085),.47),aal5:P(sideX(s)*.19,yTop(.19),.30)};
const chestWound=s=>SURF['cw'+s]||P(sideX(s)*.12,yTop(.12),.40);

/* ---------------- renderer, scene, camera ---------------- */
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;const BIG=Math.min(window.innerWidth,window.innerHeight)>700;
if('outputColorSpace' in R)R.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();
const cam=new T.PerspectiveCamera(38,1,.03,40);
const hemi=new T.HemisphereLight(0xe6edf7,0x6f6247,1.05);scene.add(hemi);const rim=new T.DirectionalLight(0xbfd4ff,.45);rim.position.set(-2,1.6,-2.4);scene.add(rim);
const sun=new T.DirectionalLight(0xfff1dc,1.7);sun.position.set(1.4,3.2,1.1);sun.castShadow=true;
sun.shadow.mapSize.set(BIG?2048:1024,BIG?2048:1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.012;sun.shadow.radius=3;Object.assign(sun.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3,near:.5,far:7});scene.add(sun);

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if('colorSpace' in t)t.colorSpace=T.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep)}return t}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const sandTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#bca985';g.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){const x=rnd()*w,y=rnd()*h,r=30+rnd()*90,gr=g.createRadialGradient(x,y,0,x,y,r),c=rnd()<.5?'150,128,92':'205,188,150';gr.addColorStop(0,`rgba(${c},.22)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 g.strokeStyle='rgba(120,98,66,.10)';g.lineWidth=2;for(let y=0;y<h;y+=9){g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.045+y*.3)*3);g.stroke()}
 for(let i=0;i<9000;i++){const v=140+rnd()*80|0;g.fillStyle=`rgba(${v},${v-16},${v-46},.38)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*1.6,1+rnd()*1.6)}
 for(let i=0;i<120;i++){const v=90+rnd()*60|0;g.fillStyle=`rgba(${v},${v-8},${v-20},.7)`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,1.5+rnd()*3,1+rnd()*2,rnd()*3,0,7);g.fill()}},40);
const sandBump=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=90+rnd()*90|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}g.strokeStyle='rgba(40,40,40,.25)';g.lineWidth=3;for(let y=0;y<h;y+=11){g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.05+y)*3);g.stroke()}},80);
const camoTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9c8d68';g.fillRect(0,0,w,h);
 const blob=(x,y,r,c,n)=>{g.fillStyle=c;g.beginPath();for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,rr=r*(.55+rnd()*.6);g.lineTo(x+Math.cos(a)*rr*1.4,y+Math.sin(a)*rr)}g.closePath();g.fill()};
 for(let i=0;i<55;i++)blob(rnd()*w,rnd()*h,18+rnd()*34,['#b3a37c','#8a7d58','#a8996f'][i%3],9);
 for(let i=0;i<70;i++)blob(rnd()*w,rnd()*h,10+rnd()*22,['#6d6a45','#7c7650','#5f5d3c','#857452'][i%4],8);
 for(let i=0;i<60;i++)blob(rnd()*w,rnd()*h,5+rnd()*11,['#4d4630','#5a4d34','#3f3d2a'][i%3],7);
 g.strokeStyle='rgba(60,52,36,.55)';g.lineCap='round';for(let i=0;i<45;i++){g.lineWidth=1.5+rnd()*2.5;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<3;k++){x+=(rnd()-.5)*28;y+=(rnd()-.5)*18;g.lineTo(x,y)}g.stroke()}
 for(let y=0;y<h;y+=2){g.fillStyle=`rgba(0,0,0,${.03+rnd()*.03})`;g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=2){g.fillStyle=`rgba(255,255,255,${.015+rnd()*.02})`;g.fillRect(x,0,1,h)}},1);
const fabBump=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=2){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,0,1,h)}},24);
const molleTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#74654b';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=16){g.fillStyle='#5f523c';g.fillRect(0,y,w,7);g.fillStyle='rgba(0,0,0,.25)';for(let x=0;x<w;x+=16)g.fillRect(x,y,2,7)}for(let i=0;i<1500;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.08})`;g.fillRect(rnd()*w,rnd()*h,1,1)}},1);
const stainTex=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);const c=w/2;for(let i=0;i<22;i++){const a=rnd()*6.28,d=rnd()*30,r=14+rnd()*26,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.7,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
const blobTex=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.6,'rgba(0,0,0,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
{const an=Math.min(8,R.capabilities.getMaxAnisotropy());for(const t of[sandTex,sandBump,camoTex,fabBump,molleTex])t.anisotropy=an}
const ground=new T.Mesh((()=>{const g=new T.PlaneGeometry(60,60,90,90),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),d=Math.hypot(x,y),k=Math.max(0,Math.min(1,(d-3)/5));pa.setZ(i,k*(Math.sin(x*.35)*Math.cos(y*.28)*.35+Math.sin(x*.9+y*.6)*.08))}g.computeVertexNormals();return g})(),new T.MeshStandardMaterial({map:sandTex,bumpMap:sandBump,bumpScale:.6,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.userData.part='ground';scene.add(ground);

const sky=new T.Mesh(new T.SphereGeometry(30,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color(0x7fa3c8)},hor:{value:new T.Color(0xc4b796)},sunD:{value:new T.Vector3(1.4,3.2,1.1).normalize()},glow:{value:.6}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 hor;uniform vec3 sunD;uniform float glow;varying vec3 vP;void main(){float h=max(vP.y,0.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(vP,sunD),0.);c+=vec3(1.,.9,.7)*pow(s,40.)*glow+vec3(1.,.85,.6)*pow(s,6.)*glow*.25;if(vP.y<0.)c=hor;gl_FragColor=vec4(c,1.);}'}));sky.renderOrder=-1;scene.add(sky);
const MAT={
 camo:new T.MeshStandardMaterial({map:camoTex,roughness:.95}),
 glove:new T.MeshStandardMaterial({color:0x6f5f47,roughness:.85}),
 pad:new T.MeshStandardMaterial({color:0x4a4532,roughness:.7}),
 pocket:new T.MeshStandardMaterial({color:0x7d7352,roughness:.9}),
 molle:new T.MeshStandardMaterial({map:molleTex,roughness:.9}),
 strap:new T.MeshStandardMaterial({color:0x3e382b,roughness:.85}),
 sole:new T.MeshStandardMaterial({color:0x1f1b17,roughness:.95}),
 stain:new T.MeshStandardMaterial({color:0x4a0a0e,roughness:.25,metalness:.05,alphaMap:stainTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
 cshadow:new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,color:0x000000}),
 skin:new T.MeshStandardMaterial({color:0xb07a58,roughness:.6}),
 carrier:new T.MeshStandardMaterial({color:0x6e6048,roughness:.9}),
 boot:new T.MeshStandardMaterial({color:0x5b4632,roughness:.75}),
 helmet:new T.MeshStandardMaterial({map:camoTex,bumpMap:fabBump,bumpScale:.2,color:0xc9c2a8,roughness:.8}),
 eye:new T.MeshStandardMaterial({color:0x2a211b}),
 wound:new T.MeshStandardMaterial({color:0x2a0306,roughness:.25,emissive:0x1a0002}),
 stump:new T.MeshStandardMaterial({color:0x8a1520,roughness:.45}),
 blood:new T.MeshStandardMaterial({color:0x5a070d,roughness:.08,metalness:.1,alphaMap:stainTex,transparent:true,opacity:.96,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),
 drop:new T.MeshStandardMaterial({color:0x6d0a12,roughness:.15}),
 tq:new T.MeshStandardMaterial({color:0x1d1d1b,roughness:.8}),
 tqTip:new T.MeshStandardMaterial({color:0xc8102e,roughness:.6}),
 tqLoose:new T.MeshStandardMaterial({color:0x6d6a60,roughness:.8}),
 seal:new T.MeshStandardMaterial({color:0xdde6ea,roughness:.25,transparent:true,opacity:.85}),
 white:new T.MeshStandardMaterial({color:0xf2efe6,roughness:.9}),
 hub:new T.MeshStandardMaterial({color:0xe07a12,roughness:.5}),
 tube:new T.MeshStandardMaterial({color:0xe9d9b8,roughness:.4,transparent:true,opacity:.9}),
 bag:new T.MeshStandardMaterial({color:0xe8eef0,roughness:.3,transparent:true,opacity:.8}),
 bloodbag:new T.MeshStandardMaterial({color:0x8d0f19,roughness:.3,transparent:true,opacity:.9}),
 blanket:new T.MeshStandardMaterial({color:0xc9ccd0,metalness:.85,roughness:.35,transparent:true,opacity:.6}),
 hand:new T.MeshStandardMaterial({color:0xb98d6c,roughness:.7}),
 vomit:new T.MeshStandardMaterial({color:0xb5a05a,roughness:.4,transparent:true,opacity:.9}),
 soot:new T.MeshStandardMaterial({color:0x1d1a17,roughness:1,transparent:true,opacity:.7}),
 bruise:new T.MeshStandardMaterial({color:0x5b3a63,roughness:.8,transparent:true,opacity:.75}),
 bowel:new T.MeshStandardMaterial({color:0xd98a8a,roughness:.35}),
 burnt:new T.MeshStandardMaterial({color:0x5a2418,roughness:.95}),
 binder:new T.MeshStandardMaterial({color:0x26282a,roughness:.8}),
 shield:new T.MeshStandardMaterial({color:0x9aa3a8,roughness:.4,metalness:.3}),
 mask:new T.MeshStandardMaterial({color:0x7fd6a0,roughness:.3,transparent:true,opacity:.6}),
 lead:new T.MeshStandardMaterial({color:0xf4f4f4,roughness:.6}),
 clip:new T.MeshStandardMaterial({color:0x2a64c8,roughness:.5}),
 splint:new T.MeshStandardMaterial({color:0xe8a030,roughness:.7}),
 cabin:new T.MeshStandardMaterial({color:0x4a5054,roughness:.85,metalness:.2}),
 floor:new T.MeshStandardMaterial({color:0x3a3d40,roughness:.9})
};
const UP=new T.Vector3(0,1,0);
function capsule(a,b,r,mat,ud){const len=a.distanceTo(b);const geo=new T.CapsuleGeometry(r,len,6,14);if(mat&&mat.map){const uv=geo.attributes.uv,pa=geo.attributes.position,su=2*Math.PI*r/.32;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,(pa.getY(i)+len/2+r)/.32)}const m=new T.Mesh(geo,mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize());m.castShadow=true;m.receiveShadow=true;m.userData=ud||{};return m}
function sphere(p,r,mat,ud){const m=new T.Mesh(new T.SphereGeometry(r,20,14),mat);m.position.copy(p);m.castShadow=true;m.userData=ud||{};return m}
function noPick(o){o.traverse(x=>{x.raycast=()=>{}});return o}
function label(text,color){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(15,18,10,.85)';g.beginPath();g.roundRect?g.roundRect(4,8,248,80,16):g.rect(4,8,248,80);g.fill();g.fillStyle=color||'#f0b44c';let fs=46;g.font='bold '+fs+'px sans-serif';while(g.measureText(text).width>232&&fs>18){fs-=2;g.font='bold '+fs+'px sans-serif'}g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,50);const t=new T.CanvasTexture(c);const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.material.userData.own=1;s.scale.set(.2,.075,1);s.renderOrder=10;return noPick(s)}

/* ---------------- the casualty ---------------- */
const fig=new T.Group(),ivn=new T.Group(),fx=new T.Group(),cabin=new T.Group(),body=new T.Group();body.add(fig,ivn,fx);scene.add(body,cabin);
/* ---------------- casualty body: Quaternius "Ultimate Modular Men" (CC0), baked by tools/bake_human.py ----------------
   The capsule figure stays as invisible pick proxies; the model is bent onto the same joints once per case build. */
let HUM=null,humMesh=null,humSeg=null;const MH_S=1.06,MH_HS=.92;
const HMAT={gear:new T.MeshStandardMaterial({color:0x5a503d,roughness:.85}),hair:new T.MeshStandardMaterial({color:0x2a1d14,roughness:.8}),eye:new T.MeshStandardMaterial({color:0x17110d,roughness:.35}),
 shirt:new T.MeshStandardMaterial({color:0x3f6fa8,roughness:.9}),jeans:new T.MeshStandardMaterial({color:0x2b2f3a,roughness:.9}),shoe:new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.8})};
const hmat=n=>({Swat:MAT.camo,Swat_Black:HMAT.gear,Skin:MAT.skin,Eyebrows:HMAT.hair,Hair:HMAT.hair,Eye:HMAT.eye,Glove:MAT.glove,Purple:HMAT.shirt,LightBlue:HMAT.jeans,White:HMAT.shoe})[n]||HMAT.gear;
const HSEG={armL:[2,3],armR:[4,5],legL:[6,7],legR:[8,9]};
const hv=(h,n)=>new T.Vector3(...h.joints[n]);
function torsoMat(h){const zh=(h.joints['UpperLeg.L'][2]+h.joints['UpperLeg.R'][2])/2,zs=(h.joints['UpperArm.L'][2]+h.joints['UpperArm.R'][2])/2,kz=.57/(zs-zh);
 return new T.Matrix4().set(MH_S,0,0,0, 0,MH_S,0,.004-MH_S*h.ymin, 0,0,kz,-.04-kz*zh, 0,0,0,1)}
function fitJT(){const h=HUM.mil,tm=torsoMat(h);
 for(const s of['L','R']){const x=s==='L'?1:-1,J=n=>hv(h,n+'.'+s);
  const sh=J('UpperArm').applyMatrix4(tm),hip=J('UpperLeg').applyMatrix4(tm);
  const go=(a,d,len)=>a.clone().add(d.normalize().multiplyScalar(len*MH_S));
  const el=go(sh,P(x*.22,-.33,-1),J('UpperArm').distanceTo(J('LowerArm'))),wr=go(el,P(x*.1,-.16,-1),J('LowerArm').distanceTo(J('Hand')));
  const kn=go(hip,P(x*.02,-.08,-1),J('UpperLeg').distanceTo(J('LowerLeg'))),an=go(kn,P(x*.01,-.04,-1),J('LowerLeg').distanceTo(J('Foot')));
  JT['sh'+s].copy(sh);JT['el'+s].copy(el);JT['wr'+s].copy(wr);JT['hip'+s].copy(hip);JT['knee'+s].copy(kn);JT['ank'+s].copy(an);
  // limb radii from the model (80th percentile distance from the bone axis, mid-segment)
  const rad=(seg,a,b,lo,hi)=>{const A=J(a),B=J(b),d=B.clone().sub(A),L=d.length();d.normalize();const r=[],v=new T.Vector3();for(let i=0;i<h.v;i++){if((h.seg[i]&15)!==seg)continue;v.set(h.pos[i*3],h.pos[i*3+1],h.pos[i*3+2]).multiplyScalar(.001).sub(A);const t=v.dot(d)/L;if(t<lo||t>hi)continue;r.push(v.addScaledVector(d,-v.dot(d)).length())}r.sort((p,q)=>p-q);return r.length?r[Math.floor(r.length*.8)]*MH_S:0};
  const lg=LIMB['leg'+s],ar=LIMB['arm'+s];lg[3]=rad(s==='L'?6:8,'UpperLeg','LowerLeg',.3,.7)||lg[3];lg[4]=rad(s==='L'?7:9,'LowerLeg','Foot',.25,.7)||lg[4];
  ar[4]=rad(s==='L'?3:5,'LowerArm','Hand',.2,.8)||ar[4];ar[3]=Math.max(ar[4]*1.12,rad(s==='L'?2:4,'UpperArm','LowerArm',.1,.9))}}
fetch('assets/human.bin').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>{
 const dv=new DataView(b),hl=dv.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,hl)));let o=8+hl;
 const cut=(C,n,sz)=>{const a=new C(b.slice(o,o+n*sz));o+=n*sz;return a};
 for(const k of['mil','civ']){const h=H[k];h.pos=cut(Int16Array,h.v*3,2);h.nrm=cut(Int8Array,h.v*3,1);h.seg=cut(Uint8Array,h.v,1);h.w=cut(Uint8Array,h.v,1);h.idx=cut(Uint16Array,h.i,2);
  let ym=1e9;const hb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<h.v;i++){const sg=h.seg[i]&15;if(sg===0)ym=Math.min(ym,h.pos[i*3+1]/1e3);if(sg===1)for(let a=0;a<3;a++){const q=h.pos[i*3+a]/1e3;hb[a*2]=Math.min(hb[a*2],q);hb[a*2+1]=Math.max(hb[a*2+1],q)}}h.ymin=ym;h.hb=hb}
 HUM=H;fitJT();built=''}).catch(e=>console.warn('human model not loaded',e));
/* pose the model: per-segment rigid transforms with axial stretch, blended by the two strongest segment weights */
function humanMesh(h,opt){
 const M=[torsoMat(h)];
 {const hb=h.hb,c=P((hb[0]+hb[1])/2,(hb[2]+hb[3])/2,(hb[4]+hb[5])/2),m=new T.Matrix4().makeScale(MH_HS,MH_HS,MH_HS);
  m.setPosition(-MH_HS*c.x,.006-MH_HS*hb[2],.79-MH_HS*c.z);if(opt.tilt){const hc=P(0,.006+MH_HS*(c.y-hb[2]),.79);m.premultiply(new T.Matrix4().makeTranslation(-hc.x,-hc.y,-hc.z)).premultiply(new T.Matrix4().makeRotationZ(opt.tilt)).premultiply(new T.Matrix4().makeTranslation(hc.x,hc.y,hc.z))}M[1]=m}
 const segM=(ra,rb,ta,tb)=>{const rd=rb.clone().sub(ra),rl=rd.length();rd.normalize();const td=tb.clone().sub(ta),tl=td.length();td.normalize();const k=tl/(rl*MH_S);
  const A=new T.Matrix4().set(1+(k-1)*rd.x*rd.x,(k-1)*rd.x*rd.y,(k-1)*rd.x*rd.z,0,(k-1)*rd.y*rd.x,1+(k-1)*rd.y*rd.y,(k-1)*rd.y*rd.z,0,(k-1)*rd.z*rd.x,(k-1)*rd.z*rd.y,1+(k-1)*rd.z*rd.z,0,0,0,0,1);
  return new T.Matrix4().makeTranslation(ta.x,ta.y,ta.z).multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(rd,td))).multiply(A).multiply(new T.Matrix4().makeScale(MH_S,MH_S,MH_S)).multiply(new T.Matrix4().makeTranslation(-ra.x,-ra.y,-ra.z))};
 for(const s of['L','R']){const J=n=>hv(h,n+'.'+s),i=s==='L'?0:2,c2=(opt.c2||{})['arm'+s],c3=(opt.c2||{})['leg'+s];
  M[2+i]=segM(J('UpperArm'),J('LowerArm'),JT['sh'+s],JT['el'+s]);M[3+i]=segM(J('LowerArm'),J('Hand'),JT['el'+s],c2||JT['wr'+s]);
  M[6+i]=segM(J('UpperLeg'),J('LowerLeg'),JT['hip'+s],JT['knee'+s]);M[7+i]=segM(J('LowerLeg'),J('Foot'),JT['knee'+s],c3||JT['ank'+s])}
 const E=M.map(m=>m.elements),n=h.v,pos=new Float32Array(n*3),nrm=new Float32Array(n*3),uv=new Float32Array(n*2),brz=new Float32Array(n*3);
 const cuts=[];for(const l in opt.amp||{}){const a=opt.amp[l],d=LIMB[l],up=a.seg==='upper',A=JT[d[up?0:1]],B=JT[d[up?1:2]];cuts.push({segs:up?HSEG[l]:[HSEG[l][1]],C:A.clone().lerp(B,a.u),dir:B.clone().sub(A).normalize(),R:segR(l,a.seg)*1.02})}
 const v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<n;i++){const x=h.pos[i*3]/1e3,y=h.pos[i*3+1]/1e3,z=h.pos[i*3+2]/1e3,nx=h.nrm[i*3]/127,ny=h.nrm[i*3+1]/127,nz=h.nrm[i*3+2]/127;
  const s0=h.seg[i]&15,s1=h.seg[i]>>4,w0=h.w[i]/255,w1=1-w0,a=E[s0],b=E[s1];
  let px=w0*(a[0]*x+a[4]*y+a[8]*z+a[12])+w1*(b[0]*x+b[4]*y+b[8]*z+b[12]),py=w0*(a[1]*x+a[5]*y+a[9]*z+a[13])+w1*(b[1]*x+b[5]*y+b[9]*z+b[13]),pz=w0*(a[2]*x+a[6]*y+a[10]*z+a[14])+w1*(b[2]*x+b[6]*y+b[10]*z+b[14]);
  q.set(w0*(a[0]*nx+a[4]*ny+a[8]*nz)+w1*(b[0]*nx+b[4]*ny+b[8]*nz),w0*(a[1]*nx+a[5]*ny+a[9]*nz)+w1*(b[1]*nx+b[5]*ny+b[9]*nz),w0*(a[2]*nx+a[6]*ny+a[10]*nz)+w1*(b[2]*nx+b[6]*ny+b[10]*nz)).normalize();
  for(const c of cuts){if(!c.segs.includes(s0))continue;v.set(px,py,pz).sub(c.C);const t=v.dot(c.dir);if(t<=0)continue;v.addScaledVector(c.dir,-t);if(v.length()>c.R)v.setLength(c.R);px=c.C.x+v.x;py=c.C.y+v.y;pz=c.C.z+v.z;q.copy(c.dir)}
  pos[i*3]=px;pos[i*3+1]=py;pos[i*3+2]=pz;nrm[i*3]=q.x;nrm[i*3+1]=q.y;nrm[i*3+2]=q.z;
  const ax=Math.abs(q.x),ay=Math.abs(q.y),az=Math.abs(q.z);uv[i*2]=(ay>=ax&&ay>=az?px:ax>=az?pz:px)/.32;uv[i*2+1]=(ay>=ax&&ay>=az?pz:py)/.32;
  if(s0===0||s1===0){const tw=s0===0?w0:w1;brz[i*3+1]=Math.max(0,py-.004)*tw*(pz>.05&&pz<.62?1:.4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nrm,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(h.idx,1));
 g.morphAttributes.position=[new T.BufferAttribute(brz,3)];g.morphTargetsRelative=true;
 const mats=h.groups.map((gr,k)=>{g.addGroup(gr[1],gr[2],k);return hmat(gr[0])});g.computeBoundingSphere();g.computeBoundingBox();
 const m=new T.Mesh(g,mats);m.castShadow=m.receiveShadow=true;m.userData={human:1};m.updateMorphTargets();m.morphTargetInfluences[0]=0;
 // eye centres (for lids / injury overlays)
 const eg=h.groups.find(gr=>gr[0]==='Eye');m.userData.eyes=[];if(eg){const acc={1:[0,0,0,0],'-1':[0,0,0,0]};for(let k=eg[1];k<eg[1]+eg[2];k++){const vi=h.idx[k],sd=pos[vi*3]>=0?1:-1,a=acc[sd];a[0]+=pos[vi*3];a[1]+=pos[vi*3+1];a[2]+=pos[vi*3+2];a[3]++}for(const sd of[-1,1]){const a=acc[sd];if(a[3])m.userData.eyes.push(P(a[0]/a[3],a[1]/a[3],a[2]/a[3]))}}
 humSeg=h.seg;return m}

{const fl=new T.Mesh(new T.BoxGeometry(1.6,.02,2.6),MAT.floor);fl.position.y=-.01;fl.receiveShadow=true;cabin.add(fl);
 for(const s of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(2.6,1.2),MAT.cabin);w.position.set(s*.8,.6,0);w.rotation.y=-s*Math.PI/2;cabin.add(w);const seat=new T.Mesh(new T.BoxGeometry(.3,.08,2.2),MAT.cabin);seat.position.set(s*.62,.35,0);cabin.add(seat)}
const lamp=new T.PointLight(0xff4a3a,.6,3);lamp.position.set(0,1.1,.3);cabin.add(lamp);cabin.visible=false;noPick(cabin)}
const extras=new T.Group();scene.add(extras);
const XPOS={twocas:{B:[1.0,.2,-.3]},masscal:{'1':[-1.0,.8,.3],'3':[1.0,.8,-.2],'4':[-1.0,-.6,.15],'5':[1.05,-.6,-.25]}};
const TAGCOL={Immediate:'#ff6372',Delayed:'#f0c24c',Minimal:'#7fd17a',Expectant:'#bdbdbd'};
let xsig='';
function figureAt(x,z,ry,mat){const g=new T.Group();const m=mat||MAT.camo;
 g.add(capsule(P(0,.13,-.02),P(0,.13,.42),.13,m),sphere(P(0,.15,.62),.1,MAT.skin));
 for(const s of[-1,1]){g.add(capsule(P(s*.2,.1,.38),P(s*.24,.08,-.05),.045,m),capsule(P(s*.08,.11,-.12),P(s*.1,.08,-.85),.065,m))}
 g.position.set(x,0,z);g.rotation.y=ry;g.traverse(o=>{if(o.isMesh){o.castShadow=true;noPick(o)}});return g}
function buildExtras(){const st=S(),os=st.others||[];clear(extras);const pos=XPOS[st.k]||{};
 for(const o of os){const ps=pos[o.id];if(!ps)continue;const dead=o.dead!=null,tg=st.tri&&o.tri?st.tri[o.tri]:null;
  const f=figureAt(ps[0],ps[1],ps[2],dead?new T.MeshStandardMaterial({color:0x3a3a33,roughness:1}):null);
  if(o.chest&&st.secondDone!=null){const sl=new T.Mesh(new T.CircleGeometry(.05,20),MAT.seal||MAT.white);sl.rotation.x=-Math.PI/2;sl.position.set(-.05,.265,.3);f.add(sl)}
  if(o.chest&&st.secondDone==null&&st.buddy!=null){const hd=sphere(P(-.05,.28,.3),.05,MAT.skin);hd.scale.set(1.2,.5,1.5);noPick(hd);f.add(hd)}
  if(o.id==='3')f.add(noPick(sphere(P(.05,.2,.66),.035,MAT.wound)));
  const v=M.oVit(o),txt=((M.LANG)==='ar'?o.name[1]:o.name[0])+(dead?' ✝':tg?' · '+((M.LANG)==='ar'?({Immediate:'فوري',Delayed:'مؤجل',Minimal:'بسيط',Expectant:'ميؤوس'})[tg]:tg):` · HR ${v.hr}`);
  const lb=label(txt,dead?'#9a9a9a':tg?TAGCOL[tg]:'#f0b44c');lb.position.set(ps[0],.62,ps[1]+.35);lb.scale.set(.56,.21,1);extras.add(lb);extras.add(f)}
 if(os.length){const mt=st.k==='masscal'?(st.tri&&st.tri[2]):null,mn=st.k==='masscal'?['Casualty 2','المصاب 2']:['Alpha','ألفا'];const lb=label((M.LANG==='ar'?mn[1]:mn[0])+(mt?' · '+(M.LANG==='ar'?({Immediate:'فوري',Delayed:'مؤجل',Minimal:'بسيط',Expectant:'ميؤوس'})[mt]:mt):''),mt?TAGCOL[mt]:'#f0b44c');lb.position.set(0,.7,1.0);lb.scale.set(.56,.21,1);extras.add(lb)}
 xsig=extrasSig()}
function extrasSig(){const st=S();return (st.others||[]).map(o=>{const v=M.oVit(o);return o.id+(o.dead!=null?'d':'')+(st.tri&&o.tri?st.tri[o.tri]:'')+(st.secondDone!=null?'s':'')+(st.buddy!=null?'b':'')+Math.round(v.hr/5)}).join('|')+(M.LANG)}
let surf0=(x,z)=>P(x,.27,z),built='',torso,carrier,headM,eyes=[],pools=[],spurts=[],skinMats=[],woundPts={};
function clear(g){while(g.children.length){const c=g.children.pop();c.traverse(x=>{if(x.geometry)x.geometry.dispose();const m=x.material;if(m&&m.userData&&m.userData.own){if(m.map)m.map.dispose();m.dispose()}})}}
function build(){body.scale.setScalar(1);body.position.set(0,0,0);body.updateMatrixWorld(true);
 const st=S(),sc=SC[st.k]||{};clear(fig);clear(fx);eyes=[];pools=[];spurts=[];woundPts={};humMesh=null;const HM=HUM?(sc.child?HUM.civ:HUM.mil):null,nearC={};
 MAT.skin.color.set(0xb07a58);
 // torso, carrier, pelvis, neck, head
 torso=capsule(P(0,.13,.12),P(0,.13,.48),.17,MAT.camo,{part:'torso'});torso.scale.set(HM?1.02:1.25,1,.85);fig.add(torso);
 {const sh=new T.Shape(),w=.15,h=.15,r=.045;sh.moveTo(-w+r,-h);sh.lineTo(w-r,-h);sh.quadraticCurveTo(w,-h,w,-h+r);sh.lineTo(w,h-r*1.6);sh.quadraticCurveTo(w,h,w-r*1.6,h);sh.lineTo(-w+r*1.6,h);sh.quadraticCurveTo(-w,h,-w,h-r*1.6);sh.lineTo(-w,-h+r);sh.quadraticCurveTo(-w,-h,-w+r,-h);
  const pg=new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:6});pg.rotateX(-Math.PI/2);carrier=new T.Mesh(pg,MAT.molle);carrier.position.set(0,.245,.33);carrier.castShadow=true;noPick(carrier);fig.add(carrier);
  const cb=new T.Mesh(new T.CylinderGeometry(.205,.205,.17,24,1,true,Math.PI*.15,Math.PI*.7),MAT.molle);cb.rotation.set(Math.PI/2,0,Math.PI/2);cb.scale.set(1,1,.72);cb.position.set(0,.12,.3);carrier.attach(cb);
  for(const s2 of[-1,1]){const st2=new T.Mesh(new T.BoxGeometry(.055,.02,.14),MAT.strap);st2.position.set(s2*.1,.255,.53);st2.rotation.x=-.25;carrier.attach(st2)}
  for(let i=0;i<3;i++){const po=new T.Mesh(new T.BoxGeometry(.075,.04,.09),MAT.molle);po.position.set(-.085+i*.085,.29,.215);po.castShadow=true;carrier.attach(po);const fl=new T.Mesh(new T.BoxGeometry(.077,.008,.03),MAT.strap);fl.position.set(-.085+i*.085,.312,.245);carrier.attach(fl)}
  const rd=new T.Mesh(new T.BoxGeometry(.07,.03,.05),MAT.strap);rd.position.set(.09,.285,.43);carrier.attach(rd);
  if(sc.child)carrier.visible=false;}
 const pelvis=capsule(P(-.07,.12,-.02),P(.07,.12,-.02),.105,MAT.camo,{part:'pelvis'});fig.add(pelvis);
 if(!sc.child){const belt=new T.Mesh(new T.TorusGeometry(.175,.016,8,32),MAT.strap);belt.position.set(0,.125,.06);belt.scale.set(1.08,.72,1);noPick(belt);fig.add(belt);const bk=new T.Mesh(new T.BoxGeometry(.05,.012,.035),MAT.pad);bk.position.set(0,.243,.06);noPick(bk);fig.add(bk)}
 {const cs=new T.Mesh(new T.PlaneGeometry(.95,1.95),MAT.cshadow);cs.rotation.x=-Math.PI/2;cs.position.set(0,.003,-.05);if(HM)cs.scale.set(1.05,1.12,1),cs.position.z=-.1;cs.userData.keep=1;noPick(cs);fig.add(cs)}
 fig.add(capsule(P(0,.12,.6),P(0,.12,.69),.05,MAT.skin,{part:'neck'}));
 headM=sphere(P(0,.12,.79),.105,MAT.skin,{part:'head'});fig.add(headM);
 if(!sc.child){const hel=new T.Mesh(new T.SphereGeometry(.12,24,14,0,Math.PI*2,0,Math.PI*.5),MAT.helmet);hel.position.set(0,.115,.795);hel.quaternion.setFromUnitVectors(UP,P(0,-.62,.78).normalize());hel.castShadow=true;hel.userData.keep=1;if(HM)hel.scale.set(1.2,1.2,1.24),hel.position.set(0,.122,.8),hel.quaternion.setFromUnitVectors(UP,P(0,-.1,.995).normalize());noPick(hel);fig.add(hel);const nv=new T.Mesh(new T.BoxGeometry(.05,.03,.012),MAT.strap);nv.position.set(0,.2,.89);nv.rotation.x=.9;nv.userData.keep=1;if(HM)nv.position.set(0,.205,.935),nv.rotation.x=1.15;noPick(nv);fig.add(nv);}
 for(const s2 of[-1,1]){const ear=new T.Mesh(new T.SphereGeometry(.024,12,8),MAT.skin);ear.position.set(s2*.103,.125,.79);ear.scale.set(.45,1,.8);ear.userData={part:'head'};fig.add(ear)}
 {const mo=new T.Mesh(new T.CapsuleGeometry(.0035,.022,3,6),new T.MeshStandardMaterial({color:0x8a5a4a,roughness:.6}));mo.rotation.z=Math.PI/2;mo.position.set(0,.212,.737);mo.material.userData.own=1;noPick(mo);fig.add(mo)}
 const unresp=S().f.airway==='unresponsive';/* arrest closes the eyes via the dead look */
 for(const s of[-1,1]){const e=sphere(P(s*.036,.212,.81),.012,MAT.eye);noPick(e);if(unresp)e.scale.y=.25;eyes.push(e);fig.add(e)}
 const nose=new T.Mesh(new T.ConeGeometry(.016,.04,10),MAT.skin);nose.position.set(0,.228,.775);nose.rotation.x=-Math.PI/2*0+0;nose.userData={part:'head'};fig.add(nose);
 if(unresp)fig.rotation.set(0,0,0),headM.rotation.z=.25;
 // limbs
 const LL=LBS(sc);woundPts.limbs={};
 for(const l of Object.keys(LIMB)){
  const d=LIMB[l],a=JT[d[0]],b=JT[d[1]],c=JT[d[2]],arm=l.startsWith('arm'),e=LL.find(x=>x.limb===l);
  const stump=(from,to,r)=>{const dir=to.clone().sub(from).normalize();const st2=new T.Mesh(new T.CircleGeometry(r*1.02,18),MAT.stump);st2.position.copy(to).add(dir.clone().multiplyScalar(r*.55));st2.lookAt(st2.position.clone().add(dir));st2.userData.keep=1;noPick(st2);fig.add(st2);woundPts.limbs[l]=to.clone().add(dir.multiplyScalar(r*.6))};
  if(e&&e.amp&&e.amp.seg==='upper'){const cut=a.clone().lerp(b,e.amp.u);fig.add(capsule(a,cut,d[3],MAT.camo,{part:'limb',limb:l,seg:'upper',a,b}));stump(a,cut,d[3]);continue}
  fig.add(capsule(a,b,d[3],MAT.camo,{part:'limb',limb:l,seg:'upper',a,b}));
  if(e&&e.amp&&e.amp.seg==='lower'){const cut=b.clone().lerp(c,e.amp.u);fig.add(capsule(b,cut,d[4],MAT.camo,{part:'limb',limb:l,seg:'lower',a:b,b:c}));stump(b,cut,d[4]);continue}
  const c2=e&&e.near?b.clone().add(c.clone().sub(b).applyAxisAngle(new T.Vector3(0,0,1),l.endsWith('L')?-.55:.55)):c;if(e&&e.near)nearC[l]=c2;
  fig.add(capsule(b,c2,d[4],MAT.camo,{part:'limb',limb:l,seg:'lower',a:b,b:c2}));
  if(arm){const hd=sphere(c2.clone().add(c2.clone().sub(b).normalize().multiplyScalar(.05)),.042,sc.child?MAT.skin:MAT.glove,{part:'hand',limb:l});hd.scale.set(1,.7,1.3);fig.add(hd);const cuff=new T.Mesh(new T.TorusGeometry(d[4]*1.02,.008,6,18),MAT.camo);cuff.position.copy(c2);cuff.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),c2.clone().sub(b).normalize());noPick(cuff);fig.add(cuff)}
  else{const bt=new T.Group();const up=new T.Mesh(new T.CapsuleGeometry(.04,.075,6,14),MAT.boot);up.scale.set(1.08,1,.85);up.position.set(0,.01,0);const so=new T.Mesh(new T.BoxGeometry(.09,.16,.016),MAT.sole);so.position.set(0,.01,-.036);const lc=new T.Mesh(new T.BoxGeometry(.03,.07,.004),MAT.strap);lc.position.set(0,-.01,.034);bt.add(up,so,lc);bt.position.copy(c2).add(P(0,.035,-.04));if(e&&e.near)bt.rotation.set(0,0,l.endsWith('L')?-1.2:1.2);bt.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData={part:'limb',limb:l,seg:'lower',a:b,b:c2}}});fig.add(bt)}
  if(!arm&&!sc.child&&!(e&&e.amp&&e.amp.seg==='upper')){const kp=new T.Mesh(new T.SphereGeometry(d[3]*.95,16,10,0,Math.PI*2,0,Math.PI*.5),MAT.pad);kp.position.copy(b);kp.scale.set(1,.55,1.15);noPick(kp);fig.add(kp);const pk=new T.Mesh(new T.BoxGeometry(.055,.008,.075),MAT.pocket);pk.position.copy(a.clone().lerp(b,.5)).add(P(l.endsWith('L')?.032:-.032,d[3]*.9,0));pk.rotation.z=l.endsWith('L')?-.35:.35;noPick(pk);fig.add(pk)}
 }
 // swap the capsule look for the body model (capsules stay as invisible tap targets)
 if(HM){for(const o of fig.children)if(!o.userData.keep)o.visible=false;const amp={};for(const e of LL)if(e.amp)amp[e.limb]=e.amp;
  humMesh=humanMesh(HM,{amp,c2:nearC,tilt:unresp?.25:0});fig.add(humMesh);
  eyes=humMesh.userData.eyes.map(c=>{const e=sphere(c.clone().add(P(0,-.002,0)),.016,MAT.skin);e.scale.set(1.15,.32,.75);e.castShadow=false;e.userData={keep:1};const lash=new T.Mesh(new T.CapsuleGeometry(.0018,.024,3,6),HMAT.hair);lash.rotation.z=Math.PI/2;lash.position.set(0,.0145,-.004);lash.scale.set(1,1,1);e.add(lash);noPick(e);e.visible=unresp;fig.add(e);return e})}
 // measure surface points
 fig.updateMatrixWorld(true);const down=new T.Raycaster();const surf=(x,z,objs,dy)=>{down.set(P(x,2,z),P(0,-1,0));const want=objs[0]===headM?1:0;const h=humMesh?down.intersectObject(humMesh,false).find(q=>humSeg[q.face.a]%16===want):down.intersectObjects(objs,false)[0];return h?h.point.clone().add(P(0,dy||.002,0)):P(x,.25,z)};
 SURF={};for(const s of['R','L']){SURF['lm'+s]={mcl2:surf(sideX(s)*.085,.47,[torso]),aal5:surf(sideX(s)*.19,.30,[torso])};SURF['cw'+s]=surf(sideX(s)*.12,.40,[torso])}
 surf0=(x,z)=>surf(x,z,[torso],.004);
 SURF.jR=surf(-.1,-.07,[pelvis]);SURF.jL=surf(.1,-.07,[pelvis]);SURF.head=surf(-.06,.85,[headM]);
 // wounds
 const snap=p=>{if(!humMesh)return p;down.set(P(p.x,p.y+.08,p.z),P(0,-1,0));const h=down.intersectObject(humMesh,false)[0];return h&&h.point.y>p.y-.07?h.point.clone():p};
 const wmark=(p,r)=>{p=snap(p);const st3=new T.Mesh(new T.CircleGeometry(r*2.8,24),MAT.stain);st3.position.copy(p).add(P(0,.0015,0));st3.rotation.set(-Math.PI/2,0,rnd()*6);noPick(st3);fig.add(st3);const w=new T.Mesh(new T.SphereGeometry(r*.75,14,10),MAT.wound);w.position.copy(p);w.scale.y=.35;noPick(w);fig.add(w);return w};
 for(const e of LL){if(e.amp||!e.wound)continue;const p=limbPt(e.limb,e.wound.seg,e.wound.u).add(P(0,segR(e.limb,e.wound.seg)*.95,0));wmark(p,e.near?.034:.022);woundPts.limbs[e.limb]=p}
 if(sc.junc){const p=SURF['j'+sc.junc].clone();wmark(p,.028);woundPts.junc=p}
 if(sc.chest){const p=chestWound(sc.chest);wmark(p,.016);woundPts.chest=p}
 if(sc.pelvic){for(const s of[-1,0,1]){const b=new T.Mesh(new T.SphereGeometry(.045,14,10),MAT.bruise);b.position.copy(surf(s*.08,-.05,[pelvis]));b.scale.y=.25;noPick(b);fig.add(b)}}
 if(sc.evis){const c=surf(.02,.16,[torso],.0);for(let i=0;i<3;i++){const t=new T.Mesh(new T.TorusGeometry(.028,.012,8,16,Math.PI*1.4),MAT.bowel);t.position.copy(c).add(P(-.02+i*.022,.012,(i-1)*.02));t.rotation.set(-Math.PI/2+.4*i,i,0);noPick(t);fig.add(t)}wmark(c.clone().add(P(0,-.004,0)),.03);woundPts.evis=c}
 if(sc.eye===2){for(const e of eyes){e.material=MAT.wound;e.scale.set(1.4,.6,1.4)}}
 else if(sc.eye){const e=eyes[0];e.material=MAT.wound;e.scale.set(1.4,.6,1.4);const lac=limbPt('armL','lower',.5).add(P(0,.045,0));wmark(lac,.014)}
 if(humMesh)eyes.forEach(e=>{e.visible=unresp||e.material===MAT.wound;if(e.material===MAT.wound)e.children.forEach(c=>c.visible=false)});
 if(sc.burn){for(const l of['armR','armL'])for(const seg of['upper','lower']){const [a,b]=segEnds(l,seg);const c=capsule(a.clone().lerp(b,.08),a.clone().lerp(b,.92),segR(l,seg)*1.06,MAT.burnt);noPick(c);fig.add(c)}const ch=new T.Mesh(new T.CylinderGeometry(.16,.16,.01,24),MAT.burnt);ch.position.copy(surf(0,.36,[torso]));ch.scale.set(1.1,1,1);noPick(ch);fig.add(ch);for(let i=0;i<10;i++){const s2=new T.Mesh(new T.SphereGeometry(.012,8,6),MAT.white);s2.position.copy(surf((rnd()-.5)*.25,.28+rnd()*.15,[torso]));s2.scale.y=.4;noPick(s2);fig.add(s2)}}
 if(sc.head){const p=SURF.head;wmark(p,.03).scale.set(1.6,.4,1.1)}
 const flat=(p,r,m,sx=1,sz=1)=>{p=snap(p);const b=new T.Mesh(new T.SphereGeometry(r,14,10),m);b.position.copy(p);b.scale.set(sx,.25,sz);noPick(b);fig.add(b);return b};
 if(sc.face===1){wmark(P(0,.198,.762),.03).scale.set(1.5,.45,1);flat(P(0,.2,.735),.03,MAT.wound,1.2,1.4)}
 if(sc.face===2){for(const s of[-1,1])wmark(P(s*.046,.204,.79),.011);wmark(P(.006,.222,.8),.009)}
 if(sc.soot){flat(P(0,.214,.792),.03,MAT.soot,1.3,.8);flat(P(0,.205,.765),.022,MAT.soot)}
 if(sc.vomit)flat(P(-.035,.19,.765),.03,MAT.vomit,1.2,1.6);
 if(sc.neck){const p=P(.018,.168,.64);flat(p.clone().add(P(0,-.004,0)),.045,MAT.bruise,1,1.1);wmark(p,.014);woundPts.junc=p}
 if(sc.ptx){flat(surf(sideX(sc.ptx)*.15,.36,[torso]),.06,MAT.bruise,1,1.3)}
 if(sc.flail){flat(surf(sideX(sc.flail)*.15,.33,[torso]),.07,MAT.bruise,1,1.4)}
 if(sc.abd){wmark(surf(.03,.16,[torso]),.016)}
 if(sc.axilla){const p=limbPt('armR','upper',.08).add(P(-.015,.035,-.035));wmark(p,.03);woundPts.junc=p}
 if(sc.scalp){wmark(P(.075,.175,.84),.03).scale.set(1.7,.5,1.2)}
 if(sc.bite){for(const u of[.8,.88,.95])wmark(limbPt('armR','lower',u).add(P((u-.88)*.1,.04,0)),.015)}
 if(sc.circ){const [a,b]=segEnds(sc.circ,'lower');const c=capsule(a.clone().lerp(b,.12),a.clone().lerp(b,.95),segR(sc.circ,'lower')*1.07,MAT.burnt);noPick(c);fig.add(c)}
 if(sc.burnHF){flat(P(0,.212,.79),.04,MAT.burnt,1.2,1);for(const l of['armR','armL'])flat(limbPt(l,'lower',1).add(P(0,.03,0)),.035,MAT.burnt)}
 if(sc.headPen){wmark(P(-.085,.17,.83),.024).scale.set(1,.6,1.3)}
 if(sc.femur){const a=limbPt(sc.femur,'upper',.55);flat(a.clone().add(P(0,.075,0)),.075,MAT.bruise,1.1,1.8)}
 if(sc.bone){const b=new T.Mesh(new T.CylinderGeometry(.007,.009,.05,8),MAT.white||MAT.seal);b.position.copy(limbPt('legL','lower',.5).add(P(0,.055,0)));b.rotation.set(.6,0,.3);noPick(b);fig.add(b)}
 if(sc.crush&&!S().crushDone){const rub=new T.Group();rub.name='rubble';const g=new T.BoxGeometry(.5,.08,.34);const m=new T.MeshStandardMaterial({color:0x8a857c,roughness:1});const sl=new T.Mesh(g,m);sl.position.set(0,.155,-.62);sl.rotation.set(0,.1,.1);sl.castShadow=true;noPick(sl);rub.add(sl);for(let i=0;i<5;i++){const c=new T.Mesh(new T.BoxGeometry(.06+.04*Math.random(),.05,.06),m);c.position.set(-.25+.12*i,.08,-.42-.1*Math.random());c.rotation.y=Math.random();noPick(c);rub.add(c)}fig.add(rub)}
 // blood pools (start small, grow while bleeding)
 const pool=(p,key)=>{const m=new T.Mesh(new T.CircleGeometry(1,40),MAT.blood);m.rotation.set(-Math.PI/2,0,rnd()*6);m.position.set(p.x+(p.x<0?-.06:.06),.003,p.z);m.scale.setScalar(.02);m.userData.key=key;noPick(m);fx.add(m);pools.push(m)};
 for(const l in woundPts.limbs)pool(woundPts.limbs[l],'L:'+l);if(woundPts.junc)pool(woundPts.junc,'junc');
 // arterial spurt particles
 if(Object.keys(woundPts.limbs).length||woundPts.junc){const g=new T.SphereGeometry(.008,6,5);for(let i=0;i<26;i++){const d=new T.Mesh(g,MAT.drop);d.visible=false;d.userData={v:new T.Vector3(),life:0};noPick(d);fx.add(d);spurts.push(d)}}
 buildEnv(st);applyMood(st);
 built=st.k+':'+st.id+(st.crushDone?':c':'');sig='';renderViews();buildExtras();
 if(sc.child){const civ=new T.MeshStandardMaterial({color:0x3f6fa8,roughness:.9}),civL=new T.MeshStandardMaterial({color:0x2b2f3a,roughness:.9});fig.traverse(o=>{if(o.material===MAT.camo)o.material=o.userData.limb&&o.userData.limb.startsWith('leg')?civL:civ;if(o.material===MAT.boot)o.material=new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.8})})}
 {const s=sc.child?.66:1;body.scale.setScalar(s);body.position.set(0,0,.1*(1-s));body.updateMatrixWorld(true);setView((st.others||[]).length?'scene':'all')}
}

/* ---------------- interventions drawn from engine state ---------------- */
let sig='';
function tqVis(i,q){
 const st=S(),sc=SC[st.k]||{},v=st.vis&&st.vis.tq[i];if(v)return v;
 const LL=LBS(sc),limb=q.limb||(LL[0]&&LL[0].limb)||sc.limb||'legR',e=LL.find(x=>x.limb===limb)||{};
 const same=st.tqs.slice(0,i).filter(x=>x.limb===limb).length;
 if(sc.prior&&i===0)return {limb,seg:'upper',u:.14,over:1};
 if(/care under fire|تحت النيران/.test(q.site[0]+q.site[1]))return {limb,seg:'upper',u:.12+.12*same,over:1};
 if(e.amp)return e.amp.seg==='upper'?{limb,seg:'upper',u:Math.max(.06,e.amp.u-.24-.1*same)}:{limb,seg:'upper',u:.8-.12*same};
 if(e.wound)return e.wound.seg==='upper'?{limb,seg:'upper',u:Math.max(.06,e.wound.u-.22-.1*same)}:{limb,seg:'upper',u:.8-.12*same};
 return {limb,seg:'upper',u:.4};
}
function drawIv(){
 const st=S(),sc=SC[st.k]||{};
 const s=JSON.stringify([st.tqs,st.seal,st.ndc,st.decomp,st.press,st.jctl,st.npa,st.access,st.txa,st.blood,st.hypo,st.vis,st.node==='m_press',st.binder,st.eyeS,st.evisC,st.dressed,st.splint,st.o2,st.mon,st.phase]);
 if(s===sig)return;sig=s;clear(ivn);
 st.tqs.forEach((q,i)=>{const v=tqVis(i,q),p=limbPt(v.limb,v.seg,v.u),[a,b]=segEnds(v.limb,v.seg),dir=b.clone().sub(a).normalize(),r=segR(v.limb,v.seg)*(v.over?1.12:1.02)+.008;
  const g=new T.Group();const ring=new T.Mesh(new T.TorusGeometry(r+(q.conv||q.fail?.02:0),.013,8,28),q.conv||q.fail?MAT.tqLoose:MAT.tq);ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir);g.add(ring);
  const rod=new T.Mesh(new T.CylinderGeometry(.007,.007,.11,8),MAT.tqTip);rod.position.set(0,r+.016,0);rod.quaternion.setFromUnitVectors(UP,dir.clone().cross(UP).normalize().lengthSq()?dir.clone().cross(UP).normalize():new T.Vector3(1,0,0));g.add(rod);
  g.position.copy(p);noPick(g);ivn.add(g);
  const lb=label((q.conv?'≈ ':'T ')+M.fmt(q.t),q.conv?'#c9ccb7':'#f0b44c');lb.position.copy(p).add(P(0,.13+i*.05,0));ivn.add(lb)});
 if(st.seal&&!st.seal.off&&sc.chest){const p=chestWound(sc.chest);const pad=new T.Mesh(new T.CylinderGeometry(.05,.05,.004,28),MAT.seal);pad.position.copy(p).add(P(0,.003,0));ivn.add(pad);if(st.seal.v){const vlv=new T.Mesh(new T.CylinderGeometry(.012,.012,.012,12),MAT.white);vlv.position.copy(p).add(P(0,.01,0));ivn.add(vlv)}}
 const nd=(st.vis&&st.vis.ndc)||[];
 for(let i=0;i<st.ndc;i++){const cs=sc.chest||sc.ptx||'R',v=nd[i]||{side:st.f.arrest&&i?(cs==='R'?'L':'R'):cs,lm:i&&!st.f.arrest?'aal5':'mcl2'};const p=LM(v.side)[v.lm];const cath=new T.Mesh(new T.CylinderGeometry(.004,.004,.05,8),MAT.tube);cath.position.copy(p).add(P(0,.025,0));const hub=new T.Mesh(new T.CylinderGeometry(.009,.009,.016,10),MAT.hub);hub.position.copy(p).add(P(0,.055,0));ivn.add(cath,hub)}
 if(sc.neck&&st.press!=null){const pk=new T.Mesh(new T.IcosahedronGeometry(.03,1),MAT.white);pk.position.set(.018,.175,.64);pk.scale.y=.6;ivn.add(pk)}
 if(sc.junc&&st.press!=null){const p=(SURF['j'+sc.junc]||P(sideX(sc.junc)*.1,.21,-.07)).clone();const pk=new T.Mesh(new T.IcosahedronGeometry(.035,1),MAT.white);pk.position.copy(p);pk.scale.y=.6;ivn.add(pk);
  if(st.jctl){const dr=new T.Mesh(new T.BoxGeometry(.11,.012,.1),MAT.white);dr.position.copy(p).add(P(0,.02,0));ivn.add(dr)}
  if(st.node==='m_press'){const hd=new T.Group();const palm=new T.Mesh(new T.CapsuleGeometry(.032,.04,4,10),MAT.hand);palm.rotation.z=Math.PI/2;palm.scale.set(1,1,.55);hd.add(palm);for(let f=0;f<4;f++){const fg=new T.Mesh(new T.CapsuleGeometry(.009,.04,3,8),MAT.hand);fg.rotation.x=Math.PI/2;fg.position.set(-.027+f*.018,0,.055);hd.add(fg)}const th=new T.Mesh(new T.CapsuleGeometry(.01,.03,3,8),MAT.hand);th.position.set(.05,0,.01);th.rotation.z=.9;hd.add(th);hd.position.copy(p).add(P(0,.05,0));hd.rotation.y=.4;ivn.add(hd)}}
 if(st.npa!=null||(st.vis&&st.vis.npa)){const t=new T.Mesh(new T.CylinderGeometry(.007,.007,.03,10),MAT.hub);t.position.set(.008,.245,.772);ivn.add(t)}
 if(st.vis&&st.vis.cric){const t=new T.Mesh(new T.CylinderGeometry(.012,.012,.04,10),MAT.white);t.position.set(0,.19,.655);ivn.add(t)}
 if(st.access!=null){const ac=(st.vis&&st.vis.access)||{type:'iv',limb:'armL'};let p;
  if(ac.type==='io')p=P(0,yTop(0)+.005,.53);else p=limbPt(ac.limb||'armL','lower',.25).add(P(0,.045,0));
  const site=new T.Mesh(new T.BoxGeometry(.035,.01,.035),MAT.white);site.position.copy(p);ivn.add(site);
  const bagP=P(p.x+(p.x<0?-.12:.12),.62,p.z);const bag=new T.Mesh(new T.BoxGeometry(.07,.11,.02),st.blood!=null?MAT.bloodbag:MAT.bag);bag.position.copy(bagP);ivn.add(bag);
  const line=new T.Mesh(new T.CylinderGeometry(.003,.003,1,6),MAT.tube);const mid=p.clone().add(bagP).multiplyScalar(.5);line.position.copy(mid);line.scale.y=p.distanceTo(bagP);line.quaternion.setFromUnitVectors(UP,bagP.clone().sub(p).normalize());ivn.add(line);
  const parts=[ac.type==='io'?'IO':'IV'];if(st.txa!=null)parts.push('TXA');if(st.blood!=null)parts.push(tr(K('Blood','دم')));const lb=label(parts.join(' · '),'#e8efd0');lb.scale.set(.26,.075,1);lb.position.copy(bagP).add(P(0,.1,0));ivn.add(lb)}
 if(st.binder!=null){const b=new T.Mesh(new T.TorusGeometry(.17,.035,10,30),MAT.binder);b.position.set(0,.12,-.03);b.scale.set(1,.78,1);ivn.add(b)}
 if(st.eyeS!=null){const s2=new T.Mesh(new T.SphereGeometry(.03,16,10,0,Math.PI*2,0,Math.PI/2),MAT.shield);s2.position.set(-.036,.212,.81);ivn.add(s2)}
 if(st.evisC!=null){const c=new T.Mesh(new T.BoxGeometry(.16,.008,.14),MAT.seal);c.position.copy((woundPts.evis||P(0,.27,.16)).clone().add(P(0,.03,0)));ivn.add(c)}
 if(st.dressed!=null&&st.f.burn){for(const l of['armR','armL']){const [a,b]=segEnds(l,'lower');const w2=capsule(a.clone().lerp(b,.15),a.clone().lerp(b,.85),segR(l,'lower')*1.15,MAT.white);noPick(w2);ivn.add(w2)}}
 if(st.splint!=null){const [a,b]=segEnds('legL','lower');for(const s of[-1,1]){const sp=capsule(a.clone().lerp(b,.1).add(P(s*.07,0,0)),a.clone().lerp(b,.9).add(P(s*.07,0,0)),.012,MAT.splint);noPick(sp);ivn.add(sp)}}
 if(st.o2!=null){const m=new T.Mesh(new T.ConeGeometry(.055,.07,18,1,true),MAT.mask);m.position.set(0,.255,.775);ivn.add(m)}
 if((st.mon||0)>=1){const c=new T.Mesh(new T.BoxGeometry(.03,.025,.035),MAT.clip);c.position.copy(JT.wrL).add(P(.02,.03,-.07));ivn.add(c)}
 if((st.mon||0)>=2){[[-.09,.5],[.09,.5],[.07,.2]].forEach(([x,z])=>{const l=new T.Mesh(new T.CylinderGeometry(.014,.014,.006,14),MAT.lead);l.position.copy(surf0(x,z));ivn.add(l)})}
 if(st.hypo!=null){for(const m of fig.children){const u=m.userData;if(!m.geometry||!(u.part==='torso'||u.part==='pelvis'||(u.part==='limb'&&u.limb.startsWith('leg'))))continue;const w=new T.Mesh(m.geometry,MAT.blanket);w.position.copy(m.position);w.quaternion.copy(m.quaternion);w.scale.copy(m.scale).multiplyScalar(1.13);ivn.add(w)}}
 noPick(ivn);
}

/* ---------------- environment per case, phase effects ---------------- */
const envG=new T.Group(),coverG=new T.Group(),cufG=new T.Group();scene.add(envG,coverG,cufG);
const ENVP={desert:{bg:0xc4b796,gt:0xffffff,sun:[0xfff1dc,1.7],hemi:1.05,fog:[3,10]},urban:{bg:0x9aa1a6,gt:0xa8a49c,sun:[0xfff4e6,1.3],hemi:1,fog:[3,10]},road:{bg:0xbab08f,gt:0xf2ead8,sun:[0xfff1dc,1.6],hemi:1.05,fog:[3,10]},
 fire:{bg:0x8b8076,gt:0x8f8675,sun:[0xffc890,1],hemi:.85,fog:[2.5,8.5]},mountain:{bg:0xb5c3cf,gt:0x9d968a,sun:[0xf4f6ff,1.6],hemi:1.05,fog:[4,12]},woodland:{bg:0x9fae98,gt:0x7f8b5c,sun:[0xf4f1d8,1.2],hemi:1,fog:[3,10]},
 cold:{bg:0x7f8a92,gt:0x8d9494,sun:[0xdfe8f0,.6],hemi:.9,fog:[2.5,9]},river:{bg:0xaebfc4,gt:0xd2c29c,sun:[0xfff6e6,1.5],hemi:1.05,fog:[3.5,11]},chem:{bg:0xb6b27e,gt:0xa29e80,sun:[0xf4f0c0,1.1],hemi:.95,fog:[2,7.5]},heat:{bg:0xe8d8ac,gt:0xfff2d6,sun:[0xfff0c8,2.2],hemi:1.15,fog:[4,12]}};
const envOfK=k=>{const E=M.ENVK||{},b=(k||'').replace(/^u_/,'');for(const e in E)if(E[e].includes(b))return e;return 'desert'};
const MS=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.95},o||{}));m.userData.own=1;return m};
let curEnv='',fireL=null,smoke=[],rain=[],tracers=[],dust=[],flashes=[],shake=0,lastMood='';
function rp(r0,r1){const a=Math.PI+(Math.random()-.5)*3.3,r=r0+Math.random()*(r1-r0);return [Math.cos(a)*r,Math.sin(a)*r]}
function addRock(x,z,s,c){const g=new T.IcosahedronGeometry(s,1),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const f=.8+Math.random()*.35;pa.setXYZ(i,pa.getX(i)*f,pa.getY(i)*f,pa.getZ(i)*f)}g.computeVertexNormals();const col=new T.Color(c||0x8a7f6c).offsetHSL(0,0,(Math.random()-.5)*.08);const m=new T.Mesh(g,MS(col.getHex(),{flatShading:true}));m.position.set(x,s*.35,z);m.scale.y=.55;m.rotation.set(Math.random(),Math.random()*3,0);m.castShadow=true;envG.add(m)}
function addTree(x,z,h){const t=new T.Mesh(new T.CylinderGeometry(.04,.075,h*.5,7),MS(0x4a3a28));t.position.set(x,h*.25,z);t.castShadow=true;envG.add(t);const base=new T.Color(0x3a5a2c).offsetHSL((Math.random()-.5)*.04,0,(Math.random()-.5)*.06);for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(h*(.34-i*.08),h*.42,8),MS(base.clone().offsetHSL(0,0,i*.03).getHex(),{flatShading:true}));c.position.set(x,h*(.45+i*.2),z);c.rotation.y=Math.random()*3;c.castShadow=true;envG.add(c)}}
function addBuilding(x,z,w,h,d,c){const b=new T.Mesh(new T.BoxGeometry(w,h,d),MS(c));b.position.set(x,h/2,z);b.lookAt(0,h/2,0);b.castShadow=true;envG.add(b);
 const win=MS(0x1c1f22);for(let i=0;i<Math.floor(w/.6);i++)for(let j=0;j<Math.floor(h/.7);j++){const p=new T.Mesh(new T.PlaneGeometry(.22,.3),win);p.position.set(-w/2+.35+i*.6,.45+j*.7-h/2,d/2+.002);b.add(p)}}
function addVehicle(x,z,burnt){const g=new T.Group(),m=MS(burnt?0x2b2826:0x6b6a4e,{roughness:1});const hull=new T.Mesh(new T.BoxGeometry(1.9,.62,.95),m);hull.position.y=.52;const cab=new T.Mesh(new T.BoxGeometry(.8,.42,.9),m);cab.position.set(.45,1.02,0);g.add(hull,cab);
 for(const [a,b] of [[-.65,.5],[.65,.5],[-.65,-.5],[.65,-.5]]){const w=new T.Mesh(new T.CylinderGeometry(.24,.24,.16,12),MS(0x151515));w.rotation.x=Math.PI/2;w.position.set(a,.24,b);g.add(w)}
 g.position.set(x,0,z);g.rotation.y=.4+Math.random()*.4;g.traverse(o=>{if(o.isMesh)o.castShadow=true});envG.add(g);return g}
function addSmoke(x,z,dark){for(let i=0;i<14;i++){const s=new T.Mesh(new T.SphereGeometry(.35,8,6),MS(dark?0x2c2a28:0x8d8882,{transparent:true,opacity:.55,roughness:1,depthWrite:false}));s.userData={x,z,t:i/14};envG.add(s);smoke.push(s)}}
function buildEnv(st){const env=envOfK(st.k);clear(envG);clear(coverG);smoke=[];rain=[];fireL=null;curEnv=env;const P0=ENVP[env];
 ground.material.color.set(P0.gt);
 if(env==='desert'||env==='heat'){for(let i=0;i<9;i++){const [x,z]=rp(1.8,3.6);addRock(x,z,.06+Math.random()*.18)}for(let i=0;i<3;i++){const d=new T.Mesh(new T.SphereGeometry(2.6,16,8),MS(0xc2ae84));const [x,z]=rp(6,7.5);d.position.set(x,-1.7,z);d.scale.set(1.6,1,1);envG.add(d)}}
 if(env==='urban'||env==='fire'){const cs=[0xb8a888,0x9e978a,0xc2b49a,0x8e8a84];for(let i=0;i<5;i++){const a=Math.PI+(i/4-.5)*2.6,r=2.7+Math.random()*.6;addBuilding(Math.cos(a)*r,Math.sin(a)*r,1.4+Math.random()*1.2,1.2+Math.random()*1.4,1.1,cs[i%4])}for(let i=0;i<10;i++){const [x,z]=rp(1.6,3);addRock(x,z,.04+Math.random()*.09,0x8e8a84)}}
 if(env==='road'||env==='fire'){const rd=new T.Mesh(new T.PlaneGeometry(1.7,9),MS(0x3b3a38,{roughness:.9}));rd.rotation.x=-Math.PI/2;rd.position.set(-2.1,.004,0);rd.receiveShadow=true;envG.add(rd);
  const v=addVehicle(-2.5,-.9,true);const cr=new T.Mesh(new T.CircleGeometry(.55,24),MS(0x2a241c));cr.rotation.x=-Math.PI/2;cr.position.set(-1.8,.006,1.8);envG.add(cr);addSmoke(-2.5,-.9,true);
  if(env==='fire'){fireL=new T.PointLight(0xff7a2a,1.6,5);fireL.position.set(-2.4,1.2,-.8);envG.add(fireL);for(let i=0;i<5;i++){const f=new T.Mesh(new T.ConeGeometry(.12+Math.random()*.1,.45+Math.random()*.3,7),(()=>{const m=new T.MeshBasicMaterial({color:i%2?0xff9a2e:0xffd34d,transparent:true,opacity:.85});m.userData.own=1;return m})());f.position.set(-2.9+Math.random()*.8,1.15,-1.2+Math.random()*.7);f.userData.flame=1;envG.add(f)}}}
 if(env==='mountain'){for(let i=0;i<4;i++){const a=Math.PI-1.2+i*.8,r=6.5+Math.random()*1.5,h=3+Math.random()*1.5,c=new T.Mesh(new T.ConeGeometry(2.4+Math.random(),h,7),MS(0x7d776d));c.position.set(Math.cos(a)*r,h/2-.4,Math.sin(a)*r);envG.add(c);const sn=new T.Mesh(new T.ConeGeometry(.75,.9,7),MS(0xf2f4f7));sn.position.set(c.position.x,h-.85,c.position.z);envG.add(sn)}for(let i=0;i<12;i++){const [x,z]=rp(1.8,3.6);addRock(x,z,.08+Math.random()*.25,0x7a746a)}}
 if(env==='woodland'||env==='chem'){for(let i=0;i<(env==='chem'?6:12);i++){const [x,z]=rp(1.9,3.8);addTree(x,z,1.1+Math.random()*1.2)}}
 if(env==='cold'){for(let i=0;i<5;i++){const p=new T.Mesh(new T.CircleGeometry(.25+Math.random()*.3,18),MS(0x4f5a60,{roughness:.15,metalness:.4}));p.rotation.x=-Math.PI/2;const [x,z]=rp(1,3);p.position.set(x,.005,z);envG.add(p)}
  const rm=new T.MeshBasicMaterial({color:0xcfd8de,transparent:true,opacity:.45});rm.userData.own=1;for(let i=0;i<70;i++){const d=new T.Mesh(new T.BoxGeometry(.004,.16,.004),rm);d.position.set((Math.random()-.5)*5,Math.random()*3,(Math.random()-.5)*5);envG.add(d);rain.push(d)}for(let i=0;i<5;i++){const [x,z]=rp(2.6,4.2);addTree(x,z,1.2+Math.random())}}
 if(env==='river'){const w=new T.Mesh(new T.PlaneGeometry(3.6,10),MS(0x3f6b7a,{roughness:.15,metalness:.35,transparent:true,opacity:.9}));w.rotation.x=-Math.PI/2;w.position.set(-3.2,.012,0);w.userData.water=1;envG.add(w);for(let i=0;i<14;i++){const r=new T.Mesh(new T.CylinderGeometry(.008,.01,.5+Math.random()*.4,4),MS(0x5f6e3a));r.position.set(-1.6-Math.random()*.25,.25,(Math.random()-.5)*6);envG.add(r)}}
 if(env==='chem'){const sg=new T.Mesh(new T.BoxGeometry(.5,.35,.02),MS(0xd8c63a));sg.position.set(-2,.75,1.6);sg.lookAt(0,.75,0);const pole=new T.Mesh(new T.CylinderGeometry(.02,.02,.75,6),MS(0x555555));pole.position.set(-2,.37,1.6);envG.add(sg,pole)}
 // cover for field care: sandbags (concrete blocks in built-up areas)
 const urb=env==='urban'||env==='fire';for(let r=0;r<2;r++)for(let i=0;i<5;i++){const b=new T.Mesh(urb?new T.BoxGeometry(.36,.2,.22):new T.SphereGeometry(.2,16,10),MS(new T.Color(urb?0x9b9790:0xa08f6a).offsetHSL(0,(Math.random()-.5)*.05,(Math.random()-.5)*.07).getHex(),urb?{}:{bumpMap:fabBump,bumpScale:.5}));if(!urb)b.scale.set(1.05,.48,.58);b.position.set(-1.35+(r?.02:0),.1+r*.19,-.75+i*.38+(r?.19:0));b.rotation.y=Math.PI/2;b.castShadow=true;coverG.add(b)}
 noPick(envG);noPick(coverG);lastMood=''}
function applyMood(st){const env=envOfK(st.k),P0=ENVP[env],sc=SC[st.k]||{},evac=st.phase==='TACEVAC',night=!!sc.night,cuf=st.phase==='CUF',key=env+st.phase+night;if(key===lastMood)return;lastMood=key;
 const bg=evac?0x15181a:night?0x0c1a0e:P0.bg;scene.background=new T.Color(bg);sky.visible=!evac;sky.material.uniforms.hor.value.set(bg);sky.material.uniforms.top.value.set(night?0x020804:new T.Color(bg).lerp(new T.Color(env==='cold'||env==='chem'?0x6c7680:0x5f8fc4),.55).getHex());sky.material.uniforms.glow.value=night||env==='cold'?0:env==='fire'?.25:.6;scene.fog=new T.Fog(scene.background,evac?3:P0.fog[0]-(cuf?.8:0),evac?9:P0.fog[1]-(cuf?1.5:0));
 hemi.color.set(night?0x7dff8c:0xe6edf7);hemi.groundColor.set(night?0x0a2a10:0x6f6247);hemi.intensity=night?.7:P0.hemi;sun.color.set(night?0x9bff9b:P0.sun[0]);sun.intensity=night?.55:P0.sun[1];
 envG.visible=!evac;coverG.visible=st.phase==='TFC';cabin.visible=evac;ground.visible=!evac;extras.visible=!evac;
 const nm={CUF:K('care under fire','الرعاية تحت النيران'),TFC:K('behind cover','خلف ساتر'),TACEVAC:K('evacuation aircraft','طائرة الإخلاء')}[st.phase];
 $('#tag3d').textContent=tr(st.sc.name)+(night?' · '+tr(K('night vision view','عرض الرؤية الليلية')):'')+(nm&&!tr(st.sc.name).toLowerCase().includes(tr(nm).toLowerCase())?' · '+tr(nm):'')}
// combat effects driven by the scene engine (window 'march-fx')
const trM=new T.MeshBasicMaterial({color:0xffc04d}),dM=new T.MeshStandardMaterial({color:0xb9a27a,transparent:true,opacity:.9,roughness:1});
for(let i=0;i<8;i++){const t=new T.Mesh(new T.BoxGeometry(.014,.014,.6),trM);t.visible=false;t.userData={v:new T.Vector3(),life:0};cufG.add(t);tracers.push(t)}
for(let i=0;i<40;i++){const d=new T.Mesh(new T.SphereGeometry(.025,5,4),dM);d.visible=false;d.userData={v:new T.Vector3(),life:0};cufG.add(d);dust.push(d)}
for(let i=0;i<3;i++){const f=new T.Mesh(new T.SphereGeometry(.07,6,5),new T.MeshBasicMaterial({color:0xfff2a8}));f.visible=false;f.userData={life:0};cufG.add(f);flashes.push(f)}
noPick(cufG);
function fireTracer(){const t=tracers.find(x=>!x.visible);if(!t)return;const side=Math.random()<.5?-1:1,from=P(side*(5+Math.random()*2),.5+Math.random()*.6,-4+Math.random()*8),to=P(-side*5,.3+Math.random()*.9,(Math.random()-.5)*3);
 t.position.copy(from);t.lookAt(to);t.userData.v.copy(to).sub(from).normalize().multiplyScalar(30);t.userData.life=.5;t.visible=true;const f=flashes.find(x=>!x.visible);if(f){f.position.copy(from);f.visible=true;f.userData.life=.07}}
function dustHit(){const a=Math.random()*Math.PI*2,r=.7+Math.random()*.9,x=Math.cos(a)*r,z=Math.sin(a)*r;let n=0;for(const d of dust){if(d.visible||n>=9)continue;n++;d.position.set(x,.02,z);d.userData.v.set((Math.random()-.5)*.9,1.2+Math.random()*1.4,(Math.random()-.5)*.9);d.userData.life=.9;d.scale.setScalar(.6+Math.random());d.visible=true}}
window.addEventListener('march-fx',e=>{if(!cv.offsetParent||!$('#vis3d').checked)return;const d=e.detail||{},st=S();if(!st||st.phase==='TACEVAC')return;
 if(d.type==='burst'){const n=d.near?3:1;for(let i=0;i<n;i++)setTimeout(fireTracer,i*90)}
 if(d.type==='impact')dustHit();
 if(d.type==='blast'){shake=d.far?.025:.07;const fl=$('#flash');if(fl&&!d.far){fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on')}if(!d.far)for(let i=0;i<3;i++)setTimeout(dustHit,i*60)}});
function envStep(dt,st,now){applyMood(st);
 for(const s of smoke){const u=s.userData;u.t=(u.t+dt*.07)%1;s.position.set(u.x+Math.sin(u.t*9+u.x)*.25*u.t+u.t*.8,1+u.t*3.2,u.z+u.t*.4);s.scale.setScalar(.5+u.t*2.2);s.material.opacity=.55*(1-u.t)}
 if(fireL)fireL.intensity=1.3+Math.sin(now*.023)*.3+Math.random()*.4;envG.children.forEach(o=>{if(o.userData.flame)o.scale.y=.8+Math.random()*.5;if(o.userData.water)o.material.color.setHSL(.54,.32,.34+Math.sin(now*.002)*.02)});
 for(const r of rain){r.position.y-=dt*7;r.position.x+=dt*.6;if(r.position.y<0){r.position.y=3;r.position.x=(Math.random()-.5)*5}}
 for(const t of tracers){if(!t.visible)continue;t.position.addScaledVector(t.userData.v,dt);if((t.userData.life-=dt)<=0)t.visible=false}
 for(const f of flashes){if(f.visible&&(f.userData.life-=dt)<=0)f.visible=false}
 for(const d of dust){if(!d.visible)continue;d.userData.v.y-=dt*4;d.position.addScaledVector(d.userData.v,dt);if(d.position.y<.01)d.userData.v.set(0,0,0);if((d.userData.life-=dt)<=0)d.visible=false}
 // camera shake: blasts, and rotor vibration in the aircraft
 let sx=0,sy=0;if(shake>0){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake=Math.max(0,shake-dt*.12)}if(st.phase==='TACEVAC'&&st.run){sx+=Math.sin(now*.09)*.003;sy+=Math.sin(now*.13)*.003;lampFlick(now)}
 if(sx||sy){cam.position.x+=sx;cam.position.y+=sy}}
function lampFlick(now){cabin.children.forEach(o=>{if(o.isPointLight)o.intensity=.5+.15*Math.sin(now*.033)})}

/* ---------------- animation ---------------- */
let last=performance.now(),acc=0,poolT={};
let hotUntil=0;const heat=()=>{hotUntil=performance.now()+1500};
function animate(now){
 requestAnimationFrame(animate);
 if(document.hidden||!cv.offsetParent||!$('#vis3d').checked){last=now;return}
 const st=S();if(!st)return;
 const easing=Math.abs(view.tr-view.r)+Math.abs(view.tth-view.th)+Math.abs(view.tph-view.ph)+view.c.distanceTo(view.tc)>.002,fps=(easing||now<hotUntil||shake>0||drag)?60:(st.run||st.lesson)?30:8;
 if(now-last<1000/fps-3)return;
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(built!==st.k+':'+st.id+(st.crushDone?':c':'')){build();poolT={}}
 drawIv();
 const dead=st.ph&&st.ph.dead;
 const v=M.vitals(),rr=+v[2][1]||16,hr=+v[0][1]||80;acc+=dt;
 // breathing
 const br=dead?1:1+.035*Math.sin(acc*Math.PI*2*rr/60)*(rr>30?1.4:1);torso.scale.y=br;carrier.scale.y=br;if(humMesh)humMesh.morphTargetInfluences[0]=br-1;
 carrier.visible=!humMesh&&!(SC[st.k]||{}).child&&!(st.node&&/^r_|^c_|^h_|^p_|^t_|^end|^dead/.test(st.node))&&!st.seal;
 if(extrasSig()!==xsig)buildExtras();
 
 // pallor
 const pale=M.bleeding()||M.shockActive()||M.tensionActive();MAT.skin.color.lerp(new T.Color(dead?0x8d9aa3:pale?0xb3a28e:0xb07a58),dt*.6);if(dead)eyes.forEach(e=>{e.scale.y=.2;e.visible=true});
 // bleeding
 const bl=Object.keys(woundPts.limbs).filter(l=>M.limbBleedingId(l)),bLimb=bl.length>0,bJunc=!!(st.f.junc&&!st.jctl&&st.press==null);
 for(const p of pools){const k=p.userData.key,on=k==='junc'?bJunc:bl.includes(k.slice(2));if(on)poolT[k]=(poolT[k]||0)+dt;p.scale.setScalar(Math.min(.34,.02+(poolT[k]||0)*.0075))}
 const src=bLimb?woundPts.limbs[bl[Math.floor(Math.random()*bl.length)]]:bJunc?woundPts.junc:null,beat=(acc*hr/60)%1;
 for(const d of spurts){const u=d.userData;if(u.life>0){u.life-=dt;u.v.y-=2.4*dt;d.position.addScaledVector(u.v,dt);if(d.position.y<.004)u.life=0;d.visible=u.life>0}
  else if(src&&beat<.18&&Math.random()<(bLimb?.5:.2)){u.life=.7;d.visible=true;d.position.copy(src);u.v.set((Math.random()-.5)*.35,(bLimb?.55:.18)+Math.random()*.3,(Math.random()-.5)*.35)}else d.visible=false}
 // camera easing
 view.r+= (view.tr-view.r)*Math.min(1,dt*6);view.th+=(view.tth-view.th)*Math.min(1,dt*6);view.ph+=(view.tph-view.ph)*Math.min(1,dt*6);view.c.lerp(view.tc,Math.min(1,dt*6));
 placeCam();envStep(dt,st,now);
 for(const r of rings){r.userData.t-=dt;r.material.opacity=Math.max(0,r.userData.t);r.scale.setScalar(1+(1-r.userData.t)*.8);if(r.userData.t<=0){fx.remove(r);rings.splice(rings.indexOf(r),1)}}
 caption();drawMon(dt);
 R.render(scene,cam);
}

/* ---------------- patient monitor ---------------- */
const mon=document.getElementById('mon'),mg=mon&&mon.getContext('2d');let sweep=0,ph1=0,ph2=0,last1=null,last2=null,monShown=-1;
function ecgAt(f){if(f<.08)return 0;if(f<.14)return .12*Math.sin((f-.08)/.06*Math.PI);if(f<.2)return 0;if(f<.22)return -.15;if(f<.25)return 1;if(f<.28)return -.3;if(f<.4)return 0;if(f<.52)return .25*Math.sin((f-.4)/.12*Math.PI);return 0}
function plethAt(f){if(f<.12)return .05;if(f<.3)return .05+.95*Math.sin((f-.12)/.18*Math.PI/2);if(f<.5)return 1-.55*((f-.3)/.2);if(f<.56)return .45+.12*Math.sin((f-.5)/.06*Math.PI);return .45*(1-(f-.56)/.44)+.05}
function capAt(f){if(f<.08)return .03;if(f<.16)return .03+.9*(f-.08)/.08;if(f<.5)return .93+.07*(f-.16)/.34;if(f<.56)return 1-.97*(f-.5)/.06;return .03}
let ph3=0,last3=null,alarmAt=0;const LIM={hr:[50,130],sbp:[90,999],spo2:[90,101],rr:[8,30],et:[25,50],temp:[35,99]};
const outL=(k,x)=>x!=null&&(x<LIM[k][0]||x>LIM[k][1]);
function drawMon(dt){if(!mg)return;const st=S();const lv=st&&st.ph?((st.mon||0)||(st.seen&&st.seen.spo2?1:0)):0;const W=320,H=90;
 if(lv!==monShown){monShown=lv;mon.hidden=!lv;if(lv){mg.setTransform(mon.width/W,0,0,mon.height/H,0,0);mg.fillStyle='#05080a';mg.fillRect(0,0,W,H);sweep=0;last1=last2=last3=null}}if(!lv)return;
 const capno=(M.tierLv&&M.tierLv()>=4)||!!(st.vo&&st.vo.et),v=(M.vit||M.phys)(),dead=st.ph&&st.ph.dead,hr=dead?0:v.hr,rr=dead?0:v.rr,et=dead?0:(v.et??35),wx=W,px=60*dt,full=lv>=2;
 const p1=ph1;ph1=(ph1+dt*hr/60)%1;ph2=(ph2+dt*hr/60)%1;ph3=(ph3+dt*Math.max(rr,0)/60)%1;
 const snd=(document.getElementById('monSnd')||{}).value||'off',live=st.run&&!document.hidden;
 if(snd==='pulse'&&live&&hr>0&&ph1<p1&&M.beep)M.beep(300+Math.max(0,Math.min(100,v.spo2)-60)*12,.045,.05);
 const al=full?['hr','sbp','spo2','rr',...(capno?['et']:[]),'temp'].filter(k=>outL(k,k==='hr'?hr:k==='et'?et:k==='rr'?rr:v[k])):(outL('spo2',v.spo2)||outL('hr',hr)?['spo2']:[]);
 if(snd!=='off'&&live&&(al.length||dead)&&performance.now()-alarmAt>2400&&M.beep){alarmAt=performance.now();const hi=dead||al.some(k=>k==='spo2'||k==='sbp');M.beep(hi?960:720,.12,.07);setTimeout(()=>M.beep(hi?960:720,.12,.07),180);if(hi)setTimeout(()=>M.beep(960,.12,.07),360)}
 mg.fillStyle='#05080a';mg.fillRect(sweep,0,14,H);
 const row=(y0,h,val,col,lastY)=>{const y=y0+h-val*h;mg.strokeStyle=col;mg.lineWidth=1.6;mg.beginPath();mg.moveTo(Math.max(0,sweep-px),lastY==null?y:lastY);mg.lineTo(sweep,y);mg.stroke();return y};
 if(full){const lanes=capno?[[.03,.31],[.38,.27],[.69,.27]]:[[.04,.44],[.54,.4]];
  last1=row(H*lanes[0][0],H*lanes[0][1],dead?0:ecgAt(ph1)*.85+.1,'#39e36a',last1);
  last2=row(H*lanes[1][0],H*lanes[1][1],dead||v.spo2<40?.05:plethAt(ph2),'#3ad3f0',last2);
  if(capno)last3=row(H*lanes[2][0],H*lanes[2][1],dead?.03:capAt(ph3)*Math.min(1,et/50),'#f2e14c',last3)}
 else last2=row(H*.1,H*.8,dead||v.spo2<40?.05:plethAt(ph2),'#3ad3f0',last2);
 sweep+=px;if(sweep>wx){sweep=0;last1=last2=last3=null}
 const blink=(Date.now()/450|0)%2;mg.textAlign='left';mg.font='bold 9px sans-serif';mg.fillStyle='#05080a';mg.fillRect(0,0,64,11);
 mg.fillStyle=al.length&&blink?'#ff4d5e':'#6f7a66';mg.fillText(al.length?'ALARM':full?(capno?'ECG · SpO2 · EtCO2':'ECG · SpO2'):'SpO2',3,9);
}

/* ---------------- camera: drag to rotate, pinch / wheel to zoom ---------------- */
const view={th:1.95,ph:1.2,r:2.2,c:P(0,.3,0),tth:1.95,tph:1.2,tr:2.2,tc:P(0,.3,0)};
function placeCam(){const sp=Math.sin(view.ph),r=view.r*Math.max(1,1.15/(cam.aspect||1));cam.position.set(view.c.x+r*sp*Math.sin(view.th),view.c.y+r*Math.cos(view.ph),view.c.z+r*sp*Math.cos(view.th));cam.lookAt(view.c)}
const VIEWS={all:[K('Whole body','الجسم كاملاً'),1.95,1.2,2.6,P(0,.26,-.2)],scene:[K('Everyone','الجميع'),3.14,.62,4.8,P(0,0,.45)],head:[K('Head','الرأس'),2.6,.5,.7,P(0,.16,.74)],chest:[K('Chest','الصدر'),2.9,.42,.85,P(0,.2,.42)],groin:[K('Groin','الأربية'),2.9,.5,.85,P(0,.15,-.05)],legs:[K('Legs','الساقان'),2.4,.72,1.35,P(0,.1,-.58)],right:[K('Right side','الجانب الأيمن'),-1.45,1.05,1.65,P(0,.12,-.1)],left:[K('Left side','الجانب الأيسر'),1.45,1.05,1.65,P(0,.12,-.1)]};
function setView(k){const v=VIEWS[k],s=body.scale.x;view.tth=v[1];view.tph=v[2];view.tr=v[3]*(s<1?.55+.45*s:1);view.tc.copy(v[4]).multiplyScalar(s).add(body.position)}
function renderViews(){$('#views').innerHTML=Object.entries(VIEWS).filter(([k])=>k!=='scene'||((S()&&S().others)||[]).length).map(([k,v])=>`<button data-v="${k}">${tr(v[0])}</button>`).join('')}
$('#views').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)});
const ptrs=new Map();let downAt=null,pinch0=0,moved=false;
['pointerdown','pointermove','wheel'].forEach(ev=>cv.addEventListener(ev,heat,{passive:true}));
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===1){downAt={x:e.clientX,y:e.clientY,t:performance.now()};moved=false}if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)}});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size===1){if(downAt&&Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)>7)moved=true;if(moved){view.tth-=dx*.008;view.tph=Math.max(.15,Math.min(1.5,view.tph-dy*.006))}}
 else if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0){view.tr=Math.max(.45,Math.min(3.2,view.tr*pinch0/d));pinch0=d}moved=true}});
const endPtr=e=>{const wasTap=ptrs.size===1&&downAt&&!moved&&performance.now()-downAt.t<600;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0;if(wasTap&&selected)useAt(selected,e.clientX,e.clientY);else if(wasTap&&!selected)feedback(K('Choose an item from the aid bag below, then tap the casualty — or drag it onto him.','اختر أداة من حقيبة الإسعاف أدناه، ثم اضغط على المصاب، أو اسحبها إليه.'),'info')};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId)});
cv.addEventListener('wheel',e=>{e.preventDefault();view.tr=Math.max(.45,Math.min(3.2,view.tr*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
new ResizeObserver(()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(cv);

/* ---------------- picking ---------------- */
const ray=new T.Raycaster(),ndc=new T.Vector2(),rings=[];
function pick(cx,cy){const r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);
 const hs=ray.intersectObjects(fig.children,false);let hit=hs.find(h=>h.object.userData.part);
 // with the body model, the visible surface decides the part; the matching capsule supplies the joint data
 const mh=humMesh&&hs.find(h=>h.object===humMesh);
 if(mh){const q=body.worldToLocal(mh.point.clone()),sg=humSeg[mh.face.a]%16;let w;
  if(sg===1)w={part:q.z<.68?'neck':'head'};else if(sg===0)w={part:q.z>.58&&Math.abs(q.x)<.075?'neck':q.z<.02?'pelvis':'torso'};
  else{const arm=sg<6,L=arm?sg<4:sg<8;w={part:'limb',limb:(arm?'arm':'leg')+(L?'L':'R'),seg:sg%2===0?'upper':'lower'}}
  const px=fig.children.filter(o=>o.isMesh&&o.userData.part);
  let pr=px.find(o=>{const u=o.userData;return u.part===w.part&&(!w.limb||u.limb===w.limb)&&(!w.seg||u.seg===w.seg)})||(w.limb&&px.find(o=>o.userData.part==='limb'&&o.userData.limb===w.limb));
  if(pr&&w.seg==='lower'&&w.limb.startsWith('arm')){const u=pr.userData,ab=u.b.clone().sub(u.a);if(q.clone().sub(u.a).dot(ab)/ab.lengthSq()>1.02){const hd=px.find(o=>o.userData.part==='hand'&&o.userData.limb===w.limb);if(hd)pr=hd}}
  if(pr)hit={object:pr,point:mh.point}}
 if(!hit)return null;
 const ud=hit.object.userData,p=body.worldToLocal(hit.point.clone()),o={part:ud.part,p:p.clone()};
 if(ud.part==='limb'){const a=ud.a,b=ud.b,ab=b.clone().sub(a);o.limb=ud.limb;o.seg=ud.seg;o.u=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()))}
 if(ud.part==='hand'){o.limb=ud.limb;o.seg='lower';o.u=1}
 if(ud.part==='torso'){o.side=p.x<0?'R':'L';o.region=p.z>.36?'chest':'abdomen';o.mid=Math.abs(p.x)<.045;
  for(const s of['R','L']){const lm=LM(s);for(const k in lm){if(Math.hypot(lm[k].x-p.x,lm[k].z-p.z)<.06){o.lm=k;o.lmSide=s}}}}
 if(ud.part==='pelvis'){o.side=p.x<0?'R':'L';o.groin=Math.abs(p.x)>.03;if(p.z<-.085){o.part='limb';o.limb=p.x<0?'legR':'legL';o.seg='upper';o.u=.03}}
 if(ud.part==='head'&&p.y>.2&&Math.abs(p.x)<.035&&p.z>.74&&p.z<.8)o.nose=1;
 const ring=new T.Mesh(new T.RingGeometry(.025,.035,24),new T.MeshBasicMaterial({color:0xf0b44c,transparent:true,depthTest:false}));ring.position.copy(p).add(hit.face?hit.face.normal.clone().multiplyScalar(.004):P(0,.004,0));ring.lookAt(cam.position);ring.userData.t=1;ring.renderOrder=11;fx.add(ring);rings.push(ring);
 return o}

/* ---------------- feedback ---------------- */
let fbT=0;
function feedback(msg,kind,say){const el=$('#capFb');el.hidden=false;el.className='fb'+(kind?' '+kind:'');el.textContent=tr(msg);clearTimeout(fbT);fbT=setTimeout(()=>el.hidden=true,kind==='bad'?6000:4000);if(say)M.speak(msg,0)}
let capLast='';
// quick answers on the 3D view (phones/tablets): mirror the console pads so the casualty, prompt, answers and kit share one screen
let qpSig='';function syncQP(){const src=[...document.querySelectorAll('#pads .pad')],box=$('#capPads');if(!box)return;
 const lab=b=>[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(),sig=src.map(b=>lab(b)+(b.className)).join('|');if(sig===qpSig)return;qpSig=sig;
 box.innerHTML=src.length&&src.length<=6?src.map((b,i)=>`<button type="button" class="qpad${b.classList.contains('crit')?' crit':''}" data-qi="${i}"><kbd>${i+1}</kbd>${M.esc(lab(b))}</button>`).join(''):''}
// phones: when a case starts, bring the casualty to the top of the screen (header out of the way)
let runScrolled=null;$('#run').addEventListener('click',()=>{const was=!!(S()&&S().run);setTimeout(()=>{const st=S();if(was||!st||!st.run||runScrolled===st.id||innerWidth>900)return;runScrolled=st.id;const r=$('.stage').getBoundingClientRect();if(Math.abs(r.top-8)>40)window.scrollBy({top:r.top-8,behavior:'smooth'})},450)},true);
$('#capPads').addEventListener('click',e=>{const q=e.target.closest('.qpad');if(!q)return;const b=document.querySelectorAll('#pads .pad')[+q.dataset.qi];if(b)b.click()});

function caption(){syncQP();const st=S(),n=M.N[st.node];const t=st.pend?tr(st.pend.t)+' '+tr(K('Affirm or negative?','مؤكد أم سلبي؟')):tr(n.sp||n.p);if(t!==capLast){capLast=t;$('#capQ').textContent=t}}

/* ---------------- engine bridge ---------------- */
const cur=()=>M.N[S().node];
const optK=kw=>cur().o.find(o=>o.k[0]===kw);
function ensureRun(){if(!S().run)M.start(true)}
function doOpt(kw){const o=optK(kw);if(!o)return false;M.clearPend();ensureRun();let t=null;if(o.rb){t=o.rb();M.log('VA',t);M.speak(t,1)}const before=S().node;M.commit(o);if(S().node===before&&o.block)return false;feedback(t||[`${o.k[0]} — done.`,`${o.k[1]} — تم.`],'',false);return true}
function chain(list){for(const kw of list){if(!doOpt(kw))return false}return true}
const sec=()=>cur().sec;
function wrong(id,msg){M.flag(id);feedback(msg,id==='WRONG_SITE'?'bad':'info',true);return false}
const TOOL_SEC={binder:'C',cwmp:'P',ketamine:'P',cefadroxil:'P',ceftriaxone:'P',eviscover:'P',fluids:'P',splint:'P',eyeshield:'H',oxygen:'E',ecg:'E',tq:'M',gauze:'M',dressing:'M',npa:'A',suction:'A',recovery:'A',cric:'A',seal:'R',nvseal:'R',needle:'R',ivio:'C',txa:'C',blood:'C',calcium:'C',blanket:'H'};let curTool='';
function notNow(msg){if(TOOL_SEC[curTool]&&(TOOL_SEC[curTool]===sec()||(TOOL_SEC[curTool]==='M'&&sec()==='CUF')))return wrong('OUT_OF_ORDER',K('Not yet — answer the question on screen first.','ليس بعد — أجب عن السؤال المعروض أولاً.'));return wrong('OUT_OF_ORDER',[`${msg?msg[0]+' ':''}Not this step — you are on ${STEP[sec()][0]}.`,`${msg?msg[1]+' ':''}ليست هذه الخطوة — أنت الآن في ${STEP[sec()][1]}.`])}
function ok(msg){feedback(msg,'',false);return true}
function setVis(fn){const st=S();st.vis=st.vis||{tq:[],ndc:[]};fn(st.vis)}
function seen(keys,msg){const st=S();st.seen=st.seen||{};keys.forEach(k=>st.seen[k]=1);M.renderLive();feedback(msg,'',true);return true}
const V=()=>{const v=M.vitals();return {hr:v[0][1],sp:v[1][1],rr:v[2][1],rad:v[3][1],ment:v[4][1]}};

/* ---------------- what each item does ---------------- */
const ACT={
 tq(h){const st=S(),sc=SC[st.k]||{},n=st.node,LL=LBS(sc),ids=M.limbs().map(l=>l.id),bl=M.bleedingLimbs().map(l=>l.id),nm=id=>LIMBNAME[id]||K(id,id);
  if(h.part!=='limb'&&h.part!=='hand')return wrong('WRONG_SITE',K('Tourniquets go on an arm or a leg.','توضع العاصبة على الذراع أو الساق.'));
  if(!ids.length&&n!=='m_repos')return wrong('WRONG_TOOL',sc.junc?K('Groin bleeding cannot take a limb tourniquet: pack it with hemostatic gauze.','نزيف الأربية لا تصلح له عاصبة طرف: احشُه بشاش مرقئ.'):K('There is no limb bleeding that needs a tourniquet.','لا يوجد نزيف طرفي يحتاج إلى عاصبة.'));
  let need=null;if(n==='m_fix'||n==='m_repos'){const q=M.nextUnre();need=q&&q.limb}if(n==='m_rebleed')need=st.failQ&&st.failQ.limb;
  if(need){if(h.limb!==need)return wrong('WRONG_SITE',[`Wrong limb — this is about the ${nm(need)[0]}.`,`طرف خاطئ — المقصود ${nm(need)[1]}.`])}
  else{if(!ids.includes(h.limb))return wrong('WRONG_SITE',[`Wrong limb — the bleeding is from the ${ids.map(x=>nm(x)[0]).join(' and ')}.`,`طرف خاطئ — النزيف من ${ids.map(x=>nm(x)[1]).join(' و')}.`]);
   if(!bl.includes(h.limb))return wrong('WRONG_SITE',bl.length?[`That limb is already controlled — next, the ${nm(bl[0])[0]}.`,`هذا الطرف تحت السيطرة — التالي ${nm(bl[0])[1]}.`]:K('Every bleeding limb already has a tourniquet.','كل طرف نازف عليه عاصبة بالفعل.'))}
  const e=LL.find(x=>x.limb===h.limb)||{},pos=limbPos(h.seg,h.u),cuf=/^cuf_/.test(n);
  const wpos=e.amp?limbPos(e.amp.seg,e.amp.u):e.wound?limbPos(e.wound.seg,e.wound.u):2;
  if(cuf&&!(h.seg==='upper'&&h.u<=.45))return wrong('WRONG_SITE',K('Under fire, put it high and tight — as high on the limb as you can.','تحت النيران ضعها عالية ومشدودة — في أعلى الطرف قدر الإمكان.'));
  if(!cuf&&n!=='m_repos'&&pos>=wpos-.03)return wrong('WRONG_SITE',K('Place it above the wound, not on or below it.','ضعها فوق الجرح، لا عليه ولا تحته.'));
  if(n==='m_fix'||n==='m_rebleed'){const i0=st.tqs.findIndex(q=>q.limb===h.limb);if(i0>=0){const first=tqVis(i0,st.tqs[i0]);if(pos>limbPos(first.seg,first.u)+.06)return wrong('WRONG_SITE',K('Put the second tourniquet side by side, just above the first.','ضع العاصبة الثانية بجانب الأولى وفوقها مباشرة.'))}}
  const spot={limb:h.limb,seg:h.seg,u:h.u};
  const place=kw=>{const i=st.tqs.length;st.tqLimbHint=h.limb;if(doOpt(kw||(n==='m_fix'?'Second':'On'))){setVis(v=>{v.tq[i]=spot});return true}st.tqLimbHint=null;return false};
  if(n==='cuf_start'||n==='cuf_chk')return chain(['Bleeding'])&&place();
  if(n==='cuf_tq'||n==='cuf_tq2'||n==='m_limb'||n==='m_fix')return place();
  if(n==='m_rebleed')return place('Second');
  if(n==='tfc_start'){if(M.nextUnre())return wrong('OUT_OF_ORDER',K('A tourniquet is already on — reassess it first (hand on the tourniquet).','العاصبة مركّبة — أعد تقييمها أولاً (اليد على العاصبة).'));if(bl.length)return chain(['Limb'])&&place();return notNow()}
  if(n==='m_reass')return chain(['Bleeding'])&&place('Second');
  if(n==='m_repos'){const q=M.nextUnre();const i=st.tqs.indexOf(q);if(doOpt('Repositioned')){setVis(v=>{v.tq[i]=spot});return true}return false}
  return notNow(K('Tourniquets belong to M.','العاصبات من خطوة M.'))},
 gauze(h){const st=S(),sc=SC[st.k]||{},n=st.node;
  if(M.bleedingLimbs().length&&(h.part==='limb'||h.part==='hand'))return wrong('WRONG_TOOL',K('Limb bleeding: use a tourniquet first.','نزيف الطرف: استخدم العاصبة أولاً.'));
  if(st.f.dressBleed&&!sc.junc&&!sc.neck&&!sc.axilla)return wrong('WRONG_TOOL',K('This bleeding needs a pressure dressing, not packing.','هذا النزيف يحتاج إلى ضماد ضاغط، لا حشو.'));
  if(!sc.junc&&!sc.neck&&!sc.axilla)return wrong('WRONG_TOOL',K('There is no junctional wound to pack.','لا يوجد جرح وصلي لحشوه.'));
  if(sc.neck){if(h.part!=='neck')return wrong('WRONG_SITE',K('Pack the neck wound.','احشُ جرح الرقبة.'))}
  else if(sc.axilla){if(!((h.part==='limb'&&h.limb==='armR'&&h.seg==='upper'&&h.u<.3)||(h.part==='torso'&&h.side==='R')))return wrong('WRONG_SITE',K('Pack the wound high in the right armpit.','احشُ الجرح في أعلى الإبط الأيمن.'))}
  else if(h.part!=='pelvis'||!h.groin||h.side!==sc.junc)return wrong('WRONG_SITE',[`Pack the wound in the ${SIDE[sc.junc][0]} groin.`,`احشُ الجرح في الأربية ${sc.junc==='R'?'اليمنى':'اليسرى'}.`]);
  if(n==='tfc_start')return chain(['Junctional','Packed'])&&ok(K('Packed. Now hold firm pressure for 3 minutes.','حُشي. اضغط بقوة 3 دقائق الآن.'));
  if(n==='m_junc')return doOpt('Packed')&&ok(K('Packed. Now hold firm pressure for 3 minutes.','حُشي. اضغط بقوة 3 دقائق الآن.'));
  if(n==='m_jchk')return chain(['Bleeding','Packed']);
  return notNow(K('Packing belongs to M.','الحشو من خطوة M.'))},
 dressing(h){const st=S(),sc=SC[st.k]||{},n=st.node;
  if(n==='h_pen'){if(h.part!=='head')return wrong('WRONG_SITE',K('Cover the head wound.','غطِّ جرح الرأس.'));return doOpt('Dressed')}
  if(n==='p_wounds')return doOpt('Dressed');
  if(n==='m_conv'||n==='m_conv_do'){{const q=st.tqs.find(q=>!q.conv);if((h.part!=='limb'&&h.part!=='hand')||(q&&q.limb&&h.limb!==q.limb))return wrong('WRONG_SITE',K('Dress the wound under the tourniquet.','ضمّد الجرح الذي تحت العاصبة.'))}return n==='m_conv'?chain(['Convert'])&&(S().node==='m_conv_do'?doOpt('Converted'):false):doOpt('Converted')}
  if(n==='m_jchk'&&sc.axilla)return doOpt('Controlled');
  if(n==='tfc_start'&&st.f.dressBleed){const want=sc.scalp?'head':'hand';if(!(h.part===want||(want==='hand'&&h.part==='limb'&&h.limb==='armR'&&h.seg==='lower')))return wrong('WRONG_SITE',sc.scalp?K('Dress the scalp wound.','ضمّد جرح فروة الرأس.'):K('Dress the bitten right hand.','ضمّد اليد اليمنى المعضوضة.'));return chain(['Dressing'])}
  if(n==='m_jchk'&&sc.neck){if(h.part!=='neck')return wrong('WRONG_SITE',K('Dress over the neck packing.','ضمّد فوق حشو الرقبة.'));return doOpt('Controlled')}
  if(n==='m_jchk'&&sc.junc){if(h.part!=='pelvis')return wrong('WRONG_SITE',K('Dress over the groin packing.','ضمّد فوق حشو الأربية.'));return doOpt('Controlled')}
  return notNow(K('A pressure dressing is for converting a tourniquet or covering packing.','الضماد الضاغط لتحويل العاصبة أو لتغطية الحشو.'))},
 hand(h){const st=S(),sc=SC[st.k]||{},n=st.node,v=V();
  if(n==='m_rebleed'&&(h.part==='limb'||h.part==='hand')&&st.failQ&&h.limb===st.failQ.limb)return doOpt('Tightened');
  if(n==='m_press'&&(h.part==='pelvis'||(sc.neck&&h.part==='neck')||(sc.axilla&&(h.part==='limb'||h.part==='torso')))){if(st.t-st.press>=180)return doOpt('Released');return ok([`Holding pressure — ${M.fmt(180-(st.t-st.press))} to go.`,`تضغط — متبقٍ ${M.fmt(180-(st.t-st.press))}.`])}
  if(n==='r_back'&&h.part==='torso'){setVis(x=>x.roll=1);if(st.f.exit)return ok(K('Log-rolled: an exit wound below the right shoulder blade, bubbling. Seal it.','قُلب ككتلة: مخرج تحت لوح الكتف الأيمن مع فقاعات. أغلقه.'));return doOpt('None')&&ok(K('Log-rolled: back and armpits clear.','قُلب ككتلة: الظهر والإبطان سليمان.'))}
  if(h.part==='torso'&&st.f.flail&&h.side===sc.flail&&h.region==='chest')return ok(K('A segment of the left chest moves in as he breathes in; crackling under your fingers.','جزء من الجهة اليسرى من الصدر ينخفض مع الشهيق؛ مع طقطقة تحت أصابعك.'));
  if(h.part==='neck'&&sc.neck&&!st.jctl&&st.press==null)return ok(K('Blood welling from the neck wound; the swelling is getting bigger.','دم يتدفق من جرح الرقبة؛ والتورم يكبر.'));
  if(n==='r_burp'&&h.part==='torso'&&h.region==='chest'){setVis(x=>x.burp=1);return ok(K('Seal burped. Is he better? Say improved, or no change.','نُفّست اللاصقة. هل تحسّن؟ قل: تحسّن، أو لا تغيير.'))}
  if(h.part==='head'||h.part==='neck')return seen(['mental'],[`Responsiveness: ${tr0(v.ment,0)}.`,`الاستجابة: ${tr0(v.ment,1)}.`]);
  if(h.part==='hand'||(h.part==='limb'&&h.limb.startsWith('arm')&&h.seg==='lower')){const tq=st.tqs.some((q,i)=>!q.conv&&tqVis(i,q).limb===h.limb);if(tq)return seen([],K('Below the tourniquet: no distal pulse, no bleeding.','تحت العاصبة: لا نبض طرفي ولا نزيف.'));return seen(['radial','hr'],[`Radial pulse: ${tr0(v.rad,0)}, about ${v.hr} a minute.`,`النبض الكعبري: ${tr0(v.rad,1)}، نحو ${v.hr} في الدقيقة.`])}
  if(h.part==='limb'){const i=st.tqs.findIndex((q,i)=>!q.conv&&tqVis(i,q).limb===h.limb);if(i>=0)return seen([],K('Tourniquet tight, no bleeding below it, distal pulse absent.','العاصبة مشدودة، لا نزيف تحتها، والنبض الطرفي غائب.'));if(M.limbBleedingId(h.limb))return ok(K('Bright red blood pumping from the wound.','دم أحمر قانٍ يندفع من الجرح.'));return ok(K('No bleeding here.','لا نزيف هنا.'))}
  if(h.part==='torso')return seen(['rr'],[`Breathing ${v.rr} a minute${v.rr>30?', fast and laboured':''}.`,`التنفس ${v.rr} في الدقيقة${v.rr>30?'، سريع ومجهد':''}.`]);
  if(h.part==='pelvis')return ok(sc.junc&&h.side===sc.junc&&!st.jctl&&st.press==null?K('Heavy bleeding from the groin wound.','نزيف غزير من جرح الأربية.'):K('No bleeding here.','لا نزيف هنا.'));
  return false},
 pulseox(h){if(h.part!=='hand'&&!(h.part==='limb'&&h.limb.startsWith('arm')))return wrong('WRONG_SITE',K('Clip the pulse oximeter on a finger.','ضع مقياس التأكسج على إصبع.'));if(S().node==='p_mon')return doOpt('Monitor on');const v=V();return seen(['spo2','hr'],[`Oxygen ${v.sp}, heart rate ${v.hr}.`,`الأكسجين ${v.sp}، والنبض ${v.hr}.`])},
 steth(h){const st=S(),sc=SC[st.k]||{};if(h.part!=='torso'||h.region!=='chest')return wrong('WRONG_SITE',K('Listen on the chest.','استمع على الصدر.'));const v=V();
  const cs=sc.chest||sc.ptx||'R';if(st.arrest&&!st.rosc)return seen(['rr'],K('No breath sounds. Not breathing.','لا أصوات تنفس. لا يتنفس.'));
  const msg=M.tensionActive()?[`Breath sounds absent on the ${SIDE[cs][0]}, ${v.rr} a minute.`,`أصوات التنفس غائبة في الجهة ${SIDE[cs][1]}، ${v.rr} في الدقيقة.`]:st.f.blastLung?[`Crackles on both sides, ${v.rr} a minute.`,`خراخر في الجهتين، ${v.rr} في الدقيقة.`]:st.f.flail?[`Reduced on the left, ${v.rr} a minute, shallow.`,`منخفضة في الجهة اليسرى، ${v.rr} في الدقيقة، سطحي.`]:sc.chest&&!st.seal?[`Reduced on the ${SIDE[sc.chest][0]}; wound sucking air.`,`منخفضة في الجهة ${SIDE[sc.chest][1]}؛ والجرح يمتص الهواء.`]:[`Equal on both sides, ${v.rr} a minute.`,`متساوية في الجهتين، ${v.rr} في الدقيقة.`];
  return seen(['rr'],msg)},
 torch(h){const st=S();if(h.part==='head'&&st.f.herniation)return seen(['mental'],K('Left pupil large and fixed; right pupil reacts. Unconscious.','الحدقة اليسرى كبيرة وثابتة؛ واليمنى تستجيب. فاقد الوعي.'));if(h.part==='head'&&st.f.eye===2)return ok(K('Both eyes full of debris; he cannot see the light.','العينان مملوءتان بالشظايا؛ لا يرى الضوء.'));if(h.part!=='head')return wrong('WRONG_SITE',K('Shine the torch in the eyes.','وجّه المصباح إلى العينين.'));return seen(['mental'],st.f.tbi?K('Pupils equal, sluggish. Drowsy — possible head injury.','الحدقتان متساويتان، بطيئتا الاستجابة. نعسان — احتمال إصابة رأس.'):K('Pupils equal and reactive.','الحدقتان متساويتان وتستجيبان.'))},
 npa(h){const st=S(),n=st.node;if(h.part!=='head')return wrong('WRONG_SITE',K('The NPA goes in the nostril.','الأنبوب الأنفي يوضع في فتحة الأنف.'));
  if(st.f.airway==='talking')return wrong('WRONG_TOOL',K('He is talking — his airway is open, no NPA needed.','إنه يتكلم — مجرى الهواء مفتوح، لا حاجة لأنبوب أنفي.'));
  if(['protect','facial','burn','neck'].includes(st.f.airway))return wrong('WRONG_TOOL',st.f.airway==='protect'||st.f.airway==='facial'?K('He is conscious with facial injuries — let him sit up and protect his own airway; no NPA.','إنه واعٍ مع إصابات في الوجه — دعه يجلس ويحمي مجرى هوائه بنفسه؛ لا أنبوب أنفي.'):K('He is conscious — an NPA will not fix this obstruction.','إنه واعٍ — الأنبوب الأنفي لن يعالج هذا الانسداد.'));
  if(n==='a_start'){chain(['Unresponsive']);setVis(v=>v.npa=1);return ok(K('NPA in. Since 2024 the recovery position is the main step; the NPA is kept for breathing support. Is he breathing?','الأنبوب الأنفي مركّب. منذ 2024 وضعية الإفاقة هي الخطوة الأساسية؛ والأنبوب الأنفي لدعم التنفس. هل يتنفس؟'))}
  if(n==='a_unc'||n==='a_rec'){setVis(v=>v.npa=1);return ok(K('NPA in. Since 2024 the recovery position is the main step; the NPA is kept for breathing support.','الأنبوب الأنفي مركّب. منذ 2024 وضعية الإفاقة هي الخطوة الأساسية؛ والأنبوب الأنفي لدعم التنفس.'))}
  return notNow(K('The NPA belongs to A.','الأنبوب الأنفي من خطوة A.'))},
 recovery(h){const st=S(),n=st.node;if(n==='a_rec')return doOpt('Done');if(n==='a_vomit')return doOpt('Cleared');if(n==='a_unc'&&st.f.vomit&&st.suct==null)return chain(['Vomit','Cleared']);if(n==='r_flail')return doOpt('Done');if(n==='a_unc')return chain(['Breathing','Done']);return notNow()},
 cric(h){const st=S(),n=st.node;if(h.part!=='neck')return wrong('WRONG_SITE',K('Surgical airway: front of the neck.','مجرى الهواء الجراحي: مقدمة الرقبة.'));if(n==='a_cons'){chain(['Obstructed']);if(S().node!=='a_surg')return false}if(S().node==='a_surg'){if(doOpt('Secured')){setVis(v=>v.cric=1);return true}return false}if(n==='a_unc')return wrong('OUT_OF_ORDER',K('Only if the airway is obstructed — say obstructed first.','فقط إذا كان مجرى الهواء مسدوداً — قل "مسدود" أولاً.'));return wrong('WRONG_TOOL',K('This casualty does not need a surgical airway.','هذا المصاب لا يحتاج إلى مجرى هواء جراحي.'))},
 suction(h){const st=S(),n=st.node;if(h.part&&h.part!=='head')return wrong('WRONG_SITE',K('Suction the mouth.','اشفط الفم.'));
  if(n==='a_vomit')return doOpt('Cleared');if(n==='a_unc'&&st.f.vomit&&st.suct==null)return chain(['Vomit','Cleared']);
  if(n==='a_start'&&['protect','facial','burn','neck'].includes(st.f.airway)){if(!chain(['Compromised']))return false}
  if(S().node==='a_cons'){st.suct=st.t;return ok(st.f.obstructs?(st.f.airway==='facial'?K('Suctioned. Blood keeps filling the mouth; still gurgling, oxygen falling.','شُفط. الدم يملأ الفم باستمرار؛ لا تزال القرقرة، والأكسجين ينخفض.'):K('Suctioned. Stridor is getting louder; voice almost gone.','شُفط. الصرير يزداد؛ والصوت يكاد يختفي.')):K('Suctioned. Sitting forward, he breathes easily and spits the rest.','شُفط. وهو جالس إلى الأمام، يتنفس بسهولة ويبصق الباقي.'))}
  return notNow(K('Suction belongs to A.','الشفط من خطوة A.'))},
 seal(h,nv){const st=S(),sc=SC[st.k]||{},n=st.node,kw=nv?'Non-vented':'Sealed';
  if(!sc.chest)return wrong('WRONG_TOOL',K('There is no open chest wound to seal.','لا يوجد جرح صدري مفتوح لإغلاقه.'));
  if(h.part!=='torso'||h.region!=='chest'||h.side!==sc.chest)return wrong('WRONG_SITE',[`Seal the wound on the ${SIDE[sc.chest][0]} chest.`,`أغلق الجرح في الجهة ${SIDE[sc.chest][1]} من الصدر.`]);
  if(n==='r_back')return st.f.exit?doOpt('Second wound'):wrong('WRONG_TOOL',K('There is no second wound — the back is clear.','لا يوجد جرح ثانٍ — الظهر سليم.'));
  if(n==='r_start')return chain(['Wound',kw]);if(n==='r_seal')return doOpt(kw);
  if(/^(m_|a_|tfc|cuf)/.test(n))return notNow(K('Chest seals belong to R.','لاصقات الصدر من خطوة R.'));return ok(K('The seal is already on.','اللاصقة موضوعة بالفعل.'))},
 needle(h){const st=S(),sc=SC[st.k]||{},n=st.node;
  if(h.part!=='torso'||h.region!=='chest')return wrong('WRONG_SITE',K('Needle decompression is on the chest wall.','تخفيف الضغط بالإبرة على جدار الصدر.'));
  if(!h.lm){return wrong('WRONG_SITE',h.mid?K('Never medial to the nipple line. Use the 2nd space mid-clavicular, or the 5th space anterior axillary line.','لا تُدخلها إنسياً لخط الحلمة. استخدم المسافة الثانية على خط منتصف الترقوة، أو الخامسة على الخط الإبطي الأمامي.'):K('Use the 2nd space mid-clavicular line, or the 5th space anterior axillary line.','استخدم المسافة الثانية على خط منتصف الترقوة، أو الخامسة على الخط الإبطي الأمامي.'))}
  const cs=sc.chest||sc.ptx,need=cs&&st.f.arrest&&st.ndc===1?(cs==='R'?'L':'R'):cs;
  if(need&&h.lmSide!==need)return wrong('WRONG_SITE',st.f.arrest&&st.ndc===1?[`Traumatic arrest: now the other side — the ${SIDE[need][0]} chest.`,`توقف رضحي: الآن الجهة الأخرى — الجهة ${SIDE[need][1]} من الصدر.`]:[`Wrong side — decompress the ${SIDE[need][0]} chest, where the injury is.`,`جهة خاطئة — خفّف الضغط في الجهة ${SIDE[need][1]} حيث الإصابة.`]);
  const spot={side:h.lmSide,lm:h.lm},put=()=>{const i=S().ndc;if(doOpt('Decompressed')){setVis(v=>{v.ndc[i]=spot});return true}return false};
  if(n==='r_ndc')return put();
  if(n==='r_tension'){chain(['Signs']);if(S().node==='r_burp')return wrong('OUT_OF_ORDER',K('Burp or remove the seal first — use the hand on the seal.','نفّس اللاصقة أو أزلها أولاً — باليد على اللاصقة.'));return put()}
  if(n==='r_burp')return chain(['Skip'])&&put();
  if(n==='r_nchk')return chain(['No change'])&&put();
  return notNow(K('Needle decompression belongs to R.','تخفيف الضغط بالإبرة من خطوة R.'))},
 ivio(h){const st=S(),n=st.node;let ac=null;
  if(h.part==='torso'&&h.mid&&h.region==='chest')ac={type:'io'};else if((h.part==='limb'&&h.limb.startsWith('arm')&&h.seg==='lower')||h.part==='hand')ac={type:'iv',limb:h.limb};
  else return wrong('WRONG_SITE',K('IV in the forearm or hand, or IO in the sternum.','الخط الوريدي في الساعد أو اليد، أو داخل العظم في القص.'));
  if(st.tqs.some((q,i)=>!q.conv&&tqVis(i,q).limb===h.limb))return wrong('WRONG_SITE',K('Not below a tourniquet — use the other arm.','ليس تحت العاصبة — استخدم الذراع الأخرى.'));
  const put=()=>{if(doOpt('Access')){setVis(v=>v.access=ac);return true}return false};
  if(n==='c_crush'){setVis(v=>v.access=ac);return ok(K('Access in. Now start the fluids before the slab is lifted.','الخط مركّب. ابدأ السوائل الآن قبل رفع اللوح.'))}
  if(n==='c_access'||n==='p_access')return put();if(n==='c_txaq')return chain(['Indicated'])&&put();
  if(n==='c_start')return wrong('OUT_OF_ORDER',K('Decide first: shock, or no shock?','قرّر أولاً: صدمة أم لا صدمة؟'));
  return notNow(K('IV/IO access belongs to C.','الخط الوريدي من خطوة C.'))},
 txa(){const st=S(),n=st.node;if(n==='c_txaq'){chain(['Indicated']);return wrong('OUT_OF_ORDER',K('Get IV or IO access first.','ركّب خطاً وريدياً أو داخل العظم أولاً.'))}if(n==='c_txa')return doOpt(st.f.child?'Three hundred':'Given');if(st.access==null)return notNow(K('TXA needs IV/IO access, in C.','حمض الترانيكساميك يحتاج إلى خط، في خطوة C.'));return notNow()},
 blood(){const st=S(),n=st.node;if(st.f.noBlood&&(n==='c_blood'||n==='t_blood'))return doOpt('Plasma');if(n==='c_blood'||n==='t_blood')return doOpt('Unit started');if(n==='c_txa')return wrong('OUT_OF_ORDER',K('TXA first, then blood.','حمض الترانيكساميك أولاً، ثم الدم.'));if(!st.f.shock&&/^c_/.test(n))return wrong('WRONG_TOOL',K('No signs of shock — blood is not needed.','لا علامات صدمة — لا حاجة إلى الدم.'));return notNow(K('Blood belongs to C.','الدم من خطوة C.'))},
 calcium(){const n=S().node;if(n==='c_ca')return doOpt('Given');return notNow(K('Calcium comes after the first unit of blood.','الكالسيوم بعد وحدة الدم الأولى.'))},
 blanket(){const n=S().node;if(S().f.heat&&n==='h_start')return wrong('WRONG_TOOL',K('He is overheating — strip his gear and cool him instead. Say: cooling.','حرارته مرتفعة — انزع معداته وبرّده بدلاً من ذلك. قل: تبريد.'));if(S().phase==='TACEVAC'&&S().hypo!=null)return ok(K('Still wrapped. Keep him warm in flight.','لا يزال مغطى. أبقِه دافئاً أثناء النقل.'));if(n==='h_start')return doOpt('Wrapped');if(S().hypo!=null)return ok(K('Already wrapped.','مغطى بالفعل.'));return notNow(K('Hypothermia prevention is H.','الوقاية من انخفاض الحرارة في خطوة H.'))},
 card(){if(S().free&&S().node==='free'){const r=M.freeRun('card');if(r)feedback(r,'info');return true}M.readback();return true},
 binder(h){const n=S().node;if(h.part&&h.part!=='pelvis'&&!(h.part==='torso'&&h.region==='abdomen'))return wrong('WRONG_SITE',K('The binder goes around the hips, over the greater trochanters.','يوضع الحزام حول الوركين فوق المدور الكبير.'));if(n==='c_pelvis')return doOpt('Binder');if(S().binder!=null)return ok(K('The binder is already on.','الحزام مركّب بالفعل.'));return notNow(K('The pelvic binder is part of C.','حزام الحوض جزء من خطوة C.'))},
 splint(h){const n=S().node;if(h.part&&h.part!=='limb')return wrong('WRONG_SITE',K('Splints go on a limb.','الجبيرة توضع على طرف.'));if(n==='p_splint')return doOpt('Splinted');return notNow()},
 eyeshield(h){const st=S(),n=st.node;if(!st.f.eye)return wrong('WRONG_TOOL',K('There is no eye injury.','لا توجد إصابة في العين.'));if(h.part&&h.part!=='head')return wrong('WRONG_SITE',K('The shield goes over the injured eye.','الواقي يوضع فوق العين المصابة.'));if(n==='h_eye')return doOpt('Shielded');return notNow(K('The eye is checked after the head injury question.','تُفحص العين بعد سؤال إصابة الرأس.'))},
 eviscover(h){const st=S(),n=st.node;if(!st.f.evis)return wrong('WRONG_TOOL',K('There is no evisceration.','لا يوجد خروج للأحشاء.'));if(h.part&&!(h.part==='torso'&&h.region==='abdomen'))return wrong('WRONG_SITE',K('Cover the bowel on the abdomen.','غطِّ الأمعاء على البطن.'));if(n==='p_evis')return doOpt('Covered');return notNow()},
 fluids(){const st=S(),n=st.node;
  if(n==='h_tbi')return doOpt('Herniation');if(n==='c_crush')return st.access||st.vis&&st.vis.access?doOpt('Fluids running'):wrong('OUT_OF_ORDER',K('Place IV or IO access first.','ركّب خطاً وريدياً أو داخل العظم أولاً.'));if(!st.f.burn)return wrong('WRONG_TOOL',K('IV fluids here are for burn resuscitation; in shock, give blood.','السوائل الوريدية هنا لإنعاش الحروق؛ وفي الصدمة أعطِ الدم.'));if(n==='p_burn'){chain(['Start fluids']);return S().node==='p_access'?ok(K('Fluids ready. Now place IV or IO access.','السوائل جاهزة. ركّب الآن خطاً وريدياً أو داخل العظم.')):ok(K('Choose the rate on screen: %TBSA × 10 ml/hr.','اختر المعدل على الشاشة: النسبة × 10 مل/ساعة.'))}return notNow(K('Burn fluids are part of PAWS.','سوائل الحروق جزء من PAWS.'))},
 cwmp(){const n=S().node;if(n==='p_pain')return chain(['Mild','Given']);if(n==='p_cwmp')return doOpt('Given');if(n==='p_ket')return ok(K('Pack taken. Now give ketamine.','أُخذت الحزمة. أعطِ الكيتامين الآن.'));return notNow(K('Analgesia is part of PAWS.','التسكين جزء من PAWS.'))},
 ketamine(){const n=S().node;if(n==='p_pain')return chain(['Severe','Ketamine given']);if(n==='p_ket')return doOpt('Ketamine given');return notNow(K('Analgesia is part of PAWS.','التسكين جزء من PAWS.'))},
 cefadroxil(){const n=S().node;if(n==='p_abx')return doOpt('Oral');return notNow(K('Antibiotics are part of PAWS.','المضادات الحيوية جزء من PAWS.'))},
 ceftriaxone(){const n=S().node;if(n==='p_abx')return doOpt('IV');return notNow(K('Antibiotics are part of PAWS.','المضادات الحيوية جزء من PAWS.'))},
 oxygen(h){const n=S().node;if(h.part&&h.part!=='head')return wrong('WRONG_SITE',K('The mask goes over the nose and mouth.','القناع يوضع على الأنف والفم.'));if(n==='t_o2')return doOpt('Oxygen on');return notNow(K('Oxygen is decided in evacuation care.','يُقرَّر الأكسجين في رعاية الإخلاء.'))},
 ecg(h){const n=S().node;if(h.part&&h.part!=='torso')return wrong('WRONG_SITE',K('Leads go on the chest.','الأسلاك توضع على الصدر.'));if(n==='t_mon'||n==='p_mon')return doOpt('Monitor on');return notNow(K('Full monitoring starts in evacuation care.','المراقبة الكاملة تبدأ في رعاية الإخلاء.'))}
};
function tr0(x,i){return Array.isArray(x)?x[i]:x}

/* ---------------- aid bag ---------------- */
const ic=(p)=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TOOLS=[
 {id:'tq',tab:'bleed',n:K('Tourniquet','عاصبة'),i:ic('<rect x="5" y="19" width="38" height="10" rx="4"/><rect x="20" y="8" width="7" height="32" rx="2" fill="#c8102e" stroke="none"/>')},
 {id:'gauze',tab:'bleed',n:K('Hemostatic gauze','شاش مرقئ'),i:ic('<circle cx="20" cy="24" r="12"/><circle cx="20" cy="24" r="5"/><path d="M32 24h12M32 30h10M32 18h10"/>')},
 {id:'dressing',tab:'bleed',n:K('Pressure dressing','ضماد ضاغط'),i:ic('<rect x="8" y="14" width="22" height="20" rx="3"/><path d="M30 20h14M30 28h14"/>')},
 {id:'npa',tab:'air',n:K('Nasal airway (NPA)','أنبوب أنفي (NPA)'),i:ic('<path d="M14 8c0 14 4 26 18 32"/><path d="M10 8h8"/>')},
 {id:'suction',tab:'air',n:K('Suction','شفط'),i:ic('<path d="M8 40l14-14"/><rect x="22" y="8" width="14" height="22" rx="4" transform="rotate(45 29 19)"/><path d="M36 12l4-4"/>')},
 {id:'recovery',tab:'air',n:K('Recovery position','وضعية الإفاقة'),i:ic('<circle cx="10" cy="30" r="4"/><path d="M15 30h14l8-6M22 30l4 8M29 30l6 8"/>')},
 {id:'cric',tab:'air',n:K('Surgical airway kit','عدة مجرى الهواء الجراحي'),i:ic('<path d="M8 38 30 16l6 2 4-4-6-6-4 4 2 6"/>')},
 {id:'seal',tab:'air',n:K('Vented chest seal','لاصقة صدر بصمام'),i:ic('<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="4"/><path d="M24 14v6"/>')},
 {id:'nvseal',tab:'air',n:K('Non-vented seal','لاصقة بلا صمام'),i:ic('<rect x="8" y="8" width="32" height="32" rx="6"/>')},
 {id:'needle',tab:'air',n:K('Decompression needle','إبرة تخفيف الضغط'),i:ic('<path d="M6 42 30 18"/><rect x="28" y="8" width="8" height="16" rx="2" transform="rotate(45 32 16)" fill="#e07a12" stroke="none"/>')},
 {id:'ivio',tab:'circ',n:K('IV / IO kit','خط وريدي / داخل العظم'),i:ic('<rect x="14" y="4" width="14" height="18" rx="3"/><path d="M21 22v10l10 10"/>')},
 {id:'txa',tab:'circ',n:K('TXA 2 g','ترانيكساميك 2 غ'),i:ic('<rect x="16" y="10" width="16" height="30" rx="4"/><path d="M16 20h16M20 6h8"/>')},
 {id:'blood',tab:'circ',n:K('Whole blood','دم كامل'),i:ic('<rect x="12" y="6" width="24" height="30" rx="6" fill="#8d0f19" stroke="none"/><path d="M24 36v8"/>')},
 {id:'calcium',tab:'circ',n:K('Calcium','كالسيوم'),i:ic('<path d="M10 38 30 18M26 14l8 8M34 10l4 4"/>')},
 {id:'hand',tab:'assess',n:K('Hands: look and feel','اليد: انظر وتحسس'),i:ic('<path d="M16 26V12a3 3 0 0 1 6 0v10M22 22V8a3 3 0 0 1 6 0v14M28 22V11a3 3 0 0 1 6 0v17c0 8-5 14-12 14-6 0-9-4-12-9l-4-7a3 3 0 0 1 5-3l3 4"/>')},
 {id:'pulseox',tab:'assess',n:K('Pulse oximeter','مقياس التأكسج'),i:ic('<rect x="10" y="12" width="28" height="22" rx="6"/><path d="M16 23h4l2-4 4 8 2-4h4"/>')},
 {id:'steth',tab:'assess',n:K('Stethoscope','سماعة الطبيب'),i:ic('<path d="M12 6v12a8 8 0 0 0 16 0V6"/><path d="M20 26v6a8 8 0 0 0 16 0v-4"/><circle cx="36" cy="24" r="4"/>')},
 {id:'torch',tab:'assess',n:K('Pen torch','مصباح قلمي'),i:ic('<rect x="6" y="20" width="26" height="8" rx="3"/><path d="M36 18l6-4M36 24h8M36 30l6 4"/>')},
 {id:'binder',tab:'circ',n:K('Pelvic binder','حزام الحوض'),i:ic('<rect x="6" y="16" width="36" height="16" rx="5"/><path d="M20 16v16M28 16v16"/>')},
 {id:'cwmp',tab:'paws',n:K('Wound medication pack','حزمة أدوية الجروح'),i:ic('<rect x="8" y="12" width="32" height="24" rx="4"/><circle cx="18" cy="24" r="4"/><circle cx="30" cy="24" r="4"/>')},
 {id:'ketamine',tab:'paws',n:K('Ketamine','كيتامين'),i:ic('<path d="M8 40 30 18"/><rect x="26" y="6" width="10" height="20" rx="2" transform="rotate(45 31 16)"/>')},
 {id:'cefadroxil',tab:'paws',n:K('Cefadroxil 1 g PO','سيفادروكسيل 1 غ فموي'),i:ic('<rect x="10" y="18" width="28" height="12" rx="6"/><path d="M24 18v12"/>')},
 {id:'ceftriaxone',tab:'paws',n:K('Ceftriaxone 2 g','سيفترياكسون 2 غ'),i:ic('<rect x="16" y="12" width="16" height="28" rx="3"/><path d="M18 8h12M16 22h16"/>')},
 {id:'eviscover',tab:'paws',n:K('Evisceration cover','غطاء الأحشاء'),i:ic('<ellipse cx="24" cy="26" rx="16" ry="10"/><path d="M14 22c4 4 16 4 20 0"/>')},
 {id:'fluids',tab:'paws',n:K('IV fluids','سوائل وريدية'),i:ic('<path d="M16 6h16v20a8 8 0 0 1-16 0z"/><path d="M24 34v10"/>')},
 {id:'splint',tab:'paws',n:K('Splint','جبيرة'),i:ic('<rect x="8" y="10" width="8" height="30" rx="2"/><rect x="32" y="10" width="8" height="30" rx="2"/><path d="M16 18h16M16 32h16"/>')},
 {id:'eyeshield',tab:'paws',n:K('Rigid eye shield','واقي عين صلب'),i:ic('<path d="M8 24c6-10 26-10 32 0-6 10-26 10-32 0z"/><circle cx="24" cy="24" r="5"/>')},
 {id:'oxygen',tab:'paws',n:K('Oxygen mask','قناع الأكسجين'),i:ic('<path d="M14 14h20l-4 20H18z"/><path d="M24 34v8"/>')},
 {id:'ecg',tab:'paws',n:K('Monitor leads','أسلاك المراقبة'),i:ic('<path d="M4 26h10l4-10 6 20 4-10h16"/>')},
 {id:'blanket',tab:'assess',n:K('Hypothermia kit','عدة الوقاية من البرد'),i:ic('<path d="M6 14h36v20H6z"/><path d="M6 22h36M14 14v20"/>')},
 {id:'card',tab:'assess',n:K('Casualty card','بطاقة الإصابة'),i:ic('<rect x="8" y="8" width="32" height="32" rx="3"/><path d="M14 18h20M14 26h20M14 34h12"/>')}
];
const TABS=[['all',K('All','الكل'),K('All items','كل الأدوات')],['bleed',K('M','M'),K('Massive bleeding','النزيف الشديد')],['air',K('A · R','A · R'),K('Airway and respiration','مجرى الهواء والتنفس')],['circ',K('C','C'),K('Circulation and drugs','الدورة الدموية والأدوية')],['assess',K('H · Check','H · فحص'),K('Hypothermia, checks and monitoring','انخفاض الحرارة والفحص والمراقبة')],['paws',K('PAWS · E','PAWS · E'),K('Pain, antibiotics, wounds, splints and evacuation','الألم والمضادات والجروح والتجبير والإخلاء')]];
const STEPTAB=n=>!n?null:/^(cuf_|tfc_|m_)/.test(n)?'bleed':/^(a_|r_)/.test(n)?'air':/^c_/.test(n)?'circ':/^h_/.test(n)?'assess':/^(p_|t_)/.test(n)?'paws':null;

/* short tool cards (press and hold a tile; hidden in blind training and assessment) */
const TINFO={
 tq:K('Life-threatening limb bleeding. High and tight under fire; later 2–3 inches above the wound. Tighten until the bleeding stops and the distal pulse is gone, and note the time.','نزيف مهدد للحياة في طرف. عالياً ومشدوداً تحت النيران؛ لاحقاً على بُعد ٥–٧ سم فوق الجرح. شدّ حتى يتوقف النزيف ويختفي النبض البعيد، وسجّل الوقت.'),
 gauze:K('Junctional bleeding (groin, armpit, neck) or a wound a tourniquet cannot reach: pack the wound tightly, then hold firm pressure for at least 3 minutes.','نزيف موصلي (الأربية، الإبط، الرقبة) أو جرح لا تصله العاصبة: احشُ الجرح بإحكام ثم اضغط بقوة ٣ دقائق على الأقل.'),
 dressing:K('Holds pressure over a packed or smaller wound. Also used when converting a tourniquet once the bleeding is controlled.','يحافظ على الضغط فوق جرح محشو أو أصغر. ويُستخدم أيضاً عند تحويل العاصبة بعد السيطرة على النزيف.'),
 npa:K('Unconscious casualty, or an airway at risk: lubricate and insert with the bevel toward the septum.','مصاب فاقد الوعي، أو مجرى هواء معرّض للخطر: زيّت الأنبوب وأدخله والحافة المائلة نحو الحاجز الأنفي.'),
 suction:K('Clears blood, vomit or secretions from the mouth and airway.','يزيل الدم أو القيء أو الإفرازات من الفم ومجرى الهواء.'),
 recovery:K('Unconscious casualty breathing on their own: roll onto the side to keep the airway open and let fluids drain.','مصاب فاقد الوعي يتنفس ذاتياً: اقلبه على جانبه ليبقى مجرى الهواء مفتوحاً وتُصرَّف السوائل.'),
 cric:K('Surgical airway when the airway is blocked and other measures fail, for example severe face injury.','مجرى هواء جراحي عند انسداد مجرى الهواء وفشل الوسائل الأخرى، مثل إصابات الوجه الشديدة.'),
 seal:K('Open (sucking) chest wound: cover with a vented chest seal.','جرح صدر مفتوح (ماصّ): غطِّه بلاصقة صدر مزودة بصمام.'),
 nvseal:K('Non-vented chest seal: covers the wound, but watch for tension and burp the seal if breathing worsens.','لاصقة صدر بلا صمام: تغطي الجرح، لكن راقب الضغط وحرّر طرف اللاصقة إذا ساء التنفس.'),
 needle:K('Suspected tension pneumothorax (worsening breathing, shock): decompress at the 5th intercostal space, anterior axillary line, or the 2nd space, midclavicular line.','اشتباه استرواح صدري ضاغط (تنفس يسوء، صدمة): أزل الضغط في المسافة الوربية الخامسة على الخط الإبطي الأمامي، أو الثانية على خط منتصف الترقوة.'),
 ivio:K('Access for blood, fluids or IV drugs: IV, or IO if IV is not quick.','خط لإعطاء الدم أو السوائل أو الأدوية الوريدية: وريدي، أو داخل العظم إذا تعذّر الوريد بسرعة.'),
 txa:K('Tranexamic acid, 2 g IV/IO, as soon as possible and within 3 hours, for significant bleeding or its risk.','حمض الترانيكساميك ٢ غ وريدياً أو داخل العظم، بأسرع وقت وخلال ٣ ساعات، للنزيف الكبير أو خطره.'),
 blood:K('Haemorrhagic shock: whole blood first; blood components if whole blood is not available.','صدمة نزفية: الدم الكامل أولاً؛ ومكوّنات الدم إذا لم يتوفر.'),
 calcium:K('With or after the first unit of blood: 1 g calcium (30 ml of 10% gluconate or 10 ml of 10% chloride) IV/IO.','مع أول وحدة دم أو بعدها: ١ غ كالسيوم (٣٠ مل غلوكونات ١٠٪ أو ١٠ مل كلوريد ١٠٪) وريدياً أو داخل العظم.'),
 hand:K('Your hands: blood sweeps, direct pressure, pulses, feeling the chest and limbs.','يداك: مسح لكشف النزيف، ضغط مباشر، جسّ النبض، فحص الصدر والأطراف.'),
 pulseox:K('Pulse oximeter on a finger: oxygen saturation and pulse rate.','مقياس التأكسج على الإصبع: تشبّع الأكسجين ومعدل النبض.'),
 steth:K('Stethoscope: compare breath sounds on both sides of the chest.','سماعة طبية: قارن أصوات التنفس في جانبي الصدر.'),
 torch:K('Torch: pupils, size and reaction.','مصباح: الحدقتان، الحجم والاستجابة.'),
 binder:K('Suspected pelvic fracture after a blast or high-energy injury: binder centred over the greater trochanters.','اشتباه كسر الحوض بعد انفجار أو إصابة عالية الطاقة: ضع الحزام في منتصف المدورين الكبيرين.'),
 cwmp:K('Mild to moderate pain in a casualty who can still fight: combat wound medication pack by mouth.','ألم خفيف إلى متوسط لدى مصاب ما زال قادراً على القتال: حزمة أدوية الجروح القتالية عن طريق الفم.'),
 ketamine:K('Moderate to severe pain, or a casualty in or at risk of shock: ketamine.','ألم متوسط إلى شديد، أو مصاب في صدمة أو معرّض لها: الكيتامين.'),
 cefadroxil:K('Antibiotic for any open combat wound when the casualty can swallow.','مضاد حيوي لأي جرح قتالي مفتوح إذا كان المصاب قادراً على البلع.'),
 ceftriaxone:K('Antibiotic for an open wound when the casualty cannot take tablets: IV/IO or IM.','مضاد حيوي لجرح مفتوح إذا تعذّر تناول الأقراص: وريدياً أو داخل العظم أو عضلياً.'),
 eviscover:K('Abdominal evisceration: cover with a moist sterile dressing. Do not push bowel back in.','خروج الأحشاء: غطِّها بضماد معقم رطب. لا تُعِد الأمعاء إلى الداخل.'),
 fluids:K('Crystalloid fluids, for example for large burns (rule of ten). In bleeding shock, blood comes first.','سوائل بلورانية، مثلاً للحروق الواسعة (قاعدة العشرة). في الصدمة النزفية يأتي الدم أولاً.'),
 splint:K('Suspected fracture: splint it, and check pulses and sensation before and after.','اشتباه كسر: ثبّته، وافحص النبض والإحساس قبل التثبيت وبعده.'),
 eyeshield:K('Penetrating eye injury: rigid shield over the eye. No pressure and no patch.','إصابة عين نافذة: واقٍ صلب فوق العين. لا ضغط ولا رقعة.'),
 oxygen:K('Supplemental oxygen during evacuation: low saturation, shock, chest or head injury.','أكسجين إضافي أثناء الإخلاء: انخفاض التشبع، الصدمة، إصابات الصدر أو الرأس.'),
 ecg:K('Monitor leads: continuous heart rate, rhythm and vital signs during evacuation.','أسلاك المراقبة: نبض ونظم وعلامات حيوية مستمرة أثناء الإخلاء.'),
 blanket:K('Prevent hypothermia: keep the casualty off the ground, dry and wrapped, head covered.','الوقاية من انخفاض الحرارة: أبعد المصاب عن الأرض، وأبقه جافاً وملفوفاً ورأسه مغطى.'),
 card:K('Casualty card: record injuries, treatments and times for handover.','بطاقة المصاب: سجّل الإصابات والعلاجات والأوقات للتسليم.')};
function applied(){const st=S();if(!st)return {};const q=st.tqs||[],on=x=>x!=null&&x!==false;
 return {tq:q.filter(x=>!x.conv).length,dressing:on(st.dressed)||q.some(x=>x.conv),gauze:on(st.jctl),npa:on(st.npa),recovery:on(st.apos),seal:!!(st.seal&&!st.seal.off),needle:st.ndc||0,ivio:on(st.access),txa:on(st.txa),blood:on(st.blood),calcium:on(st.ca),binder:on(st.binder),eyeshield:on(st.eyeS),eviscover:on(st.evisC),splint:on(st.splint),oxygen:on(st.o2),pulseox:(st.mon||0)>=1,ecg:(st.mon||0)>=2,blanket:on(st.hypo)}}
let recent=[],recentCase=null;const noteUse=id=>{if(['hand','card'].includes(id))return;recent=[id].concat(recent.filter(x=>x!==id)).slice(0,3)};
let apSig='',bagMin=false;try{bagMin=localStorage.getItem('march-bag-min')==='1'}catch(e){}let stepTab=null;
let tab='all',selected=null;
const TLV={npa:2,needle:2,cwmp:2,cefadroxil:2,splint:2,suction:3,cric:3,ivio:3,txa:3,blood:3,calcium:3,pulseox:3,binder:3,ketamine:3,ceftriaxone:3,fluids:3,oxygen:3,ecg:3};
const inKit=id=>(TLV[id]||1)<=(M.tierLv?M.tierLv():3);
function renderBag(){
 $('#bagtabs').innerHTML=TABS.map(([k,n,f])=>`<button class="bagtab" role="tab" data-tab="${k}" aria-pressed="${k===tab}" aria-selected="${k===tab}" title="${M.esc(tr(f))}" aria-label="${M.esc(tr(f))}">${tr(n)}</button>`).join('');
 if(selected&&!inKit(selected))selected=null;const kit=M.TIERS&&M.tierCode?M.TIERS[M.tierCode()].kit:null;
 $('#kitlbl').textContent=kit?tr(kit):'';
 $('#bag').classList.toggle('min',bagMin);$('#bagMin').textContent=bagMin?tr(K('▴ Show kit','▴ إظهار الحقيبة')):tr(K('▾ Hide','▾ إخفاء'));$('#bagMin').setAttribute('aria-expanded',String(!bagMin));
 const st=TOOLS.find(t=>t.id===selected),bs=$('#bagSel');bs.hidden=!st;
 bs.innerHTML=st?`${st.i}<span><b>${M.esc(tr(st.n))}</b> — ${tr(K('tap the casualty where it goes, or drag it there.','اضغط على المصاب حيث توضع، أو اسحبها إليه.'))}</span><button type="button" data-bagx="1">${tr(K('Cancel','إلغاء'))}</button>`:'';
 $('#tools').classList.toggle('all',tab==='all');const st0=S();if(st0&&st0.id!==recentCase){recentCase=st0.id;recent=[]}
 const ap=applied(),vis=TOOLS.filter(t=>(tab==='all'||t.tab===tab)&&inKit(t.id)),rec=recent.filter(id=>inKit(id)&&!vis.some(t=>t.id===id)).map(id=>TOOLS.find(t=>t.id===id)).filter(Boolean);
 const badge=id=>{const v=ap[id];return !v?'':`<i class="tbadge" aria-label="${M.esc(tr(K('on the casualty','على المصاب')))}">${typeof v==='number'&&v>1?'×'+v:'✓'}</i>`};
 $('#bagRec').hidden=!rec.length||bagMin;$('#bagRec').innerHTML=rec.length?`<span>${tr(K('Recent','الأخيرة'))}</span>`+rec.map(t=>`<button type="button" class="rtool" data-tool="${t.id}" aria-pressed="${t.id===selected}">${t.i}<b>${M.esc(tr(t.n))}</b></button>`).join(''):'';
 $('#tools').innerHTML=vis.map(t=>`<button class="tool" data-tool="${t.id}" aria-pressed="${t.id===selected}">${t.i}<span>${M.esc(tr(t.n))}</span>${badge(t.id)}</button>`).join('');apSig=JSON.stringify(ap);
 cv.classList.toggle('aim',!!selected);
}
$('#tier').addEventListener('change',()=>renderBag());let bagLv=0;setInterval(()=>{const l=M.tierLv?M.tierLv():3;if(l!==bagLv){bagLv=l;renderBag()}},1000);
$('#bagtabs').addEventListener('click',e=>{const b=e.target.closest('.bagtab');if(b){tab=b.dataset.tab;if(bagMin){bagMin=false;try{localStorage.setItem('march-bag-min','0')}catch(_){}}renderBag()}});
$('#bagMin').addEventListener('click',()=>{bagMin=!bagMin;try{localStorage.setItem('march-bag-min',bagMin?'1':'0')}catch(_){}renderBag()});
$('#bagSel').addEventListener('click',e=>{if(e.target.closest('[data-bagx]')&&selected)select(selected)});
// the kit opens on the tab for the current MARCH step (not in blind training or assessment, which give no hints)
let freeTabCase=null;setInterval(()=>{const s0=S();if(s0&&s0.free&&s0.node==='free'&&freeTabCase!==s0.id&&!selected&&!drag){freeTabCase=s0.id;tab='all';renderBag()}const t=STEPTAB(s0&&s0.node);if(t===stepTab||selected||drag)return;stepTab=t;if(!t||document.body.classList.contains('blind')||document.body.classList.contains('free')||tab===t)return;tab=t;renderBag()},400);
function select(id){selected=selected===id?null:id;renderBag();}
function useAt(id,cx,cy){
 const t=TOOLS.find(x=>x.id===id);if(!t)return;curTool=id;
 if(S()&&S().free&&S().node==='free'){freeUse(id,cx,cy);return}
 if(id==='card'){ACT.card();return}
 const h=pick(cx,cy);
 if(!h){if(['txa','blood','calcium','blanket','cwmp','ketamine','cefadroxil','ceftriaxone','fluids'].includes(id)){const r=ACT[id]({});done(r);return}feedback(K('Missed — tap on the casualty.','لم تُصب — اضغط على المصاب.'),'info');return}
 const r=id==='nvseal'?ACT.seal(h,true):ACT[id](h);done(r);
 function done(r){if(r)noteUse(id);if(r&&!['hand','pulseox','steth','torch'].includes(id)){selected=null;renderBag()}}
}
// unguided mode: the kit and the casualty drive actions directly; nothing is suggested
const FMAP={gauze:'pack',dressing:'pdress',npa:'npa',suction:'suction',recovery:'recovery',cric:'cric',ivio:'access',txa:'txa',blood:'blood',calcium:'calcium',pulseox:'pulseox',binder:'binder',cwmp:'cwmp',ketamine:'ketamine',cefadroxil:'abx_po',ceftriaxone:'abx_iv',eviscover:'evis',splint:'splint',eyeshield:'eyeshield',oxygen:'o2',ecg:'ecg',blanket:'blanket',card:'card',steth:'chk_br',torch:'chk_pupils'};
const FNOHIT=['txa','blood','calcium','blanket','cwmp','ketamine','cefadroxil','ceftriaxone','fluids','oxygen','ecg','card','ivio','pulseox','recovery'];
function freeTqPos(h){const st=S(),e=LBS(SC[st.k]||{}).find(x=>x.limb===h.limb)||{},pos=limbPos(h.seg,h.u),w=e.amp?limbPos(e.amp.seg,e.amp.u):e.wound?limbPos(e.wound.seg,e.wound.u):null;
 if(st.phase==='CUF')return h.seg==='upper'&&h.u<=.45?'high':'bad';return w==null||pos<w-.03?'above':'bad'}
function freeUse(id,cx,cy){const st=S(),fin=()=>{if(!['hand','pulseox','steth','torch'].includes(id)){selected=null;renderBag()}};
 if(id==='fluids'){feedback(K('Not used for this casualty.','لا تُستخدم لهذا المصاب.'),'info');return}
 let h=null;if(!FNOHIT.includes(id)){h=pick(cx,cy);if(!h){feedback(K('Missed — tap on the casualty.','لم تُصب — اضغط على المصاب.'),'info');return}}
 const go=(a,arg,pos)=>{const r=M.freeRun(a,arg,pos);if(r)feedback(r,'info');noteUse(id);fin();return r};
 if(id==='tq'){if(!h||h.part!=='limb'){feedback(K('Tourniquets go on an arm or a leg.','العاصبات توضع على الذراع أو الساق.'),'info');return}
  const pos=freeTqPos(h),n0=st.tqs.length;go('tq',h.limb,pos);if(st.tqs.length>n0)st.vis.tq[n0]={limb:h.limb,seg:h.seg,u:Math.min(h.u,.92),over:pos==='high'?1:0};return}
 if(id==='seal'||id==='nvseal'){if(!h||h.part!=='torso'){feedback(K('Chest seals go on the chest.','لاصقات الصدر توضع على الصدر.'),'info');return}return go('seal',h.side)}
 if(id==='needle'){if(!h||h.part!=='torso'){feedback(K('Needle decompression goes in the chest.','تخفيف الضغط بالإبرة يكون في الصدر.'),'info');return}return go('needle',h.side)}
 if(id==='hand'){const p=h.part;return go(p==='head'||p==='neck'?'chk_air':p==='torso'?'chk_br':p==='pelvis'?'chk_pelvis':(p==='hand'||(p==='limb'&&/^arm/.test(h.limb)&&h.seg==='lower'))?'chk_pulse':'sweep')}
 const a=FMAP[id];if(a)return go(a)}
// tap a tool = select; press and drag = drag onto the body
let drag=null;
$('#tools').addEventListener('pointerdown',e=>{const b=e.target.closest('.tool');if(!b)return;drag={id:b.dataset.tool,x:e.clientX,y:e.clientY,el:b,g:null,pid:e.pointerId};b.setPointerCapture(e.pointerId);
 const d=drag;clearTimeout(lpT);if(!document.body.classList.contains('blind')&&TINFO[d.id])lpT=setTimeout(()=>{if(drag===d&&!d.g){d.lp=1;showCard(d.id)}},520)});
let lpT=0;
function showCard(id){const t=TOOLS.find(x=>x.id===id),c=$('#toolCard');c.innerHTML=`<div class="tch">${t.i}<b>${M.esc(tr(t.n))}</b><button type="button" data-tcx="1" aria-label="${M.esc(tr(K('Close','إغلاق')))}">✕</button></div><p>${M.esc(tr(TINFO[id]))}</p><button type="button" class="tcuse" data-tcuse="${id}">${tr(K('Use this','استخدم هذه'))}</button>`;c.hidden=false;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
$('#toolCard').addEventListener('click',e=>{const u=e.target.closest('[data-tcuse]');if(u){$('#toolCard').hidden=true;if(selected!==u.dataset.tcuse)select(u.dataset.tcuse);return}if(e.target.closest('[data-tcx]'))$('#toolCard').hidden=true});
$('#bagRec').addEventListener('click',e=>{const b=e.target.closest('.rtool');if(b)b.dataset.tool==='card'?ACT.card():select(b.dataset.tool)});
setInterval(()=>{if(drag)return;const a=JSON.stringify(applied());if(a!==apSig)renderBag()},700);
$('#tools').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;if(!drag.g&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){clearTimeout(lpT);drag.g=document.createElement('div');drag.g.className='ghost';drag.g.innerHTML=TOOLS.find(t=>t.id===drag.id).i;document.body.appendChild(drag.g)}if(drag.g){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px'}});
const dragEnd=e=>{if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;clearTimeout(lpT);if(d.lp)return;
 if(d.g){$('#toolCard').hidden=true;d.g.remove();const r=cv.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)useAt(d.id,e.clientX,e.clientY)}
 else if(e.type==='pointerup'){d.id==='card'?ACT.card():select(d.id)}};
$('#tools').addEventListener('pointerup',dragEnd);$('#tools').addEventListener('pointercancel',dragEnd);
$('#tools').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('.tool');if(b)select(b.dataset.tool)}});  // keyboard

/* ---------------- language + start ---------------- */
function relabel(){renderViews();renderBag();capLast='';const st=S();if(st)$('#tag3d').textContent=tr(st.sc.name)+((SC[st.k]||{}).night?' · '+tr(K('night vision view','عرض الرؤية الليلية')):'')}
document.addEventListener('click',e=>{if(e.target.closest('#lgEn,#lgAr'))setTimeout(relabel,30)});
window.MARCH3D={envG,coverG,scene,humSeg:()=>humSeg,info:()=>({mem:R.info.memory,calls:R.info.render.calls,tris:R.info.render.triangles,objs:(()=>{let n=0;scene.traverse(()=>n++);return n})()}),use:(id,cx,cy)=>useAt(id,cx,cy),act:(id,h)=>{curTool=id;return id==='nvseal'?ACT.seal(h,true):ACT[id](h)},pick,setView,LM,limbPt,chestWound,SC,view,cam};
relabel();placeCam();requestAnimationFrame(animate);
})();
