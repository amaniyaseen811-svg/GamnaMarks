import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
let r,s,c,mx,root,dur,G,clips,src,chair,NAME;
window.load=async(f)=>{if(!r){r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1120,1440);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;document.body.appendChild(r.domElement)}
 s=new T.Scene();const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.55;
 const k=new T.DirectionalLight(0xfff4e6,2.2);k.position.set(2,3,4);s.add(k);const b=new T.DirectionalLight(0x9fc8ff,2);b.position.set(-3,3,-3);s.add(b);
 const g=await new GLTFLoader().loadAsync(f);root=g.scene;G=new T.Group();s.add(G);G.add(root);clips=g.animations;root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.metalness=Math.min(o.material.metalness,.1)}});
 const a=g.animations.find(a=>/shake/i.test(a.name));dur=a.duration;mx=new T.AnimationMixer(root);mx.clipAction(a).play();mx.setTime(0);root.updateMatrixWorld(true);
 const bx=new T.Box3();root.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();const p=o.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i+=7){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);bx.expandByPoint(v)}}});
 window.B=bx;return[dur,bx.min.toArray(),bx.max.toArray()]};

const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
const bone=n=>{let b;root.traverse(o=>{if(o.isBone&&o.name.replace(/[:_]/g,'').toLowerCase().endsWith(('mixamorig'+n).toLowerCase()))b=b||o});return b};
const wp=b=>b.getWorldPosition(V());
function wrot(b,q){const w=b.getWorldQuaternion(Q()),p=b.parent.getWorldQuaternion(Q());b.quaternion.copy(p.invert().multiply(q.multiply(w)));b.updateMatrixWorld(true)}
function aim(b,ch,dir){const d=wp(ch).sub(wp(b)).normalize();wrot(b,Q().setFromUnitVectors(d,dir.clone().normalize()))}
const ax=(x,y,z,a)=>Q().setFromAxisAngle(new T.Vector3(x,y,z).normalize(),a);
window.names=()=>{const a=[];root.traverse(o=>o.isBone&&a.push(o.name));return a};

const v3=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const CFG={mendel:{a:.8,n:3,l:1,g:[1,1]},suit:{a:1.15,n:3,l:-1,g:[1,1]},avery:{a:.7,n:2,l:1,g:[1,1]},hershey:{a:1,n:3,l:-1,g:[.3334,1]},chase:{a:.9,n:2,l:1,g:[1,.3334]}};
function basis(f,u){const z=f.clone().normalize(),x=u.clone().cross(z).normalize(),y=z.clone().cross(x);return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function ik(A,F,H,X,pole){const S=wp(A),a=S.distanceTo(wp(F)),b=wp(F).distanceTo(wp(H)),D=X.clone().sub(S),d=Math.min(D.length(),(a+b)*.995);D.normalize();pole=pole.clone().sub(D.clone().multiplyScalar(pole.dot(D))).normalize();
 const ca=cl((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca);aim(A,F,D.clone().multiplyScalar(a*ca).add(pole.multiplyScalar(a*sa)));aim(F,H,S.clone().add(D.clone().multiplyScalar(d)).sub(wp(F)))}
function reset(){if(root.R)root.R.forEach(([b,q,p])=>{b.quaternion.copy(q);b.position.copy(p)});else{mx.setTime(.0001);root.R=[];root.traverse(o=>o.isBone&&root.R.push([o,o.quaternion.clone(),o.position.clone()]))}root.updateMatrixWorld(true)}
function body(h,o){const hp=bone('Hips'),L=['Left','Right'].map(n=>{const f=bone(n+'Foot');return[n,wp(f),f.getWorldQuaternion(Q())]});
 const w=wp(hp).add(v3(o.sx*h,-o.dip*h,o.z*h));hp.position.copy(hp.parent.worldToLocal(w));hp.updateMatrixWorld(true);
 for(const [n,p,q] of L){const f=bone(n+'Foot'),kn=wp(bone(n+'Leg')).sub(wp(bone(n+'UpLeg')).add(p).multiplyScalar(.5)).normalize().multiplyScalar(.3).add(v3(0,0,1));ik(bone(n+'UpLeg'),bone(n+'Leg'),f,p,kn);wrot(f,q.clone().multiply(f.getWorldQuaternion(Q()).invert()))}
 wrot(bone('Spine'),ax(1,0,0,o.p*.6));wrot(bone('Spine1'),ax(0,1,0,o.t+(window.TW||0)).multiply(ax(1,0,0,o.p*.4)));wrot(bone('Neck'),ax(0,1,0,o.look*.4).multiply(ax(1,0,0,o.hp*.4)));wrot(bone('Head'),ax(0,1,0,o.look*.6).multiply(ax(1,0,0,o.hp*.6)).multiply(ax(0,0,1,o.r||0)))}
function grip(h,c,cx,cz){for(const [n,sx,k] of [['Left',1,0],['Right',-1,1]]){const H=bone(n+'Hand'),bx=sx*h*.1875*c.g[k];
 const P=v3(cx+bx,B.min.y+h*(.725+(k?.018:0)),cz+h*.2),fw=v3(-sx*.1,.12,1).normalize();
 ik(bone(n+'Arm'),bone(n+'ForeArm'),H,P.clone().sub(fw.clone().multiplyScalar(h*.045)).add(v3(sx*h*.008,0,0)),v3(sx*.45,-1,-.25));
 const M=bone(n+'HandMiddle1'),I=bone(n+'HandIndex1')||M,K=bone(n+'HandPinky1')||bone(n+'HandRing1');if(!M||!I||!K)continue;
 const f0=wp(M).sub(wp(H)),u0=wp(I).sub(wp(K));wrot(H,basis(fw,v3(sx*.15,1,0)).multiply(basis(f0,u0).invert()));
 const up=wp(I).sub(wp(K)).normalize();for(const f of ['Index','Middle','Ring','Pinky'])[1.05,1.35,.8].forEach((a,j)=>{const b=bone(n+'Hand'+f+(j+1));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*(a+(f==='Index'?.45:0))))});
 [.25,.45].forEach((a,j)=>{const b=bone(n+'HandThumb'+(j+2));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*a))})}}

