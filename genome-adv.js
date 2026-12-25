/* حارسة الجينوم – المرحلة الأولى: التحديات كما اتفقنا عليها
   الفقاعة والشاشة ← أشعة زوراك ← مسح الكتب ← البطاقة ← جندي زوراك ← الرقم في القفل ← القفص ← النيوكليوسوم ← القفل الأول */
(function(){
const SCI=[
 {n:'مندل',good:['أسّس علم الوراثة','اكتشافاته عام 1850م'],bad:'حدّد تركيب النيوكليوتيد',code:[3,7],v:'q0',end:'a06',t:'مندل: أسّس علم الوراثة باكتشافاته عام 1850م، وبيّن أهمّ الأسس في توارث الصفات.'},
 {n:'غريفيث',good:['تجاربه أولى التجارب البارزة','بحث عن المادة الوراثية'],bad:'أسّس علم الوراثة عام 1850م',code:[5,2],v:'q1',end:'a09',t:'غريفيث: تجاربه أولى التجارب البارزة في البحث عن المادة الوراثية.'},
 {n:'أفري ومساعديه',good:['تجاربهم بعد تجارب غريفيث','بحثوا عن المادة الوراثية'],bad:'البروتين هو المادة الوراثية',code:[9,4],v:'q2',end:'a12',t:'أفري ومساعدوه: أجروا التجارب البارزة الثانية، بعد تجارب غريفيث.'},
 {n:'هيرشي وتشيس',good:['وأخيرًا تجاربهما','العامل الوراثي يتركّز في DNA'],bad:'الهستون يحمل الصفات الوراثية',code:[6,1],v:'q3',end:'a16',t:'هيرشي وتشيس: وأخيرًا تجاربهما، وقد توصّلت التجارب إلى أن العامل الوراثي يتركّز في DNA.'}];
const css=`#adv{position:fixed;inset:0;z-index:2147482000;background:#05060f;display:flex;flex-direction:column;direction:rtl;font-family:Tajawal,"Segoe UI",Tahoma,Arial,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#advTop{flex:none;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;background:#0a0d22;font-size:14px;font-weight:700}
#advTop>*{background:#151a3a;border-radius:9px;padding:4px 9px}
#advTop button{border:2px solid #ffd76a;color:#ffd76a;background:#1a1838;font:bold 14px inherit;min-height:36px;min-width:42px}
#advPow{flex:1;min-width:110px;position:relative;overflow:hidden;text-align:center;z-index:0}#advPow i{position:absolute;inset:0 0 0 auto;background:linear-gradient(90deg,#19c3ff,#2c6bff);z-index:-1;transition:width .3s}#advPow.low i{background:#e0304a}
#advGoal{width:100%;display:flex;gap:6px;padding:5px 9px}#advGoal b{color:#ffd76a}#advGoal span{flex:1}
#advBox{position:relative;flex:1;min-height:0;overflow:hidden}#advC{position:absolute;inset:0;width:100%;height:100%;display:block}
#advPad{flex:none;display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#0a0d22;min-height:74px}
#advPad button{flex:1;border:2px solid #5ad1ff;background:#122052;color:#fff;border-radius:14px;font:800 16px/1.2 inherit;font-family:inherit;padding:6px 4px}
#advPad button:active{background:#2a57c8}#advPad button.f{background:#8d1230;border-color:#ff8aa0}#advPad button.h{border-color:#7dffb0;background:#0f4a33}#advPad button:disabled{opacity:.35}
#advSay{flex:none;min-height:56px;padding:8px 14px;background:#121840;border-top:3px solid #5ad1ff;font-size:17px;line-height:1.55;font-weight:700;text-align:center;display:flex;align-items:center;justify-content:center}
.advP{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px;background:#03051299}
.advP>div{width:min(480px,100%);max-height:100%;overflow:auto;background:#0b1236;border:3px solid #5ad1ff;border-radius:20px;padding:16px;text-align:center;box-shadow:0 0 40px #5ad1ff88}
.advP h3{font-size:20px;color:#ffd76a;margin:0 0 10px}.advP p{font-size:19px;line-height:1.6;font-weight:800;background:#162560;border-radius:12px;padding:10px;margin:8px 0}
.advP button{font:800 18px inherit;font-family:inherit;border:0;border-radius:13px;padding:13px;margin-top:8px;width:100%;background:#ffd76a;color:#1a1200}
.advP .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.advP .two button.b{background:#39427a;color:#fff}
.advP.bad>div{border-color:#ff5570;box-shadow:0 0 50px #ff5570}.advP.ok>div{border-color:#6bff9a;box-shadow:0 0 50px #6bff9a}
.advP .cnt{font-size:64px;font-weight:900;color:#ff5570;line-height:1.1}
.keys{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;direction:ltr}.keys button{padding:12px 0;font-size:22px;background:#26357c;color:#fff}
.slots{display:flex;gap:12px;justify-content:center;direction:ltr}.slots b{width:64px;height:72px;border:3px solid #ffd76a;border-radius:12px;font-size:42px;display:grid;place-items:center;background:#050819}
@media(orientation:landscape) and (max-height:520px){#adv{display:grid;grid-template:auto 1fr auto/1fr 190px;grid-template-areas:"t t" "b p" "s p"}#advTop{grid-area:t}#advBox{grid-area:b}#advPad{grid-area:p;flex-wrap:wrap;align-content:center}#advPad button{flex:1 1 44%;min-height:58px}#advSay{grid-area:s;min-height:44px;font-size:15px;padding:4px 10px}#advGoal{width:auto;flex:2}.advP>div{padding:10px 14px}.advP p{font-size:16px;padding:6px;margin:5px 0}.advP h3{margin:0 0 4px;font-size:17px}.advP button{padding:9px}.keys{grid-template-columns:repeat(10,1fr)}.slots b{width:48px;height:50px;font-size:30px}}`;
const $=s=>document.querySelector(s),R=Math.random,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const IM={};['soldier.webp','hero-back.webp','sci0.webp','sci1.webp','sci2.webp','sci3.webp','sci3b.webp','zorak.webp'].forEach(f=>{const i=new Image();i.src='genome-img/'+f;IM[f.split('.')[0]]=i});
let A=null,ctx,W=1,H=1,raf=0,last=0,shelf=null;
/* ---------- صوت ---------- */
let AC=null;const voice=new Audio();
function say(t,v){if(t)$('#advSay').textContent=t;if(!v||A.mute)return Promise.resolve();
 return new Promise(ok=>{let d=0;const f=()=>{if(!d){d=1;ok()}};voice.onended=voice.onerror=f;voice.src='genome-snd/'+v+'.mp3';const p=voice.play();if(p&&p.catch)p.catch(f);setTimeout(f,14000)})}
function snd(f0,f1,d,type,vol){if(A&&A.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}catch(e){}}
const S={laser:()=>snd(1500,180,.22,'sawtooth',.09),hit:()=>snd(220,50,.4,'square',.12),good:()=>{snd(620,900,.16);setTimeout(()=>snd(900,1300,.2),130)},jump:()=>snd(260,620,.2),growl:()=>snd(130,45,.6,'sawtooth',.13),scan:()=>snd(300,2100,2.2,'sine',.06),lock:()=>{snd(900,80,.5,'triangle',.2);setTimeout(()=>snd(300,40,.5,'square',.1),90)}};
const wait=s=>new Promise(ok=>{A.waits.push([A.t+s,ok])});
function until(f){return new Promise(ok=>A.untils.push([f,ok]))}
/* ---------- الشاشة ---------- */
function open(){
 if(!$('#advCss')){const s=document.createElement('style');s.id='advCss';s.textContent=css;document.head.appendChild(s)}
 const d=document.createElement('div');d.id='adv';
 d.innerHTML=`<div id="advTop"><button id="advX">✕ خروج</button><button id="advPs">❚❚</button><button id="advMu">🔊</button><div id="advPow"><i></i><span>طاقة الليزر</span></div><div id="advMis"></div><div id="advHlp"></div><div id="advGoal"></div></div>
 <div id="advBox"><canvas id="advC"></canvas><div id="advPop"></div></div><div id="advSay"></div>
 <div id="advPad"><button data-k="r">▶<br>يمين</button><button data-k="j" >⤒<br>اقفزي</button><button data-k="f" class="f">⚡<br>ليزر</button><button data-k="s" class="h">🛸<br>الصحن</button><button data-k="l">◀<br>يسار</button></div>`;
 document.body.appendChild(d);ctx=$('#advC').getContext('2d');size();
 addEventListener('resize',size);addEventListener('keydown',key);
 $('#advX').onclick=()=>{pause(true);pop(`<h3>الخروج من التحديات؟</h3><p>سيضيع تقدّمكِ في هذه المحاولة.</p><div class="two"><button data-r="1">نعم، خروج</button><button class="b" data-r="0">أكملي اللعب</button></div>`,1).then(r=>{pause(false);if(r==='1')close(false)})};
 $('#advPs').onclick=()=>pause(!A.paused);
 $('#advMu').onclick=()=>{A.mute=!A.mute;$('#advMu').textContent=A.mute?'🔇':'🔊';if(A.mute)voice.pause()};
 $('#advPad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();act(b.dataset.k)}});
 $('#advC').addEventListener('pointerdown',e=>{const r=$('#advC').getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)});
 $('#advC').addEventListener('pointermove',e=>{if(!A||!A.wrap||!(e.buttons||e.pointerType==='touch'))return;const r=$('#advC').getBoundingClientRect();turn(e.clientX-r.left,e.clientY-r.top)});
 $('#advC').addEventListener('pointerup',()=>{if(A&&A.wrap)A.wrap.la=null});
}
function pause(p){A.paused=p;$('#advPs').textContent=p?'▶':'❚❚';if(p)voice.pause();else if(voice.src&&!voice.ended&&voice.currentTime>0&&!A.mute)voice.play().catch(()=>{})}
function close(done){cancelAnimationFrame(raf);voice.pause();removeEventListener('resize',size);removeEventListener('keydown',key);const a=A;A=null;const d=$('#adv');if(d)d.remove();a.end(done,a)}
function size(){const c=$('#advC');if(!c)return;const b=$('#advBox').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0);shelf=null;if(A&&A.books)place()}
function key(e){const k={ArrowRight:'r',ArrowLeft:'l',ArrowUp:'j',' ':'f',s:'s'}[e.key];if(k){e.preventDefault();act(k)}}
function pop(h,over,cls){return new Promise(ok=>{const p=document.createElement('div');p.className='advP '+(cls||'');p.innerHTML='<div>'+h+'</div>';if(over)p.style.zIndex=5;$('#advPop').appendChild(p);p.onclick=e=>{const b=e.target.closest('[data-r]');if(b){p.remove();ok(b.dataset.r)}};p._x=v=>{p.remove();ok(v)};A.pop=p})}
function hud(){if(!A)return;$('#advPow i').style.width=A.pow*100+'%';$('#advPow').classList.toggle('low',A.pow<.4);$('#advMis').textContent='الأخطاء '+A.mis+' من 3';$('#advHlp').textContent='🛸 '+A.helps;$('#advPad [data-k=s]').disabled=!A.helps;
 const c=A.cur;$('#advGoal').style.display=c?'':'none';if(c)$('#advGoal').innerHTML=`<b>مفتاح قفص ${c.n}:</b><span>${[0,1].map(i=>A.got[i]?'✅ '+A.got[i]:'❔').join(' &nbsp; ')}</span>`}
/* ---------- الأفعال ---------- */
function act(k){if(!A||A.paused)return;const h=A.h;
 if(k==='r')h.tx=cl(h.tx+.5,-1,1);else if(k==='l')h.tx=cl(h.tx-.5,-1,1);
 else if(k==='j'){if(h.y<=0){h.vy=2.35;S.jump()}}
 else if(k==='f'){const s=A.sol;fire(s&&!s.dead?px(s.x,s.z):[W/2,H*.3],!!s&&!s.dead)}
 else if(k==='s'){const s=A.sol;if(s&&!s.dead&&A.helps>0){A.helps--;hud();S.laser();const p=px(s.x,s.z);A.beams.push({a:[A.sx,A.sy],b:[p[0],p[1]-p[2]*H*.26],t:.3,c:'#6bffd0'});s.hp=0;kill(s);if(!A.helps&&!A.hg){A.hg=1;say('انتهت طاقة الصحن الطائر للمساعدة.. عليكِ أن تقاتلي وحدكِ!','b06')}}}}
function tap(x,y){if(!A||A.paused)return;
 if(A.pick){const b=A.books.find(b=>b.lit&&!b.gone&&Math.abs(x-b.x)<Math.max(30,b.w)&&Math.abs(y-b.y)<Math.max(46,b.h));if(b){const p=A.pick;A.pick=null;p(b)}return}
 if(A.wrap){const s=A.sol;if(s&&!s.dead){const p=px(s.x,s.z);if(Math.hypot(x-p[0],y-(p[1]-p[2]*H*.24))<p[2]*H*.34+30){fire(p,true);return}}A.wrap.la=null;turn(x,y);return}
 if(A.shootLock){const f=A.shootLock;A.shootLock=null;A.beams.push({a:gun(),b:[W/2,H*.27],t:.35,c:'#ff3355'});S.laser();f();return}
 const s=A.sol;if(s&&!s.dead){const p=px(s.x,s.z);fire([x,y],Math.hypot(x-p[0],(y-(p[1]-p[2]*H*.24))*.7)<p[2]*H*.26+26,true)}
 else if(A.run){if(x<W*.33)act('l');else if(x>W*.67)act('r');else act('j')}}
function gun(){const p=px(A.h.x,0);return[p[0]+W*.03,p[1]-H*.24-A.h.y*H*.16]}
function fire(p,hit,raw){if(A.cd>0)return;A.cd=.42;S.laser();const s=A.sol;const b=raw?p:[p[0],p[1]-(p[2]||0)*H*.24];A.beams.push({a:gun(),b,t:.2,c:'#ff3355'});if(hit&&s&&!s.dead){s.hp--;s.fl=.2;s.z=Math.min(1,s.z+.1);if(s.hp<=0)kill(s)}}
function kill(s){s.dead=.7;for(let i=0;i<26;i++){const p=px(s.x,s.z);A.fx.push({x:p[0],y:p[1]-p[2]*H*.24,vx:(R()-.5)*320,vy:(R()-.7)*300,t:.8,c:['#ff7a3c','#ffd76a','#59ff8a'][i%3]})}S.hit()}
async function mistake(){A.mis++;A.tot++;A.pow=Math.max(.05,A.pow-.34);A.sh=.5;S.hit();hud();if(A.mis>=3)await rescue()}
async function rescue(){A.resc++;const s=A.sol;if(s)s.dead=s.dead||.01;A.bub=1;A.fly=1;await say('ثلاثة أخطاء! خاف الصحن الطائر على حياة الحارسة، فوضعها في فقاعة، وأنزلها إلى الأرض بهدوء.','b07');A.fly=0;A.pow=1;A.mis=0;hud();await wait(1);A.bub=0}
/* ---------- المنظور ---------- */
function px(x,z){const s=lerp(1,.4,z);return[W/2+x*W*.34*lerp(1,.62,z),lerp(H*.95,H*.56,Math.pow(z,.8)),s]}
/* ---------- القصة ---------- */
async function story(){
 for(let i=0;i<4&&A;i++){await cage(i);if(!A)return}
 await wrapDNA();if(!A)return;
 A.lock=1;A.shootLock=null;say('اكتمل النيوكليوسوم! اضغطي على القفل الأول لتطلقي الليزر عليه.','a20');await new Promise(ok=>A.shootLock=ok);S.lock();A.lock=2;for(let i=0;i<40;i++)A.fx.push({x:W/2,y:H*.27,vx:(R()-.5)*500,vy:(R()-.6)*420,t:1.2,c:'#ffd76a'});
 await wait(.8);await say('تحطّم القفل الأول! لكنّ الباب حاسوبٌ لا يُفتح إلا لمن تجيب عن أسئلته.','a21');if(A)close(true)}
async function cage(i){const c=SCI[i];A.i=i;A.cur=c;A.got=[];A.mis=0;A.op=0;A.wall=0;A.books=null;A.h.tx=-.85;hud();
 await say('التحدّي '+['الأول','الثاني','الثالث','الرابع'][i]+': قفص '+c.n+'.',c.v);if(!A)return;
 if(i===0)await say('مفتاح كلّ قفص بطاقتان صحيحتان عن دور العالِم، مخبّأتان في الكتب، ومعهما بطاقة خاطئة. وخلف الكتب جنود زوراك!','a24');if(!A)return;
 // 1) داخل الفقاعة تقرأ شاشة الصحن
 A.bub=1;if(i===0)say('اقرئي المعلومتين جيدًا، وستبحثين عنهما بين الكتب.','b01');else say('اقرئي المعلومتين جيدًا، ثم اخرجي من الفقاعة.');
 await pop(`<h3>🛸 شاشة الصحن الطائر</h3><div style="font-weight:700">ابحثي عن معلومتين صحيحتين عن ${c.n}:</div><p>${c.good[0]}</p><p>${c.good[1]}</p><button data-r="1">حفظتهما.. سأخرج من الفقاعة</button>`);if(!A)return;voice.pause();A.bub=0;
 // 2) الركض وأشعة زوراك
 A.run=1;A.h.tx=0;say('أبراج زوراك تطلق الليزر! اقفزي فوق الشعاع المنخفض، وابتعدي عن الستارة والبرج.',i===0?'d01':null);
 const n=3+i+(A.d>1?1:0);for(let k=0;k<n&&A;k++){await wait(k?.5:1.6);if(!A)return;const t=['low','cur','tur'][(k+i)%3];A.haz={t,z:1.02,side:R()<.5?-1:1,x:0,sp:(.36+.05*i)*[.85,1,1.15,1.3][A.d],ok:0};if(t==='tur')A.haz.x=A.h.tx;snd(200,500,.4,'square',.04);await until(()=>!A.haz&&!A.bub&&!A.fly);if(!A)return;A.wall=(k+1)/n}
 A.run=0;A.h.tx=0;await wait(.5);if(!A)return;
 // 3) المسح
 A.books=[0,1,2].map(k=>({k,s:0}));const sh=[0,1,2].sort(()=>R()-.5);A.books.forEach((b,j)=>b.s=sh[j]);place();A.scan=.001;S.scan();await say('مسح الصحن الطائر الرفوف بأشعّته.. فأضاءت الكتب التي تُخفي البطاقات!',i<2?'b03':null);await until(()=>A.scan===0);if(!A)return;
 // 4) الكتب
 while(A&&A.got.filter(Boolean).length<2){say('اضغطي على كتاب مضيء لتُخرجي بطاقته.');const b=await new Promise(ok=>A.pick=ok);if(!A)return;await book(c,b);if(!A)return}
 A.books=null;A.h.tx=-.85;
 // 5) القفل بالأرقام
 await code(c);if(!A)return;S.lock();A.op=.01;A.pow=Math.min(1,A.pow+.1);hud();await say('انفتح القفص! '+c.t,c.end);await wait(.6)}
async function book(c,b){b.out=1;S.good();const good=b.k<2,txt=good?c.good[b.k]:c.bad;
 const r=await pop(`<h3>بطاقة معلومة</h3><p style="font-size:24px">${txt}</p><div style="font-weight:700">هل هذه من معلومات ${c.n}؟</div><div class="two"><button data-r="1">✔ آخذها</button><button class="b" data-r="0">↩ أُرجعها للكتاب</button></div>`);if(!A)return;
 if(r==='0'){if(good){b.out=0;await say('تذكّري شاشة الصحن.. هذه المعلومة صحيحة عن '+c.n+'.')}else{b.gone=1;S.good();await say('أحسنتِ! أرجعتِ البطاقة الخاطئة، ولم يخرج أيّ جندي.')}return}
 if(!good){ // ثانيتان لإرجاعها
  say('بطاقة خاطئة! أرجعيها بسرعة!','a08');let x=2;const p=pop(`<h3 style="color:#ff8a9a">معلومة خاطئة!</h3><p>${txt}</p><div class="cnt">2</div><button data-r="0">↩ أرجعيها الآن!</button>`,0,'bad');const el=A.pop;
  const tm=setInterval(()=>{if(!A){clearInterval(tm);return}if(A.paused)return;x-=.1;const q=el.querySelector('.cnt');if(q)q.textContent=Math.max(1,Math.ceil(x));if(x<=0){clearInterval(tm);if(el.isConnected)el._x('late')}},100);
  const a=await p;clearInterval(tm);b.gone=1;if(!A)return;if(a==='0'){S.good();await say('أرجعتِها في الوقت المناسب!');return}
  await mistake();if(!A)return;await soldier(b);return}
 await say('بطاقة صحيحة! خرج منها الرقم '+c.code[b.k]+'.',b.k===0?'a03':null);b.gone=1;if(!A)return;A.got[b.k]=txt;A.pow=Math.min(1,A.pow+.1);hud();await soldier(b)}
async function soldier(b){S.growl();A.sol={x:cl((b.x-W/2)/(W*.21),-.9,.9),z:1,hp:2+(A.d>1?1:0),sp:(.2+.03*A.i)*[.8,1,1.2,1.4][A.d],t:0,fl:0,dead:0,ph:R()*6};
 say('جنديّ خلف الكتاب! اضغطي عليه أو على زر الليزر، وابتعدي يمينًا ويسارًا حين يهجم.',A.f1?null:'b04');A.f1=1;
 await until(()=>!A.sol&&!A.bub&&!A.fly);if(A)A.h.tx=0}
async function code(c){say('اكتمل الرقمان! أدخلي الرقم في قفل القفص بترتيب المعلومتين.',A.i===0?'c08':null);let v='';
 for(;;){const r=pop(`<h3>🔒 قفل قفص ${c.n}</h3><div style="font-weight:700;line-height:1.8">${c.good[0]} ← ${c.code[0]}<br>${c.good[1]} ← ${c.code[1]}</div><div class="slots"><b></b><b></b></div><div class="keys" style="margin-top:10px">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div>`);const el=A.pop;v='';
  el.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b||v.length>1)return;v+=b.dataset.n;snd(500,600,.08);el.querySelectorAll('.slots b')[v.length-1].textContent=b.dataset.n;if(v.length===2)setTimeout(()=>el._x(v),350)});
  await r;if(!A)return;if(v===c.code.join(''))return;S.hit();await say('الرقم غير صحيح.. جرّبي مرة أخرى.')}}
