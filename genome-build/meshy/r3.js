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
window.start=n=>{NAME=n;root.own=null;G.rotation.y=0;root.b=bind(root);root.bn=bones(root);root.order=[];root.traverse(o=>o.isBone&&root.order.push(o));if(chair){s.remove(chair);chair=null}return Object.keys(root.bn).length};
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
 suit:{c:'Short_Breathe_and_Look_Around',t0:1.2,D:4,n:48,yaw:0,shake:1,g:()=>[1,1],f:['Short_Breathe_and_Look_Around',2,2.4]},
 avery:{c:'Agree_Gesture',t0:3.4,D:5.5,n:66,yaw:.72,seat:1,g:()=>[0,0],f:['Agree_Gesture',9.2,2.4]},
 hershey:{c:'Talk_with_Hands_Open',t0:0,D:3.95,n:48,yaw:.5,wrap:1,g:()=>[0,1],f:['Agree_Gesture',9.2,2.4]},
 chase:{c:'Listening_Gesture',t0:2.2,D:5,n:60,yaw:-.24,fix:1,g:()=>[1,0],f:['Talk_with_Hands_Open',.8,2.4]}};
const M=(x,y,z,col,X,Y,Z)=>{const m=new T.Mesh(new T.BoxGeometry(x,y,z),new T.MeshStandardMaterial({color:col,roughness:.75}));m.position.set(X,Y,Z);return m};
function mkChair(h,X,Z,fy){const C=new T.Group(),w=.25*h,L=legs(),sy=L.an-fy+L.sh-.028*h,k=.018*h,c1=0x8a5a2c,c2=0x6e4420;C.add(M(w,.03*h,w,c1,0,sy,0));for(const a of[-1,1]){for(const b of[-1,1])C.add(M(k,sy,k,c2,a*(w/2-k),sy/2,b*(w/2-k)));C.add(M(k,.3*h,k,c2,a*(w/2-k),sy+.15*h,-w/2+k))}for(const q of[.12,.2,.28])C.add(M(w,.035*h,k*.7,c1,0,sy+q*h,-w/2+k));C.position.set(X,fy,Z);return C}
function grip1(h,k,g,w,P0){const n=k?'Right':'Left',sx=k?-1:1;if(w<=0)return;const S=snap(),H=bone(n+'Hand'),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;
 const P=v3(X+sx*h*.1875*g,B.min.y+h*(.725+(k?.018:0)),Z+h*.2),fw=v3(-sx*.1,.12,1).normalize();
 ik(bone(n+'Arm'),bone(n+'ForeArm'),H,P.clone().sub(fw.clone().multiplyScalar(h*.045)).add(v3(sx*h*.008,0,0)),v3(sx*.45,-1,-.25));
 const m=bone(n+'HandMiddle1'),I=bone(n+'HandIndex1')||m,K=bone(n+'HandPinky1')||bone(n+'HandRing1');
 wrot(H,basis(fw,v3(sx*.15,1,0)).multiply(basis(wp(m).sub(wp(H)),wp(I).sub(wp(K))).invert()));
 const up=wp(I).sub(wp(K)).normalize();for(const f of ['Index','Middle','Ring','Pinky'])[1.05,1.35,.8].forEach((a,j)=>{const b=bone(n+'Hand'+f+(j+1));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*(a+(f==='Index'?.45:0))))});
 [.25,.45].forEach((a,j)=>{const b=bone(n+'HandThumb'+(j+2));if(b)wrot(b,ax(up.x,up.y,up.z,-sx*a))});
 if(w<1)mixIn(S,1-w)}
function legs(){const b=root.b,d=(x,y)=>b['mixamorigLeft'+x][1].distanceTo(b['mixamorigLeft'+y][1]);return{th:d('UpLeg','Leg'),sh:d('Leg','Foot'),an:b.mixamorigLeftFoot[1].y,ho:b.mixamorigHips[1].y-b.mixamorigLeftUpLeg[1].y}}
function seatIt(h,yaw){const L=legs();const hb=bone('Hips'),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z,fy=B.min.y;
 const f=v3(Math.sin(yaw),0,Math.cos(yaw)),rt=v3(Math.cos(yaw),0,-Math.sin(yaw));
 const q0=Q().setFromAxisAngle(v3(0,1,0),yaw).multiply(root.b.mixamorigHips[0]),qw=hb.getWorldQuaternion(Q()).slerp(q0,.75);hb.quaternion.copy(hb.parent.getWorldQuaternion(Q()).invert().multiply(qw));
 hb.position.copy(hb.parent.worldToLocal(v3(X,L.an+L.sh*1.0+L.ho,Z).addScaledVector(f,-.07*h)));hb.updateMatrixWorld(true);
 for(const [n,sx] of [['Left',1],['Right',-1]]){const ft=bone(n+'Foot'),y=root.b['mixamorig'+n+'Foot'][1].y;const p=v3(X,y,Z).addScaledVector(rt,sx*.075*h).addScaledVector(f,L.th*.93-.07*h+sx*.03*h);
  ik(bone(n+'UpLeg'),bone(n+'Leg'),ft,p,f.clone().multiplyScalar(1).add(v3(0,.9,0)).addScaledVector(rt,sx*.12));const q=Q().setFromAxisAngle(v3(0,1,0),yaw+sx*.12).multiply(root.b['mixamorig'+n+'Foot'][0]);wrot(ft,q.multiply(ft.getWorldQuaternion(Q()).invert()))}}