const bones=R=>{const m={};R.traverse(o=>{if(o.isBone)m[o.name]=o});return m};
const skel=R=>{let k;R.traverse(o=>{if(o.isSkinnedMesh)k=k||o.skeleton});return k};
function bind(R){skel(R).pose();R.updateMatrixWorld(true);const m=bones(R),o={};for(const n in m)o[n]=[m[n].getWorldQuaternion(Q()),wp(m[n])];return o}
window.prep=async()=>{const g=await new GLTFLoader().loadAsync('avery.glb');src={R:g.scene,c:g.animations,m:new T.AnimationMixer(g.scene)};src.b=bind(g.scene);src.bn=bones(g.scene)};
window.start=n=>{NAME=n;root.own=null;G.rotation.y=0;if(['avery','hershey','chase'].includes(n))rerig();root.b=bind(root);root.bn=bones(root);root.order=[];root.traverse(o=>o.isBone&&root.order.push(o));if(chair){s.remove(chair);chair=null}return Object.keys(root.bn).length};
// وضعية من تسجيل حركة، مع نقلها من هيكل المصدر
function base(name,t){src.m.stopAllAction();const a=src.c.find(a=>a.name===name);src.m.clipAction(a).reset().play();src.m.setTime(Math.min(t,a.duration-.001));src.R.updateMatrixWorld(true);
 const k=root.b.mixamorigHips[1].y/src.b.mixamorigHips[1].y;
 for(const b of root.order){const S=src.bn[b.name];if(!S){continue}const w=S.getWorldQuaternion(Q()).multiply(src.b[b.name][0].clone().invert()).multiply(root.b[b.name][0]);
  if(b.name==='mixamorigHips'){const p=wp(S).multiplyScalar(k);p.x=root.b[b.name][1].x+(p.x-BX.x*k);p.z=root.b[b.name][1].z+(p.z-BX.z*k);b.position.copy(b.parent.worldToLocal(G.localToWorld(p)))}
  const gw=G.getWorldQuaternion(Q()).multiply(w);b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(gw));b.updateMatrixWorld(true)}}
let BX=null;
const snap=()=>root.order.map(b=>[b.quaternion.clone(),b.position.clone()]);
const mixIn=(P,a)=>{root.order.forEach((b,i)=>{b.quaternion.slerp(P[i][0],a);b.position.lerp(P[i][1],a)});root.updateMatrixWorld(true)};
window.setSrcOrigin=(n,t)=>{const a=src.c.find(a=>a.name===n);src.m.stopAllAction();src.m.clipAction(a).reset().play();src.m.setTime(t);src.R.updateMatrixWorld(true);BX=wp(src.bn.mixamorigHips)};
function render(h,yaw){root.updateMatrixWorld(true);const y=(B.max.y+B.min.y)/2;c=new T.OrthographicCamera(-h*.5,h*.5,h*.6428,-h*.6428,.01,h*20);const X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;c.position.set(X,y+h*.6,Z+h*5);c.lookAt(X,y,Z);r.setClearColor(0,0);r.render(s,c);return r.domElement.toDataURL('image/png')}
window.clipshot=(n,t)=>{base(n,t);return render(B.max.y-B.min.y)};
const SP={ // clip,t0,D ثوانٍ, n لقطات, yaw
 mendel:{c:'Look_Around_Dumbfounded',t0:0,D:6.3,n:66,yaw:0,wrap:1,g:(u)=>{const w=sm((u-.36)/.09)*(1-sm((u-.59)/.09));return[w,w]},f:['Agree_Gesture',9.2,2.4]},
 suit:{c:'Short_Breathe_and_Look_Around',t0:1.2,D:4,n:48,yaw:0,st:.01,tl:[.04,.1],shake:1,g:()=>[1,1],f:['Short_Breathe_and_Look_Around',2,2.4]},
 avery:{c:'Agree_Gesture',t0:8.75,D:2,n:52,pp:1,wrap:1,yaw:.62,seat:1,g:()=>[0,0],f:['Agree_Gesture',9.2,2.4]},
 hershey:{c:'Talk_with_Hands_Open',t0:0,D:3.95,n:48,yaw:.42,wrap:1,gx:.6667,st:1,tl:[.15,.24],g:()=>[0,1],f:['Talk_with_Right_Hand_Open',.9,2.4]},
 chase:{c:'Listening_Gesture',t0:2.2,D:5,n:60,yaw:-.3,fix:1,gx:.6667,st:-1,tl:[.12,0],g:()=>[1,0],f:['Short_Breathe_and_Look_Around',2,2.4]}};