/* لفّ DNA حول الهستونات مرّتين */
async function wrapDNA(){A.cur=null;A.books=null;A.op=0;A.mis=0;A.h.tx=-1;hud();A.wrap={a:0,la:null,need:Math.PI*4,n:0};
 say('التحدّي الأخير: حرّكي إصبعكِ دائريًّا حول خرزة الهستونات الثمانية لتلفّي DNA مرّتين!','a17');
 let k=0;const at=[.3,.7];while(A&&A.wrap.a<A.wrap.need){await until(()=>A.wrap.a>=A.wrap.need||(k<2&&A.wrap.a>A.wrap.need*at[k]&&!A.sol));if(!A)return;if(A.wrap.a>=A.wrap.need)break;k++;S.growl();A.sol={x:k%2?.8:-.8,z:.95,hp:1,sp:.17,t:0,fl:0,dead:0,ph:0};say('جنديّ يسحب الشريط فينفكّ! أطلقي الليزر عليه.')}
 if(A.sol)A.sol.dead=.01;A.wrap.done=1;S.good();await pop(`<h3>اكتملت اللفّتان!</h3><p>يصل DNA الآن إلى جزيء بروتيني... ما ترتيبه؟</p><div class="two"><button data-r="9">التاسع</button><button data-r="8">الثامن</button></div>`).then(async r=>{if(A&&r!=='9')await say('المجموعة نفسها ثمانية، فالجزيء الجديد هو التاسع.');else S.good()});if(!A)return;
 A.wrap.n=1;await say('الجزيئات البروتينية التسعة مع DNA = النيوكليوسوم.');await wait(1.6);if(A)A.wrap=null}
