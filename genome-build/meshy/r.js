import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
let r,s,c,mx,root,dur;
window.load=async(f)=>{if(!r){r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(700,900);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;document.body.appendChild(r.domElement)}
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
window.shot=(u,yaw,ph)=>{if(root.R)root.R.forEach(([b,q])=>b.quaternion.copy(q));else{mx.setTime(0.0001);root.R=[];root.traverse(o=>o.isBone&&root.R.push([o,o.quaternion.clone()]))}root.updateMatrixWorld(true);const h=B.max.y-B.min.y,P=u*Math.PI*2;
 const pull=Math.sin(P*3)*(u<.62?1:.25),look=Math.sin(P+ph)*.55;
 wrot(bone('Spine'),ax(1,0,0,.06+pull*.13));wrot(bone('Spine1'),ax(0,1,0,look*.22+(window.TW||0)));
 wrot(bone('Neck'),ax(0,1,0,look*.5));wrot(bone('Head'),ax(0,1,0,look*.5).multiply(ax(1,0,0,-.05-pull*.1)));
 const c0=wp(bone('Spine2')||bone('Spine1'));
 for(const [n,sx] of [['Left',1],['Right',-1]]){const A=bone(n+'Arm'),F=bone(n+'ForeArm'),H=bone(n+'Hand'),S=wp(A),E=wp(F),W=wp(H),a=S.distanceTo(E),b=E.distanceTo(W);
  const X=new T.Vector3(sx*h*.135+(B.max.x+B.min.x)/2*0+wp(bone('Hips')).x,B.min.y+h*.735+(sx>0?.012:-.012)*h,wp(bone('Hips')).z+h*.235);
  const D=X.clone().sub(S);let d=Math.min(D.length(),(a+b)*.98);D.normalize();
  const pole=new T.Vector3(sx*.55,-1,-.15);pole.sub(D.clone().multiplyScalar(pole.dot(D))).normalize();
  const ca=(a*a+d*d-b*b)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));
  const el=S.clone().add(D.clone().multiplyScalar(a*ca)).add(pole.multiplyScalar(a*sa));
  aim(A,F,el.clone().sub(S));aim(F,H,S.clone().add(D.multiplyScalar(d)).sub(wp(F)));
  const M=bone(n+'HandMiddle1')||bone(n+'HandIndex1')||H.children[0];if(M)aim(H,M,new T.Vector3(-sx*.35,.75,.45));
 }
 root.updateMatrixWorld(true);
 const y=(B.max.y+B.min.y)/2;c=new T.OrthographicCamera(-h*.5,h*.5,h*.6428,-h*.6428,.01,h*20);const cx=(B.max.x+B.min.x)/2,cz=(B.max.z+B.min.z)/2;c.position.set(cx+Math.sin(yaw)*h*5,y+h*.25,cz+Math.cos(yaw)*h*5);c.lookAt(cx,y,cz);r.setClearColor(0,0);r.render(s,c);return r.domElement.toDataURL('image/png')};