const M=(x,y,z,col,X,Y,Z)=>{const m=new T.Mesh(new T.BoxGeometry(x,y,z),new T.MeshStandardMaterial({color:col,roughness:.75}));m.position.set(X,Y,Z);return m};
function mkChair(h,X,Z,fy){const C=new T.Group(),w=.27*h,dp=.23*h,L=legs(),sy=L.an-fy+L.sh-.058*h,k=.018*h,c1=0x8a5a2c,c2=0x6e4420,z0=-.1*h+.055*h;C.add(M(w,.028*h,dp,c1,0,sy,z0));for(const a of[-1,1]){for(const b of[-1,1])C.add(M(k,sy,k,c2,a*(w/2-k),sy/2,z0+b*(dp/2-k)));C.add(M(k,.29*h,k,c2,a*(w/2-k),sy+.145*h,z0-dp/2+k))}for(const q of[.12,.195,.27])C.add(M(w,.035*h,k*.7,c1,0,sy+q*h,z0-dp/2+k));C.position.set(X,fy,Z);return C}
function grip1(h,k,g,w,P0){const n=k?'Right':'Left',sx=k?-1:1;if(w<=0)return;const S=snap(),H=bone(n+'Hand'),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;
 const P=v3(X+sx*h*.1875*g,B.min.y+h*(.725+(k?.018:0)),Z+h*.2),fw=v3(-sx*.1,.12,1).normalize();
 ik(bone(n+'Arm'),bone(n+'ForeArm'),H,P.clone().sub(fw.clone().multiplyScalar(h*.045)).add(v3(sx*h*.008,0,0)),v3(sx*.45,-1,-.25));
 const m=bone(n+'HandMiddle1'),I=bone(n+'HandIndex1')||m,K=bone(n+'HandPinky1')||bone(n+'HandRing1');
 wrot(H,basis(fw,v3(sx*.15,1,0)).multiply(basis(wp(m).sub(wp(H)),wp(I).sub(wp(K))).invert()));
 const up=wp(I).sub(wp(K)).normalize();for(const f of ['Index','Middle','Ring','Pinky'])[1.05,1.35,.8].forEach((a,j)=>{const b=bone(n+'Hand'+f+(j+1));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*(a+(f==='Index'?.45:0))))});
 [.25,.45].forEach((a,j)=>{const b=bone(n+'HandThumb'+(j+2));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*a))});
 if(w<1)mixIn(S,1-w)}
function legs(){const b=root.b,d=(x,y)=>b['mixamorigLeft'+x][1].distanceTo(b['mixamorigLeft'+y][1]);return{th:d('UpLeg','Leg'),sh:d('Leg','Foot'),an:b.mixamorigLeftFoot[1].y,ho:b.mixamorigHips[1].y-b.mixamorigLeftUpLeg[1].y}}
function seatIt(h,yaw){const L=legs(),hb=bone('Hips'),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z,fy=B.min.y;
 const f=v3(Math.sin(yaw),0,Math.cos(yaw)),rt=v3(Math.cos(yaw),0,-Math.sin(yaw));
 const q0=Q().setFromAxisAngle(rt,-.1).multiply(Q().setFromAxisAngle(v3(0,1,0),yaw)).multiply(root.b.mixamorigHips[0]),qw=hb.getWorldQuaternion(Q()).slerp(q0,.9);hb.quaternion.copy(hb.parent.getWorldQuaternion(Q()).invert().multiply(qw));
 const O=v3(X,0,Z).addScaledVector(f,-.1*h);hb.position.copy(hb.parent.worldToLocal(O.clone().setY(L.an+L.sh+L.ho+.012*h)));hb.updateMatrixWorld(true);
 for(const [n,sx] of [['Left',1],['Right',-1]]){const ft=bone(n+'Foot'),y=root.b['mixamorig'+n+'Foot'][1].y;const p=O.clone().setY(y).addScaledVector(rt,sx*.085*h).addScaledVector(f,L.th*.9+(sx>0?.03:-.015)*h);
  ik(bone(n+'UpLeg'),bone(n+'Leg'),ft,p,f.clone().add(v3(0,1.2,0)).addScaledVector(rt,sx*.12));const q=Q().setFromAxisAngle(v3(0,1,0),yaw+sx*.12).multiply(root.b['mixamorig'+n+'Foot'][0]);wrot(ft,q.multiply(ft.getWorldQuaternion(Q()).invert()))}}
function loopPose(C,u,h){G.rotation.y=C.yaw;G.position.set(0,0,0);const X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;G.position.set(X-(X*Math.cos(C.yaw)+Z*Math.sin(C.yaw)),0,Z-(-X*Math.sin(C.yaw)+Z*Math.cos(C.yaw)));G.updateMatrixWorld(true);
 const t=C.t0+(C.pp?.5-.5*Math.cos(2*Math.PI*u)+.06*Math.sin(6*Math.PI*u):u)*C.D;setSrcOrigin(C.c,C.t0+C.D/2);base(C.c,t);if(!C.wrap&&u>.86){const a=sm((u-.86)/.14),P=snap();base(C.c,t-C.D);const Q2=snap();root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0]).slerp(Q2[i][0],a);b.position.copy(P[i][1]).lerp(Q2[i][1],a)});root.updateMatrixWorld(true)}
 if(C.st){stand(h,C.yaw*.6,Math.sin(2*Math.PI*u)*C.st);tall(C.tl[0],C.tl[1],C.yaw)}if(C.fix)lookUp();if(C.seat){seatIt(h,C.yaw);const rx=v3(Math.cos(C.yaw),0,-Math.sin(C.yaw));wrot(bone('Spine'),Q().setFromAxisAngle(rx,-.05));wrot(bone('Neck'),ax(0,1,0,-.2).multiply(ax(1,0,0,-.1)));wrot(bone('Head'),ax(0,1,0,-.28).multiply(ax(1,0,0,-.14)))}
 if(C.shake){const e=u<.5?Math.pow(Math.sin(Math.PI*u/.5),.8):0,w=2*Math.PI*3*u/.5,s1=Math.sin(w)*e,lg=Math.sin(w-.8)*e,lk=(sm((u-.52)/.08)*(1-sm((u-.7)/.1))-sm((u-.72)/.1)*(1-sm((u-.9)/.1)))*-1;
  body(h,{sx:lk*.012+e*Math.sin(w/2)*.024,dip:.012+e*.018-s1*.012,z:-.012-e*.012+s1*.034,p:.05+e*.03+s1*.18,t:lk*.12+e*Math.sin(w/2)*.13,look:lk*.6,hp:-.06-lg*.17,r:-lk*.05-e*Math.sin(w/2)*.07})}
 const pr=NAME==='hershey'||NAME==='chase',gw=C.g(u);grip1(h,0,C.gx||1,gw[0]);grip1(h,1,C.gx||1,gw[1]);return gw}