function turn(x,y){const w=A.wrap;if(!w||w.done||A.paused)return;const cx=W/2,cy=H*.42,r=Math.hypot(x-cx,y-cy);if(r<24){w.la=null;return}const a=Math.atan2(y-cy,x-cx);if(w.la!=null){let d=a-w.la;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;if(!w.dir&&Math.abs(d)>.02)w.dir=Math.sign(d);w.a=cl(w.a+cl(d*(w.dir||1),-.5,.5),0,w.need)}w.la=a}
/* ---------- الرسم ---------- */
function place(){A.books.forEach(b=>{b.w=Math.max(26,W*.055);b.h=b.w*2.5;b.x=W*(.24+.26*b.s);b.y=H*[.3,.2,.36][b.s]})}
function mkShelf(){const c=document.createElement('canvas');c.width=1000;c.height=620;const g=c.getContext('2d'),C=['#e79aaa','#8fd6e6','#9fe0b0','#b79be6','#ecd2a0','#f0a3b6'];g.fillStyle='#0a0a18';g.fillRect(0,0,1000,620);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let row=0;row<5;row++){const y=118*(row+1);for(let q=0;q<3;q++){let x=q*334+16;const e=x+300;while(x<e-12){const w=9+r()*13,h=60+r()*38;g.fillStyle=C[r()*6|0];g.fillRect(x,y-h,w,h);g.fillStyle='#0003';g.fillRect(x+w-3,y-h,3,h);x+=w+1}}g.fillStyle='#8a742f';g.fillRect(0,y,1000,7)}
 const f=g.createLinearGradient(0,0,0,620);f.addColorStop(0,'#05061299');f.addColorStop(.5,'#0000');g.fillStyle=f;g.fillRect(0,0,1000,620);return c}