function loopPose(C,u,h){G.rotation.y=C.yaw;G.position.set(0,0,0);const X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;G.position.set(X-(X*Math.cos(C.yaw)+Z*Math.sin(C.yaw)),0,Z-(-X*Math.sin(C.yaw)+Z*Math.cos(C.yaw)));G.updateMatrixWorld(true);
 const t=C.t0+u*C.D;setSrcOrigin(C.c,C.t0+C.D/2);base(C.c,t);if(!C.wrap&&u>.86){const a=sm((u-.86)/.14),P=snap();base(C.c,t-C.D);const Q2=snap();root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0]).slerp(Q2[i][0],a);b.position.copy(P[i][1]).lerp(Q2[i][1],a)});root.updateMatrixWorld(true)}
 if(C.fix)lookUp();if(C.seat){seatIt(h,C.yaw);const rx=v3(Math.cos(C.yaw),0,-Math.sin(C.yaw));wrot(bone('Spine'),Q().setFromAxisAngle(rx,-.16));wrot(bone('Spine1'),Q().setFromAxisAngle(rx,-.12));wrot(bone('Neck'),ax(0,1,0,-.2).multiply(ax(1,0,0,-.1)));wrot(bone('Head'),ax(0,1,0,-.28).multiply(ax(1,0,0,-.14)))}
 if(C.shake){const e=u<.5?Math.pow(Math.sin(Math.PI*u/.5),.8):0,w=2*Math.PI*3*u/.5,s1=Math.sin(w)*e,lg=Math.sin(w-.8)*e,lk=(sm((u-.52)/.08)*(1-sm((u-.7)/.1))-sm((u-.72)/.1)*(1-sm((u-.9)/.1)))*-1;
  body(h,{sx:lk*.012+e*Math.sin(w/2)*.024,dip:.012+e*.018-s1*.012,z:-.012-e*.012+s1*.034,p:.05+e*.03+s1*.18,t:lk*.12+e*Math.sin(w/2)*.13,look:lk*.6,hp:-.06-lg*.17,r:-lk*.05-e*Math.sin(w/2)*.07})}
 const pr=NAME==='hershey'||NAME==='chase',gw=C.g(u);grip1(h,0,1,gw[0]);grip1(h,1,1,gw[1]);return gw}
function freePose(C,u,h){const [c,t0,D]=C.f,z=C.seat?.2*h:0;G.rotation.y=C.yaw*.35;const y=G.rotation.y,X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z;G.position.set(X-(X*Math.cos(y)+Z*Math.sin(y)),0,Z-(-X*Math.sin(y)+Z*Math.cos(y))+z);G.updateMatrixWorld(true);
 const t=t0+D*(.5-.5*Math.cos(2*Math.PI*u))*.36;setSrcOrigin(c,t0+D/2);base(c,t);if(C.fix)lookUp()}
function lookUp(){wrot(bone('Neck'),ax(0,1,0,.06).multiply(ax(1,0,0,-.16)));wrot(bone('Head'),ax(0,1,0,.1).multiply(ax(1,0,0,-.2)))}
const wsnap=()=>root.order.map(b=>[b.quaternion.clone(),b.position.clone()]);
window.shot3=(kind,u)=>{const C=SP[NAME],h=B.max.y-B.min.y;let gw=[0,0];
 if(C.seat&&!chair){chair=mkChair(h,root.b.mixamorigHips[1].x-Math.sin(C.yaw)*.04*h,root.b.mixamorigHips[1].z-Math.cos(C.yaw)*.04*h,B.min.y);chair.rotation.y=C.yaw;s.add(chair)}
 if(kind==='g')gw=loopPose(C,u,h);
 if(kind==='i')freePose(C,u,h);
 if(kind==='f'){loopPose(C,0,h);const y0=G.rotation.y,p0=G.position.clone(),P=wsnap();freePose(C,0,h);const a=sm(u),y1=G.rotation.y,p1=G.position.clone();G.rotation.y=y0+(y1-y0)*a;G.position.lerpVectors(p0,p1,a);root.order.forEach((b,i)=>{b.quaternion.copy(P[i][0].slerp(b.quaternion,a));b.position.copy(P[i][1].lerp(b.position,a))});G.updateMatrixWorld(true)}
 const im=render(h),X=root.b.mixamorigHips[1].x,Z=root.b.mixamorigHips[1].z,pj=q=>{q.project(c);return[(q.x+1)*560,(1-q.y)*720]};return[im,gw,pj(v3(X+h*.1875,B.min.y+h*.725,Z+h*.2)),pj(v3(X-h*.1875,B.min.y+h*.743,Z+h*.2)),pj(v3(X,B.min.y,Z))]};
window.spec=()=>SP[NAME].n;