function freePose(C,u,h){const [c,t0,D]=C.f,z=C.seat?.2*h:0;G.rotation.y=C.yaw*.35;const y=G.rotation.y,X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;G.position.set(X-(X*Math.cos(y)+Z*Math.sin(y)),0,Z-(-X*Math.sin(y)+Z*Math.cos(y))+z);G.updateMatrixWorld(true);
 const t=t0+D*(.5-.5*Math.cos(2*Math.PI*u))*.36;setSrcOrigin(c,t0+D/2);base(c,t);G.userData.z=z;if(NAME!=='mendel')stand(h,y,.3+Math.sin(2*Math.PI*u)*.35);G.userData.z=0;if(NAME!=='mendel')tall(.1,NAME==='hershey'?.22:.12,y);if(C.fix)lookUp()}
function lookUp(){wrot(bone('Neck'),ax(0,1,0,.06).multiply(ax(1,0,0,-.16)));wrot(bone('Head'),ax(0,1,0,.1).multiply(ax(1,0,0,-.2)))}
const wsnap=()=>root.order.map(b=>[b.quaternion.clone(),b.position.clone()]);
window.shot3=(kind,u)=>{const C=SP[NAME],h=B.max.y-B.min.y;let gw=[0,0];
 if(C.seat&&!chair){chair=mkChair(h,root.b.mixamorigHips[1].x,root.b.mixamorigHips[1].z,B.min.y);chair.rotation.y=C.yaw;s.add(chair)}
 if(kind==='g')gw=loopPose(C,u,h);
 if(kind==='i')freePose(C,u,h);
 if(kind==='f'){loopPose(C,0,h);const y0=G.rotation.y,p0=G.position.clone(),P=wsnap();freePose(C,0,h);const a=sm(u),y1=G.rotation.y,p1=G.position.clone();G.rotation.y=y0+(y1-y0)*a;G.position.lerpVectors(p0,p1,a);root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0].slerp(b.quaternion,a));b.position.copy(P[i][1].lerp(b.position,a))});G.updateMatrixWorld(true)}
 const im=render(h),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z,pj=q=>{q.project(c);return[(q.x+1)*560,(1-q.y)*720]};return[im,gw,pj(v3(X+h*.1875,B.min.y+h*.725,Z+h*.2)),pj(v3(X-h*.1875,B.min.y+h*.743,Z+h*.2)),pj(v3(X,B.min.y,Z))]};
window.spec=()=>SP[NAME].n;

window.dbg=()=>{const h=B.max.y-B.min.y,o={h,fl:B.min.y,L:legs()};for(const n of['Hips','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot','Spine','Head'])o[n]=wp(bone(n)).toArray().map(x=>+x.toFixed(3));return o};
window.root_b=n=>root.b['mixamorig'+n][1].toArray().map(x=>+x.toFixed(3));

// تصحيح هيكل أصحاب المعاطف: مفصل الورك والركبة في مكانهما، وتوزيع أوزان جديد للنصف السفلي
function rerig(){skel(root).pose();root.updateMatrixWorld(true);const m=bones(root),H=B.max.y-B.min.y,W={};for(const n in m)W[n]=wp(m[n]);
 const hy=.482*H,ky=.262*H,py=.515*H,g=n=>W['mixamorig'+n],h0=g('Hips').y,n0=g('Neck').y,cz=(g('LeftFoot').z+g('RightFoot').z)/2;
 for(const n of['Spine','Spine1','Spine2'])if(g(n))g(n).y=py+.02*H+(g(n).y-g('Spine').y)/(n0-g('Spine').y)*(n0-py-.02*H);
 g('Hips').set((g('LeftFoot').x+g('RightFoot').x)/2,py,cz+.03);
 for(const[n,q]of[['Left',1],['Right',-1]]){const f=g(n+'Foot'),mx=g('Hips').x;g(n+'UpLeg').set(mx+(f.x-mx)*.68,hy,cz+.03);g(n+'Leg').set(mx+(f.x-mx)*.88,ky,cz+.035)}
 const or=[];root.traverse(o=>o.isBone&&or.push(o));for(const b of or){b.position.copy(b.parent.worldToLocal(W[b.name].clone()));b.updateMatrixWorld(true)}
 root.traverse(o=>{if(!o.isSkinnedMesh)return;const k=o.skeleton,ix=n=>k.bones.indexOf(m['mixamorig'+n]),P=o.geometry.attributes.position,SI=o.geometry.attributes.skinIndex,SW=o.geometry.attributes.skinWeight,v=v3(0,0,0),I={};for(const n of['Hips','Spine','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase'])I[n]=ix(n);
  const low=new Set(Object.values(I));const nI=new Uint16Array(P.count*4),nW=new Float32Array(P.count*4);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix);const w={};let tot=0,lw=0;for(let j=0;j<4;j++){const a=SI.getComponent(i,j),b=SW.getComponent(i,j);if(b>0){w[a]=(w[a]||0)+b;tot+=b;if(low.has(a))lw+=b}}
   let out={};for(const a in w)out[a]=w[a]/tot;const L=lw/tot;
   // الذراعان واليدان يبقيان كما هما
   const arm=k.bones[+Object.keys(w).sort((a,b)=>w[b]-w[a])[0]].name;const isArm=/Arm|Hand|Shoulder|Head|Neck/.test(arm);
   if(!isArm&&v.y<py+.1*H){const mx=g('Hips').x,d=v.x-mx,yy=v.y;
    const up=sm((yy-(py-.02*H))/(.1*H));            // حوض ← جذع
    const th=1-sm((yy-(hy-.055*H))/(.075*H));       // حوض ← فخذ
    const kn=1-sm((yy-(ky-.035*H))/(.07*H));        // فخذ ← ساق
    const ft=1-sm((yy-.055*H)/(.03*H));
    const bl=yy>.33*H?.035*H:.008*H,l=sm((d+bl)/(2*bl));
    const lo={};const ad=(n,x)=>{if(x>1e-4&&I[n]>=0)lo[I[n]]=(lo[I[n]]||0)+x};
    ad('Hips',(1-th));for(const[n,q]of[['Left',l],['Right',1-l]]){const t=th*q;ad(n+'UpLeg',t*(1-kn));ad(n+'Leg',t*kn*(1-ft));const toe=sm((v.z-(g(n+'ToeBase').z-.03*H))/(.05*H));ad(n+'Foot',t*kn*ft*(1-toe));ad(n+'ToeBase',t*kn*ft*toe)}
    const mix={};for(const a in out){mix[a]=(mix[a]||0)+out[a]*up}for(const a in lo){mix[a]=(mix[a]||0)+lo[a]*(1-up)}out=mix}
   const e=Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,4),t=e.reduce((a,b)=>a+b[1],0);e.forEach(([a,b],j)=>{nI[i*4+j]=+a;nW[i*4+j]=b/t})}
  o.geometry.setAttribute('skinIndex',new T.BufferAttribute(nI,4));o.geometry.setAttribute('skinWeight',new T.BufferAttribute(nW,4));k.calculateInverses()})}