// أطلس عالِم: 10 أعمدة، لقطة 180×305 (تمثّل 700×1185). SC: [لقطات القفص، مسك اليسرى، مسك اليمنى، مركز س، مستوى القدم] ثم 8 لقطات تحرّر و24 بعد التحرّر
const SC={"0": [66, [30, 39], [30, 39], 298, 1080], "1": [48, [0, 47], [0, 47], 298, 1146], "2": [52, 0, 0, 260, 1166], "3": [48, 0, [0, 47], 298, 1142], "3b": [60, [0, 59], 0, 298, 1146]};
function scn(id,k,x,y,h){const im=IM['sci'+id],m=SC[id];if(!im.naturalWidth)return;const q=h/1120;ctx.drawImage(im,180*(k%10),305*Math.floor(k/10),180,305,x-m[3]*q,y-m[4]*q,700*q,1185*q)}
function spr(im,n,k,x,y,h,al,flip){if(!im.naturalWidth)return;const w=im.naturalWidth/n,d=h*w/im.naturalHeight;ctx.save();ctx.globalAlpha=al==null?1:al;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(im,w*(k%n),0,w,im.naturalHeight,-d/2,-h,d,h);ctx.restore()}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function line(a,b,c,w){ctx.lineCap='round';for(const[q,o]of[[w*4,.22],[w*2,.45],[w*.7,1]]){ctx.strokeStyle=o===1?'#fff':c;ctx.globalAlpha=o;ctx.lineWidth=q;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}ctx.globalAlpha=1}
function draw(){const t=A.t;ctx.save();ctx.clearRect(0,0,W,H);if(A.sh>0)ctx.translate((R()-.5)*14*A.sh*2,(R()-.5)*14*A.sh*2);
 const hz=H*.56;shelf=shelf||mkShelf();const z=1+A.wv*.22;const sw=Math.max(W,hz*1.61)*z,shh=sw*.62;ctx.fillStyle='#07081a';ctx.fillRect(0,0,W,H);ctx.drawImage(shelf,W/2-sw/2,hz-shh,sw,shh);
 const g=ctx.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#46587c');g.addColorStop(.5,'#26324f');g.addColorStop(1,'#0c1226');ctx.fillStyle=g;ctx.fillRect(-20,hz,W+40,H-hz+20);
 ctx.strokeStyle='#c9a13b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,hz);ctx.lineTo(W+20,hz);ctx.stroke();
 ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;for(let k=0;k<6;k++){const zz=1-((k/6+(A.run?t*.45:0))%1);const y=lerp(H,hz,Math.pow(zz,.6));ctx.beginPath();ctx.ellipse(W/2,H*1.25,W*1.1,Math.max(1,H*1.25-y),0,Math.PI,2*Math.PI);ctx.stroke()}
 if(A.wrap)drawWrap(t);else if(A.lock)drawLock(t);else if(!A.books||A.op)drawCage(t);
 if(A.books)A.books.forEach(b=>{if(b.gone)return;const on=b.lit;if(on)glow(b.x,b.y,b.h*1.1,'rgba(255,205,90,'+(.5+.25*Math.sin(t*5+b.k))+')');ctx.save();ctx.translate(b.x,b.y);if(b.out)ctx.rotate(-.3);ctx.fillStyle=on?'#ffcf5a':'#6d4a33';ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h);ctx.fillStyle=on?'#fff3c4':'#8b6547';ctx.fillRect(-b.w/2+4,-b.h/2+8,b.w-8,5);ctx.fillRect(-b.w/2+4,b.h/2-14,b.w-8,5);if(on){ctx.fillStyle='#7a4b00';ctx.font=`900 ${b.w*.8}px Tahoma`;ctx.textAlign='center';ctx.fillText('؟',0,b.w*.25)}ctx.restore()});
 if(A.scan>0){const x=lerp(W*.08,W*.92,A.scan);ctx.fillStyle='rgba(80,255,220,.22)';ctx.fillRect(x-16,0,32,hz);line([A.sx,A.sy],[x,hz*.6],'#5affd8',3)}
 if(A.haz)drawHaz(A.haz,t);
 if(A.sol){const s=A.sol,p=px(s.x,s.z),h=p[2]*H*.56;if(!s.dead){ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(p[0],p[1],h*.24,h*.05,0,0,7);ctx.fill()}
  if(s.fl>0){ctx.filter='brightness(2.6)'}spr(IM.soldier,9,Math.floor(t*11),p[0],p[1]+(s.z>.85?0:Math.abs(Math.sin(t*11))*-h*.04),h,s.dead?Math.max(0,s.dead/.7):1);ctx.filter='none';
  if(!s.dead){for(let k=0;k<s.hp;k++){ctx.fillStyle='#ff4460';ctx.beginPath();ctx.arc(p[0]+(k-(s.hp-1)/2)*16,p[1]-h-10,6,0,7);ctx.fill()}ctx.strokeStyle='#ff5570cc';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p[0],p[1]-h*.55,h*.3+4*Math.sin(t*8),0,7);ctx.stroke()}}
 // الحارسة
 const h=A.h,p=px(h.x,0),hh=Math.min(H*.5,W*.95),up=h.y*H*.17+(A.flv||0)*H*.2,mv=A.run||Math.abs(h.tx-h.x)>.03;
 ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(p[0],p[1],hh*.17*(1-h.y*.3),hh*.035,0,0,7);ctx.fill();
 const seq=[0,1,2,3,4,3,2,1],fr=mv?seq[Math.floor(t*9)%8]:seq[Math.floor(t*1.6)%3];spr(IM['hero-back'],7,fr,p[0],p[1]-up-(mv?Math.abs(Math.sin(t*9))*hh*.025:0),hh);
 const gp=[p[0]+hh*.17,p[1]-up-hh*.5];ctx.save();ctx.translate(...gp);ctx.rotate(-.12);ctx.fillStyle='#1d2748';ctx.fillRect(-6,-hh*.13,13,hh*.17);ctx.fillStyle='#ff3355';ctx.fillRect(-3,-hh*.15,7,hh*.05);ctx.restore();glow(gp[0],gp[1]-hh*.14,14,'#ff335588');
 if(A.bub>0||A.bv>.02){const r=hh*.62*A.bv;const bg=ctx.createRadialGradient(p[0]-r*.3,p[1]-up-hh*.5-r*.3,r*.1,p[0],p[1]-up-hh*.5,r);bg.addColorStop(0,'#ffffff33');bg.addColorStop(.7,'#5ad1ff18');bg.addColorStop(1,'#8fe6ffaa');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(p[0],p[1]-up-hh*.5,r,0,7);ctx.fill()}
 // الصحن الطائر
 const a=t*1.3;A.sx=p[0]+Math.cos(a)*hh*.42;A.sy=p[1]-up-hh*1.02+Math.sin(a)*hh*.09;ctx.save();ctx.translate(A.sx,A.sy);const u=hh*.085;glow(0,u*.4,u*2.4,A.helps?'#5affd855':'#88888844');ctx.fillStyle='#bfe9ff';ctx.beginPath();ctx.ellipse(0,-u*.35,u*.8,u*.75,0,Math.PI,0);ctx.fill();const sg=ctx.createLinearGradient(0,-u,0,u);sg.addColorStop(0,'#f4f7ff');sg.addColorStop(1,'#66739f');ctx.fillStyle=sg;ctx.beginPath();ctx.ellipse(0,0,u*1.8,u*.55,0,0,7);ctx.fill();for(let k=-2;k<3;k++){ctx.fillStyle=k+2<A.helps?'#38ffb8':'#444c66';ctx.beginPath();ctx.arc(k*u*.62,u*.12,u*.15,0,7);ctx.fill()}ctx.restore();
 A.beams.forEach(b=>line(b.a,b.b,b.c,5));A.fx.forEach(f=>{ctx.globalAlpha=Math.max(0,f.t);ctx.fillStyle=f.c;ctx.fillRect(f.x-4,f.y-4,8,8)});ctx.globalAlpha=1;
 if(A.sh>0){ctx.fillStyle='rgba(255,30,60,'+A.sh*.5+')';ctx.fillRect(-20,-20,W+40,H+40)}
 if(A.paused){ctx.fillStyle='#000a';ctx.fillRect(-20,-20,W+40,H+40);ctx.fillStyle='#fff';ctx.font='900 30px Tahoma';ctx.textAlign='center';ctx.fillText('توقّف مؤقّت',W/2,H/2)}
 ctx.restore()}
