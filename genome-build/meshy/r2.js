import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
let r,s,c,mx,root,dur;
window.load=async(f)=>{if(!r){r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1120,1440);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;document.body.appendChild(r.domElement)}
 s=new T.Scene();const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.55;
 const k=new T.DirectionalLight(0xfff4e6,2.2);k.position.set(2,3,4);s.add(k);const b=new T.DirectionalLight(0x9fc8ff,2);b.position.set(-3,3,-3);s.add(b);
 const g=await new GLTFLoader().loadAsync(f);root=g.scene;s.add(root);root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.metalness=Math.min(o.material.metalness,.1)}});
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
window.shot=(kind,u,name)=>{const C=CFG[name],h=B.max.y-B.min.y;reset();const c0=wp(bone('Hips')),cx=c0.x,cz=c0.z;
 const br=Math.sin(u*Math.PI*4);
 if(kind==='g'||kind==='f'){const U=kind==='f'?0:u,e=U<.56?Math.pow(Math.sin(Math.PI*U/.56),.8):0,w=2*Math.PI*C.n*U/.56,sh=Math.sin(w)*e*C.a,lg=Math.sin(w-.8)*e*C.a;
  const lk=(sm((U-.55)/.09)*(1-sm((U-.72)/.1))-sm((U-.74)/.1)*(1-sm((U-.9)/.1)))*C.l;
  body(h,{sx:lk*.012+e*Math.sin(w/2)*.024,dip:.012+e*.018-sh*.012,z:-.012-e*.012+sh*.032,p:.05+e*.03+sh*.17+(1-e)*br*.012,t:lk*.12+e*Math.sin(w/2)*.13,look:lk*.6+(1-Math.abs(lk))*Math.sin(w/2)*e*.12,hp:-.06-lg*.16-e*.04+(1-e)*br*.015,r:-lk*.05-e*Math.sin(w/2)*.07});grip(h,C,cx,cz)}
 if(kind==='f'){const gq=root.R.map(([b])=>[b.quaternion.clone(),b.position.clone()]);reset();const a=sm(u*1.02);
  const n=0;body(h,{sx:0,dip:.004,z:0,p:.02,t:0,look:0,hp:0});root.R.forEach(([b],i)=>{b.quaternion.copy(gq[i][0].slerp(b.quaternion,a));b.position.copy(gq[i][1].lerp(b.position,a))})}
 if(kind==='i'){const nod=Math.pow(Math.max(0,Math.sin(Math.PI*cl(u/.5))),2);body(h,{sx:Math.sin(u*2*Math.PI)*.006,dip:.004,z:0,p:.02+nod*.1+Math.sin(u*4*Math.PI)*.01*(1-nod),t:0,look:Math.sin(u*2*Math.PI)*.08,hp:nod*.2})}
 root.updateMatrixWorld(true);
 const y=(B.max.y+B.min.y)/2;c=new T.OrthographicCamera(-h*.5,h*.5,h*.6428,-h*.6428,.01,h*20);c.position.set(cx,y+h*.1,cz+h*5);c.lookAt(cx,y,cz);r.setClearColor(0,0);r.render(s,c);return r.domElement.toDataURL('image/png')};