// وقفة عادية: القدمان متقاربتان، الركبتان مرتاحتان، وثقل الجسم ينتقل بهدوء
function stand(h,yaw,w){const hb=bone('Hips'),b=root.b,O=wp(hb).sub(v3(b.mixamorigHips[1].x,0,b.mixamorigHips[1].z)),f=v3(Math.sin(yaw),0,Math.cos(yaw)),rt=v3(Math.cos(yaw),0,-Math.sin(yaw)),z=G.userData.z||0;
 const X=v3(b.mixamorigHips[1].x,0,b.mixamorigHips[1].z+z);
 const q0=Q().setFromAxisAngle(f,-w*.05).multiply(Q().setFromAxisAngle(v3(0,1,0),yaw)).multiply(b.mixamorigHips[0]),qw=hb.getWorldQuaternion(Q()).slerp(q0,.8);hb.quaternion.copy(hb.parent.getWorldQuaternion(Q()).invert().multiply(qw));
 hb.position.copy(hb.parent.worldToLocal(X.clone().setY(b.mixamorigHips[1].y-.006*h).addScaledVector(rt,w*.018*h)));hb.updateMatrixWorld(true);
 for(const [n,sx] of [['Left',1],['Right',-1]]){const ft=bone(n+'Foot'),B0=b['mixamorig'+n+'Foot'],p=X.clone().setY(B0[1].y).addScaledVector(rt,sx*.062*h).addScaledVector(f,-.02*h+(sx>0?.02:-.012)*h);
  ik(bone(n+'UpLeg'),bone(n+'Leg'),ft,p,f.clone().addScaledVector(rt,sx*.2));wrot(ft,Q().setFromAxisAngle(v3(0,1,0),yaw+sx*.2).multiply(B0[0]).multiply(ft.getWorldQuaternion(Q()).invert()))}}

function tall(a,b,yaw){const rx=v3(Math.cos(yaw),0,-Math.sin(yaw));wrot(bone('Spine'),Q().setFromAxisAngle(rx,-a));wrot(bone('Neck'),Q().setFromAxisAngle(rx,-b*.4));wrot(bone('Head'),Q().setFromAxisAngle(rx,-b*.6))}
/* ===== الجيل الرابع: استقامة كاملة + قفص دائري ===== */
const RC=.5,TILT=14*Math.PI/180,BARS=[...Array(16)].map((_,i)=>(11.25+22.5*i)*Math.PI/180),D2=Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
let LOC=null,CX=0,CZ=0;
const start0=window.start;
window.start=n=>{const r=start0(n);LOC=root.order.map(b=>[b.quaternion.clone(),b.position.clone()]);CX=root.b.mixamorigHips[1].x;CZ=(root.b.mixamorigLeftFoot[1].z+root.b.mixamorigRightFoot[1].z)/2;const C=S4[n];if(C.path)plan(C);return r};
const fdir=y=>v3(Math.sin(y),0,Math.cos(y)),rdir=y=>v3(Math.cos(y),0,-Math.sin(y)),HH=()=>B.max.y-B.min.y;
function put(x,z,yaw){root.order.forEach((b,i)=>{b.quaternion.copy(LOC[i][0]);b.position.copy(LOC[i][1])});G.rotation.y=yaw;const c=Math.cos(yaw),s1=Math.sin(yaw);G.position.set(x-(CX*c+CZ*s1),0,z-(-CX*s1+CZ*c));G.updateMatrixWorld(true)}
const ry=a=>Q().setFromAxisAngle(v3(0,1,0),a);
// طبقة حركة مسجّلة: الذراعان كاملتان، والجذع بنسبة صغيرة ليبقى مستقيمًا
function mocap(name,t,yaw,o){src.m.stopAllAction();const a=src.c.find(a=>a.name===name);src.m.clipAction(a).reset().play();src.m.setTime(Math.min(t,a.duration-.001));src.R.updateMatrixWorld(true);
 for(const b of root.order){const n=b.name.slice(9),S=src.bn[b.name];if(!S)continue;let w=0;if(/^(Left|Right)(Arm|ForeArm|Hand)/.test(n))w=o.arms;else if(/Shoulder/.test(n))w=o.arms*.3;else if(/Spine/.test(n))w=o.torso;else if(/Neck|Head/.test(n))w=o.head;if(!w)continue;
  const g=ry(yaw).multiply(S.getWorldQuaternion(Q()).multiply(src.b[b.name][0].clone().invert()).multiply(root.b[b.name][0])),l=b.parent.getWorldQuaternion(Q()).invert().multiply(g);b.quaternion.slerp(l,w);b.updateMatrixWorld(true)}}