function drawCage(t){const x=W/2,b=H*.6,ch=H*.48*(1+A.wv*.1),w=ch*.5,op=A.op;ctx.fillStyle='rgba(8,11,34,'+.78*(1-op*.35)+')';ctx.fillRect(x-w/2,b-ch*.92,w,ch*.9);glow(x,b-ch*.5,ch*.55,'#ffe6a02e');const n=A.i===3?2:1;
 ctx.fillStyle='#3a2d14';ctx.beginPath();ctx.ellipse(x,b-ch*.02,w*.6,w*.13,0,0,7);ctx.fill();const hc=ch*.8*(1+op*.08),yb=b-ch*.03+op*H*.05,X=k=>x+(n>1?(k?1:-1)*ch*.15:0),id=k=>A.i+(k?'b':''),lf=k=>Math.floor(t*(k?11.5:11))%SC[id(k)][0];if(!op)A.ot=0;else if(!A.ot)A.ot=t;const e=op?t-A.ot:0;
 for(let k=0;k<n;k++){const N=SC[id(k)][0];if(!op){A['lf'+k]=lf(k);scn(id(k),lf(k),X(k),yb,hc)}else{scn(id(k),e<.8?N+Math.min(7,Math.floor(e*10)):N+8+Math.floor((e-.8)*10)%24,X(k),yb,hc);if(e<.25){ctx.globalAlpha=1-e*4;scn(id(k),A['lf'+k]||0,X(k),yb,hc);ctx.globalAlpha=1}}}
 ctx.save();ctx.translate(0,-op*ch*1.25);ctx.strokeStyle='#ffd84d';ctx.lineWidth=Math.max(2,ch*.011);for(const z of n>1?[-.25,-.05,.05,.25]:[-.25,-.15,-.075,.075,.15,.25]){const bx=x+z*ch;ctx.beginPath();ctx.moveTo(bx,b-ch*.92);ctx.lineTo(bx,b-ch*.04);ctx.stroke()}if(!op)for(let k=0;k<n;k++){const m=SC[id(k)],f=lf(k),q=hc/1120;[[n>1?700:770,496,m[1]],[n>1?420:350,476,m[2]]].forEach(([u,v,g])=>{if(!g||f<g[0]||f>g[1])return;const cx=X(k)+(u-560)*q,cy=yb+(v-120-m[4])*q;ctx.save();ctx.beginPath();ctx.arc(cx,cy,hc*.042,0,7);ctx.clip();scn(id(k),f,X(k),yb,hc);ctx.restore()})}ctx.fillStyle='#8a6a22';ctx.beginPath();ctx.ellipse(x,b-ch*.93,w*.58,w*.12,0,0,7);ctx.fill();
 if(!op){ctx.fillStyle='#d8a62a';ctx.fillRect(x-w*.1,b-ch*.4,w*.2,w*.19);ctx.strokeStyle='#e9edf8';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,b-ch*.4,w*.065,Math.PI,0);ctx.stroke()}ctx.restore();
 
 const nm=(A.cur||{n:''}).n;ctx.font=`900 ${cl(ch*.115,17,34)}px "Aref Ruqaa",Tajawal,Tahoma`;ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#1a0f00';const sx=Math.cos(t*.9);ctx.save();ctx.translate(x+Math.sin(t*.9)*w*.22,b-ch*1.02);ctx.scale(.86+.14*Math.abs(sx),1);ctx.strokeText(nm,0,0);ctx.fillStyle='#ffe08a';ctx.fillText(nm,0,0);ctx.restore()}
function drawHaz(q,t){const p=px(0,Math.max(0,q.z)),wd=W*.5*lerp(1.1,.62,Math.max(0,q.z));
 if(q.t==='low'){const y=p[1]-p[2]*H*.05;line([W/2-wd,y],[W/2+wd,y],'#ff2a4a',6*p[2]+2)}
 else if(q.t==='cur'){const a=q.side<0?W/2-wd:W/2,b=a+wd;for(let k=0;k<6;k++){const x=lerp(a,b,(k+.5)/6);line([x,p[1]],[x,p[1]-p[2]*H*.62],'#ff2a8a',3*p[2]+1)}}
 else{const e=px(q.x,0),tx=W/2+q.x*W*.2;ctx.fillStyle='#262b45';ctx.fillRect(tx-14,0,28,34);glow(tx,38,26,'#ff3355');const c=1-q.z;ctx.strokeStyle='#ff3355';ctx.lineWidth=4;ctx.setLineDash([8,8]);ctx.beginPath();ctx.ellipse(e[0],e[1],W*.12*(1.6-c*.6),16,0,0,7);ctx.stroke();ctx.setLineDash([]);if(q.z<.12)line([tx,38],[e[0],e[1]],'#ff2a4a',9)}}
function drawWrap(t){const w=A.wrap,x=W/2,y=H*.42,r=Math.min(W*.2,H*.17);glow(x,y,r*3,'#5ad1ff33');for(let k=0;k<8;k++){const a=k%4*Math.PI/2+.6+t*.25,yy=y+(k<4?-1:1)*r*.33;const g=ctx.createRadialGradient(x+Math.cos(a)*r*.45-r*.12,yy+Math.sin(a)*r*.3-r*.12,2,x+Math.cos(a)*r*.45,yy+Math.sin(a)*r*.3,r*.46);g.addColorStop(0,'#fff6b0');g.addColorStop(1,'#a08a1c');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.45,yy+Math.sin(a)*r*.3,r*.44,0,7);ctx.fill()}
 ctx.strokeStyle='#ffffff30';ctx.lineWidth=20;ctx.setLineDash([4,12]);ctx.beginPath();ctx.arc(x,y,r*1.65,0,7);ctx.stroke();ctx.setLineDash([]);
 const N=Math.floor(w.a/.13);for(let k=0;k<=N;k++){const a=k*.13*(w.dir||1),q=k*.13/w.need,rr=r*1.32,X=x+Math.cos(a)*rr,Y=y+Math.sin(a)*rr*.5+lerp(-r*.5,r*.5,q),X2=x+Math.cos(a)*rr*1.17,Y2=y+Math.sin(a)*rr*.6+lerp(-r*.5,r*.5,q);ctx.strokeStyle=['#ffd25a','#ff7a9a','#7dffb0','#b48cff'][k%4];ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X2,Y2);ctx.stroke();ctx.fillStyle='#5ad1ff';ctx.beginPath();ctx.arc(X,Y,5,0,7);ctx.arc(X2,Y2,5,0,7);ctx.fill()}
 if(w.n){glow(x+r*1.25,y+r*.6,r*.9,'#ffb34d88');ctx.fillStyle='#ffa53c';ctx.beginPath();ctx.arc(x+r*1.25,y+r*.6,r*.34,0,7);ctx.fill()}
 ctx.fillStyle='#fff';ctx.font='900 22px Tajawal,Tahoma';ctx.textAlign='center';ctx.fillText(w.n?'النيوكليوسوم':'اللفّات: '+Math.floor(w.a/(2*Math.PI)+.001)+' من 2',x,Math.max(28,y-r*2))}