function hang(yaw,sw,k=1){const f=fdir(yaw),r=rdir(yaw);for(const[n,sx]of[['Left',1],['Right',-1]]){const A=bone(n+'Arm'),F=bone(n+'ForeArm'),H=bone(n+'Hand'),q=-sx*sw;
  aim(A,F,v3(0,-1,0).addScaledVector(r,sx*.17).addScaledVector(f,q*.55-.02));aim(F,H,v3(0,-1,0).addScaledVector(r,sx*.03).addScaledVector(f,q*.55+.16+Math.abs(sw)*.1));
  for(const g of['Index','Middle','Ring','Pinky'])for(const j of[1,2,3]){const b=bone(n+'Hand'+g+j);if(!b)continue;const I=bone(n+'HandIndex1')||bone(n+'HandMiddle1'),K=bone(n+'HandPinky1')||bone(n+'HandRing1');const up=wp(I).sub(wp(K)).normalize();wrot(b,ax(up.x,up.y,up.z,-sx*.22))}}}
function ikL(A,F,H,X,pole){const S=wp(A),a=S.distanceTo(wp(F)),b=wp(F).distanceTo(wp(H)),D=X.clone().sub(S),d=Math.min(D.length(),(a+b)*.9998);D.normalize();pole=pole.clone().sub(D.clone().multiplyScalar(pole.dot(D))).normalize();const ca=cl((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca);aim(A,F,D.clone().multiplyScalar(a*ca).add(pole.multiplyScalar(a*sa)));aim(F,H,S.clone().add(D.clone().multiplyScalar(d)).sub(wp(F)))}
function hips(h,yaw,dx,dy,dz,tilt=0,twist=0,pitch=0){const hb=bone('Hips'),p=wp(hb).addScaledVector(rdir(yaw),dx*h).addScaledVector(fdir(yaw),dz*h);p.y+=dy*h;hb.position.copy(hb.parent.worldToLocal(p));hb.updateMatrixWorld(true);if(tilt||twist||pitch){const f=fdir(yaw),r=rdir(yaw);wrot(hb,ax(f.x,0,f.z,tilt).multiply(ry(twist)).multiply(ax(r.x,0,r.z,pitch)))}}
function legsTo(L,R){for(const[n,sx,p]of[['Left',1,L],['Right',-1,R]]){const ft=bone(n+'Foot'),B0=root.b['mixamorig'+n+'Foot'],h=HH();
  ikL(bone(n+'UpLeg'),bone(n+'Leg'),ft,v3(p.x,B0[1].y+(p.y||0),p.z),fdir(p.yaw+sx*.12));const r=rdir(p.yaw);wrot(ft,ax(r.x,0,r.z,p.pitch||0).multiply(ry(p.yaw+sx*.13)).multiply(B0[0]).multiply(ft.getWorldQuaternion(Q()).invert()))}}
const rest=(x,z,yaw,sx,h)=>{const p=v3(x,0,z).addScaledVector(rdir(yaw),sx*.058*h).addScaledVector(fdir(yaw),(sx>0?.008:-.008)*h);return{x:p.x,z:p.z,yaw}};
function grip2(h,k,ang,yaw,w,hy=.72){if(w<=0)return;const n=k?'Right':'Left',sx=k?-1:1,S=snap(),H=bone(n+'Hand'),f=fdir(yaw),r=rdir(yaw);
 const P=v3(Math.sin(ang)*RC*h,B.min.y+h*(hy+(k?.018:0)),Math.cos(ang)*RC*h),fw=f.clone().addScaledVector(r,-sx*.1).add(v3(0,.12,0)).normalize();
 ik(bone(n+'Arm'),bone(n+'ForeArm'),H,P.clone().addScaledVector(fw,-h*.045).addScaledVector(r,sx*h*.008),v3(0,-1,0).addScaledVector(r,sx*.35).addScaledVector(f,-.25));
 const m=bone(n+'HandMiddle1'),I=bone(n+'HandIndex1')||m,K=bone(n+'HandPinky1')||bone(n+'HandRing1');
 wrot(H,basis(fw,v3(0,1,0).addScaledVector(r,sx*.15)).multiply(basis(wp(m).sub(wp(H)),wp(I).sub(wp(K))).invert()));
 const up=wp(I).sub(wp(K)).normalize();for(const g of['Index','Middle','Ring','Pinky'])[.95,1.2,.7].forEach((a,j)=>{const b=bone(n+'Hand'+g+(j+1));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*(a+(g==='Index'?.4:0))))});
 [.25,.45].forEach((a,j)=>{const b=bone(n+'HandThumb'+(j+2));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*a))});
 if(w<1)mixIn(S,1-w);return P}