function drawLock(t){const x=W/2,y=H*.27,s=Math.min(W,H)*.16;glow(x,y,s*2.6,'#ffd76a55');if(A.lock===2)return;ctx.strokeStyle='#e9edf8';ctx.lineWidth=s*.22;ctx.beginPath();ctx.arc(x,y-s*.35,s*.55,Math.PI,0);ctx.stroke();ctx.fillStyle='#d8a62a';ctx.fillRect(x-s*.85,y-s*.35,s*1.7,s*1.35);ctx.fillStyle='#3b2600';ctx.beginPath();ctx.arc(x,y+s*.2,s*.2,0,7);ctx.fill();ctx.fillRect(x-s*.07,y+s*.2,s*.14,s*.45);ctx.strokeStyle='#ff5570';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,s*(1.5+.1*Math.sin(t*6)),0,7);ctx.stroke()}
/* ---------- الدورة ---------- */
function step(d){A.t+=d;const h=A.h;h.x+=(h.tx-h.x)*Math.min(1,d*9);if(h.y>0||h.vy>0){h.y=Math.max(0,h.y+h.vy*d);h.vy-=4.6*d;if(h.y<=0)h.vy=0}
 A.cd-=d;A.sh=Math.max(0,A.sh-d);A.wv+=(A.wall-A.wv)*Math.min(1,d*2);A.bv+=((A.bub?1:0)-A.bv)*Math.min(1,d*6);A.flv=(A.flv||0)+((A.fly?1:0)-(A.flv||0))*Math.min(1,d*1.6);if(A.op>0&&A.op<1)A.op=Math.min(1,A.op+d*.8);
 A.beams=A.beams.filter(b=>(b.t-=d)>0);A.fx=A.fx.filter(f=>{f.t-=d;f.x+=f.vx*d;f.y+=f.vy*d;f.vy+=600*d;return f.t>0});
 if(A.scan>0){A.scan+=d/2.4;A.books.forEach(b=>{if(!b.lit&&lerp(W*.08,W*.92,A.scan)>b.x){b.lit=1;snd(700,900,.12)}});if(A.scan>=1)A.scan=0}
 const q=A.haz;if(q){q.z-=q.sp*d;if(q.z<=.03&&!q.ok){q.ok=1;const bad=q.t==='low'?h.y<.12:q.t==='cur'?(q.side<0?h.x<.12:h.x>-.12):Math.abs(h.x-q.x)<.33;if(bad){A.haz=null;mistake()}else snd(700,1000,.1)}if(A.haz&&q.z<-.12)A.haz=null}
 const s=A.sol;if(s){if(s.dead){s.dead-=d;if(s.dead<=0)A.sol=null}else if(!A.fly){s.t+=d;s.fl-=d;if(A.wrap){if(s.z>.35)s.z-=s.sp*d;A.wrap.a=Math.max(0,A.wrap.a-d*.55)}else{s.z-=s.sp*d;s.x+=Math.sin(s.t*1.6+s.ph)*d*.7;if(s.z<.5)s.x+=(h.x-s.x)*d*.6;s.x=cl(s.x,-1,1);
   if(s.z<=.06){if(Math.abs(s.x-h.x)<.34){s.z=.62;S.growl();mistake()}else{s.z=.62;snd(500,900,.15)}}}}}
 A.waits=A.waits.filter(w=>{if(A.t>=w[0]){w[1]();return false}return true});A.untils=A.untils.filter(u=>{if(u[0]()){u[1]();return false}return true})}
function loop(n){if(!A)return;const d=Math.min(.05,(n-last)/1000||0);last=n;if(!A.paused)step(d);if(A){draw();raf=requestAnimationFrame(loop)}}
window.GenomeAdv={start(o){A={t:0,waits:[],untils:[],h:{x:0,tx:0,y:0,vy:0},pow:1,mis:0,tot:0,resc:0,helps:5,got:[],beams:[],fx:[],cd:0,sh:0,wall:0,wv:0,bub:0,bv:0,fly:0,scan:0,op:0,i:0,cur:SCI[0],d:o.level||0,mute:false,end:o.onEnd};open();hud();last=performance.now();raf=requestAnimationFrame(loop);story().catch(e=>{if(A)throw e})},_a:()=>A,_act:act,_tap:tap,_turn:turn,_step:step}
})();