// ===== مسار المشي: محطات مسك ثم مشي، مع خطوات ثابتة على الأرض =====
const ST=a=>({x:Math.sin(a)*.28,z:Math.cos(a)*.28,yaw:a});
function plan(C){let t=0;C.seg=C.path.map(([ty,a,d,face])=>{const o={ty,a:a*D2,d,face:face==null?null:face*D2,t0:t};t+=d;return o});C.D=t;C.seg.forEach((g,i)=>{if(g.ty==='w'){g.from=ST(C.seg[(i-1+C.seg.length)%C.seg.length].a);g.to=ST(C.seg[(i+1)%C.seg.length].a)}});
 C.at=t=>{t=((t%C.D)+C.D)%C.D;const g=C.seg.find(g=>t<g.t0+g.d)||C.seg.at(-1),u=(t-g.t0)/g.d;if(g.ty==='g')return{...ST(g.a),g,u};const m=sm(sm((u-.06)/.88)*.5+(cl((u-.06)/.88))*.5);const y=u<.5?lerp(g.from.yaw,g.face,sm(u/.38)):lerp(g.face,g.to.yaw,sm((u-.62)/.38));return{x:lerp(g.from.x,g.to.x,m),z:lerp(g.from.z,g.to.z,m),yaw:y,g,u}};
 const h=HH(),dt=1/60,N=Math.round(C.D/dt),tgt=(t,sx)=>{const p=C.at(t);return rest(p.x*h,p.z*h,p.yaw,sx,h)};let F=[tgt(-C.D,1),tgt(-C.D,-1)],sw=null,last=1;C.rec=[];
 for(let i=0;i<2*N;i++){const t=-C.D+i*dt;if(!sw){const e=[0,1].map(k=>{const q=tgt(t+.16,k?-1:1);return Math.hypot(q.x-F[k].x,q.z-F[k].z)/h+Math.abs(q.yaw-F[k].yaw)*.09});const o=1-last;let k=e[o]>.022?o:e[last]>.03?last:-1;if(k>=0){sw={k,t,a:F[k],b:tgt(t+C.sd+.17,k?-1:1),d:C.sd};last=k}}
  const cur=[{...F[0]},{...F[1]}];if(sw){const u=cl((t-sw.t)/sw.d),e=sm(u),L=Math.hypot(sw.b.x-sw.a.x,sw.b.z-sw.a.z)/h;cur[sw.k]={x:lerp(sw.a.x,sw.b.x,e),z:lerp(sw.a.z,sw.b.z,e),yaw:lerp(sw.a.yaw,sw.b.yaw,e),y:Math.sin(Math.PI*u)*h*(.018+L*.12),pitch:(Math.sin(Math.PI*Math.min(1,u*1.6))*.35-Math.sin(Math.PI*u)*.1)*Math.min(1,L*6)};if(u>=1){F[sw.k]=sw.b;sw=null}}
  if(i>=N)C.rec.push(cur)}}
const S4={
 mendel:{n:112,sd:.4,path:[['g',0,2.3],['w',0,1.35,90],['g',67.5,1.9],['w',0,2.35,-90],['g',-67.5,1.9],['w',0,1.35,75]],amp:.45,f:['Agree_Gesture',9.2,2.4]},
 suit:{n:96,sd:.36,path:[['g',0,3.1],['w',0,1.15,-85],['g',-45,2.7],['w',0,1.15,70]],amp:1.35,f:['Short_Breathe_and_Look_Around',2,2.4]},
 avery:{n:52,seat:1,c:'Agree_Gesture',t0:8.75,D:2,yaw:.6,f:['Agree_Gesture',9.2,2.4]},
 hershey:{n:48,c:'Talk_with_Hands_Open',t0:0,D:3.95,pos:[-.215,-.02],yaw:.5,hold:[1,-56.25],f:['Talk_with_Right_Hand_Open',.9,2.4]},
 chase:{n:60,c:'Listening_Gesture',t0:2.2,D:5,pos:[.215,-.02],yaw:-.45,hold:[0,56.25],f:['Short_Breathe_and_Look_Around',2,2.4]}};
window.spec=()=>S4[NAME].n;
function up4(h,yaw,p=0){const r=rdir(yaw);if(p)wrot(bone('Spine'),ax(r.x,0,r.z,p))}
function look(yaw,a,p=0){const r=rdir(yaw);wrot(bone('Neck'),ry(a*.4).multiply(ax(r.x,0,r.z,p*.4)));wrot(bone('Head'),ry(a*.6).multiply(ax(r.x,0,r.z,p*.6)))}
function walkPose(C,t,h){const p=C.at(t),e=.05,a1=C.at(t-e),a2=C.at(t+e),spd=Math.hypot(a2.x-a1.x,a2.z-a1.z)/(2*e);const ft=C.rec[Math.floor((((t%C.D)+C.D)%C.D)*60)%C.rec.length];
 put(p.x*h,p.z*h,p.yaw);const f=fdir(p.yaw),dl=((ft[0].x-ft[1].x)*f.x+(ft[0].z-ft[1].z)*f.z)/h,str=Math.abs(dl),lift=(ft[0].y||0)-(ft[1].y||0);
 let sh=0,sw=0,lk=0,wt=0,pr=0;if(p.g.ty==='g'){const u=p.u,T=p.g.d;wt=sm(u*T/.42)*(1-sm((u-1)*T/.42+1));const bu=cl((u*T-.5)/(T-1.35)),e=bu>0&&bu<1?Math.pow(Math.sin(Math.PI*bu),.7):0,n=Math.max(2,Math.round((T-1.35)*1.7));sh=Math.sin(2*Math.PI*n*bu)*e*C.amp;sw=Math.sin(Math.PI*n*bu)*e*C.amp;pr=e*C.amp;lk=C.amp<.6?Math.sin(2*Math.PI*u)*.35:Math.sin(2*Math.PI*cl((u-.62)/.38))*.28}
 hips(h,p.yaw,sw*.012-Math.sign(lift)*Math.min(1,Math.abs(lift)/(.03*h))*.008,-.002-str*str*.55-Math.abs(sh)*.003,sh*.022-pr*.006-.013,sw*.02,dl*.5+sw*.05,sh*.05);
 up4(h,p.yaw,sh*.04);wrot(bone('Spine1'),ry(-dl*.9));look(p.yaw,lk-sw*.08,-.02-sh*.07);
 hang(p.yaw,cl(dl*3.2,-1,1));legsTo(ft[0],ft[1]);
 const g=[0,0];if(wt>0){grip2(h,0,p.g.a+11.25*D2,p.yaw,wt);grip2(h,1,p.g.a-11.25*D2,p.yaw,wt);if(wt>.97){g[0]=p.g.a+11.25*D2;g[1]=p.g.a-11.25*D2;g.on=1}}
 return{x:p.x,z:p.z,g:g.on?g:null}}
function clipT(C,u){return C.t0+(C.seat?.5-.5*Math.cos(2*Math.PI*u)+.05*Math.sin(6*Math.PI*u):u)*C.D}
function blendClip(C,u,yaw,o){mocap(C.c,clipT(C,u),yaw,o);if(!C.seat&&C.c==='Listening_Gesture'&&u>.84){const a=sm((u-.84)/.16),P=snap();root.order.forEach((b,i)=>{b.quaternion.copy(LOC2[i][0]);b.position.copy(LOC2[i][1])});root.updateMatrixWorld(true);mocap(C.c,clipT(C,u)-C.D,yaw,o);const R=snap();root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0]).slerp(R[i][0],a)});root.updateMatrixWorld(true)}}
let LOC2=null;
function talkPose(C,u,h){const[x,z]=C.pos,s1=C.hold[0]?1:-1,w=Math.sin(2*Math.PI*u);put(x*h,z*h,C.yaw);hips(h,C.yaw,w*.012*s1,-.002,0,-w*.02*s1,0);LOC2=snap();blendClip(C,u,C.yaw,{arms:1,torso:.18,head:.35});look(C.yaw,C.hold[0]?.12:.12,(C.hold[0]?-.08:-.26)+Math.sin(4*Math.PI*u)*.05);
 legsTo(rest(x*h,z*h,C.yaw*.8,1,h),rest(x*h,z*h,C.yaw*.8,-1,h));grip2(h,C.hold[0],C.hold[1]*D2,lerp(C.yaw,C.hold[1]*D2,.5),1,.7);const g=[0,0];g[C.hold[0]]=C.hold[1]*D2;g.on=1;return{x,z,g}}
function seatPose(C,u,h){put(0,0,C.yaw);LOC2=snap();const L=legs(),f=fdir(C.yaw),r=rdir(C.yaw),hb=bone('Hips'),O=v3(0,0,0).addScaledVector(f,-.1*h);hb.position.copy(hb.parent.worldToLocal(O.clone().setY(L.an+L.sh+L.ho+.012*h)));hb.updateMatrixWorld(true);wrot(hb,ax(r.x,0,r.z,-.06));
 blendClip(C,u,C.yaw,{arms:1,torso:.15,head:.35});look(C.yaw,-.34+Math.sin(2*Math.PI*u)*.1,-.05+Math.sin(6*Math.PI*u)*.04);
 for(const[n,sx]of[['Left',1],['Right',-1]]){const ft=bone(n+'Foot'),B0=root.b['mixamorig'+n+'Foot'],p=O.clone().setY(B0[1].y).addScaledVector(r,sx*.08*h).addScaledVector(f,L.th*.93+(sx>0?.03:-.01)*h);ikL(bone(n+'UpLeg'),bone(n+'Leg'),ft,p,f.clone().add(v3(0,1.2,0)).addScaledVector(r,sx*.1));wrot(ft,ry(C.yaw+sx*.12).multiply(B0[0]).multiply(ft.getWorldQuaternion(Q()).invert()))}
 return{x:0,z:0,g:null}}
function free4(C,u,h){const y=C.pos?C.yaw*.4:C.seat?.12:0,w=Math.sin(2*Math.PI*u),[c,t0,D]=C.f,z=C.seat?.16*h:0;put(0,z,y);hips(h,y,w*.012,-.002,0,-w*.015);mocap(c,t0+D*(.5-.5*Math.cos(2*Math.PI*u))*.36,y,{arms:NAME==='suit'||NAME==='chase'?0:1,torso:.12,head:.25});if(NAME==='suit'||NAME==='chase')hang(y,0);look(y,w*.12+(NAME==='chase'?.1:0),(NAME==='chase'?-.16:-.05)+Math.sin(4*Math.PI*u)*.05);legsTo(rest(0,z,y,1,h),rest(0,z,y,-1,h))}
function chair4(C,h){if(C.seat&&!chair){chair=mkChair(h,0,0,B.min.y);chair.rotation.y=C.yaw;s.add(chair)}}
function render4(h,x,z){root.updateMatrixWorld(true);c=new T.OrthographicCamera(-h*.5,h*.5,h*.6428,-h*.6428,.01,h*20);const y=B.min.y+h*.5;c.position.set(x,y+5*h*Math.sin(TILT),z+5*h*Math.cos(TILT));c.lookAt(x,y,z);c.updateMatrixWorld(true);r.setClearColor(0,0);r.render(s,c);return r.domElement.toDataURL('image/png')}
window.shot4=(kind,u)=>{const C=S4[NAME],h=HH();chair4(C,h);let m={x:0,z:0,g:null};const lp=u=>C.path?walkPose(C,u*C.D,h):C.seat?seatPose(C,u,h):talkPose(C,u,h);
 if(kind==='g')m=lp(u);if(kind==='i')free4(C,u,h);
 if(kind==='f'){const m0=lp(0),y0=G.rotation.y,p0=G.position.clone().add(v3(-m0.x*h,0,-m0.z*h)),P=snap();free4(C,0,h);const a=sm(u),y1=G.rotation.y,p1=G.position.clone();G.rotation.y=lerp(y0,y1,a);G.position.lerpVectors(p0,p1,a);root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0].slerp(b.quaternion,a));b.position.copy(P[i][1].lerp(b.position,a))});G.updateMatrixWorld(true)}
 const im=render4(h,m.x*h,m.z*h);let hp=null;if(m.g)hp=[0,1].map(k=>{if(!m.g[k])return 0;const q=v3(Math.sin(m.g[k])*RC*h,B.min.y+h*((C.hold?.7:.72)+(k?.018:0)),Math.cos(m.g[k])*RC*h).project(c);return[Math.round((q.x+1)*560),Math.round((1-q.y)*720)]});
 const fl=v3(m.x*h,B.min.y,m.z*h).project(c);return[im,[+m.x.toFixed(4),+m.z.toFixed(4),hp],(1-fl.y)*720]};
window.S4x=n=>S4[n].path?S4[n].D:S4[n].seat?4.6:S4[n].D;
