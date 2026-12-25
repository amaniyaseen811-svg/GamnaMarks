/* حارسة الجينوم – المرحلتان الأولى والثانية: التحديات كما اتفقنا عليها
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
#advPad.keys2 button{min-height:54px}#advPad button:active{background:#2a57c8}#advPad button.f{background:#8d1230;border-color:#ff8aa0}#advPad button.h{border-color:#7dffb0;background:#0f4a33}#advPad button:disabled{opacity:.35}
#advSay{flex:none;min-height:72px;padding:8px 14px;background:#121840;border-top:3px solid #5ad1ff;font-size:17px;line-height:1.55;font-weight:700;text-align:center;display:flex;align-items:center;justify-content:center}
.advP{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px;background:#03051299}
.advP>div{width:min(480px,100%);max-height:100%;overflow:auto;background:#0b1236;border:3px solid #5ad1ff;border-radius:20px;padding:16px;text-align:center;box-shadow:0 0 40px #5ad1ff88}
.advP h3{font-size:20px;color:#ffd76a;margin:0 0 10px}.advP p{font-size:19px;line-height:1.6;font-weight:800;background:#162560;border-radius:12px;padding:10px;margin:8px 0}
.advP button{font:800 18px inherit;font-family:inherit;border:0;border-radius:13px;padding:13px;margin-top:8px;width:100%;background:#ffd76a;color:#1a1200}
.advP .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.advP .two button.b{background:#39427a;color:#fff}
.advP.bad>div{border-color:#ff5570;box-shadow:0 0 50px #ff5570}.advP.ok>div{border-color:#6bff9a;box-shadow:0 0 50px #6bff9a}
.advP .cnt{font-size:64px;font-weight:900;color:#ff5570;line-height:1.1}
.keys{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;direction:ltr}.keys button{padding:12px 0;font-size:22px;background:#26357c;color:#fff}
.slots{display:flex;gap:12px;justify-content:center;direction:ltr}.slots b{width:64px;height:72px;border:3px solid #ffd76a;border-radius:12px;font-size:42px;display:grid;place-items:center;background:#050819}
@media(orientation:landscape) and (max-height:520px){#adv{display:grid;grid-template:auto 1fr auto/1fr 190px;grid-template-areas:"t t" "b p" "s p"}#advTop{grid-area:t}#advBox{grid-area:b}#advPad{grid-area:p;flex-wrap:wrap;align-content:center}#advPad button{flex:1 1 44%;min-height:58px}#advPad .kb{flex-wrap:wrap}#advPad .kb button{flex:1 1 28%;min-height:46px;padding:2px}#advSay{grid-area:s;min-height:44px;font-size:15px;padding:4px 10px}#advGoal{width:auto;flex:2}.advP>div{padding:10px 14px}.advP p{font-size:16px;padding:6px;margin:5px 0}.advP h3{margin:0 0 4px;font-size:17px}.advP button{padding:9px}.keys{grid-template-columns:repeat(10,1fr)}.slots b{width:48px;height:50px;font-size:30px}}`;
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
 if(!$('#advCss')){const s=document.createElement('style');s.id='advCss';s.textContent=css+'html.advOn #gmRepBtn,html.advOn #gpMus,html.advOn #gmCtl,html.advOn #gmhBtn,html.advOn #gpBar,html.advOn #gmlChip{display:none!important}html.advOn body::after{display:none!important}';document.head.appendChild(s)}
 document.documentElement.classList.add('advOn');plat(false);const d=document.createElement('div');d.id='adv';
 d.innerHTML=`<div id="advTop"><button id="advX">✕ خروج</button><button id="advPs">❚❚</button><button id="advMu">🔊</button><div id="advPow"><i></i><span>طاقة الليزر</span></div><div id="advMis"></div><div id="advHlp"></div><div id="advGoal"></div></div>
 <div id="advBox"><canvas id="advC"></canvas><div id="advPop"></div></div><div id="advSay"></div>
 <div id="advPad"><button data-k="r">▶<br>يمين</button><button data-k="j" >⤒<br>اقفزي</button><button data-k="f" class="f">⚡<br>ليزر</button><button data-k="s" class="h">🛸<br>الصحن</button><button data-k="l">◀<br>يسار</button></div>`;
 document.body.appendChild(d);ctx=$('#advC').getContext('2d');size();
 if(window.ResizeObserver){const o=new ResizeObserver(()=>{if(!$('#advBox'))return o.disconnect();if(Math.abs($('#advBox').clientHeight-H)>1||Math.abs($('#advBox').clientWidth-W)>1)size()});o.observe($('#advBox'))}
 addEventListener('resize',size);addEventListener('keydown',key);
 $('#advX').onclick=()=>{pause(true);pop(`<h3>الخروج من التحديات؟</h3><p>سيضيع تقدّمكِ في هذه المحاولة.</p><div class="two"><button data-r="1">نعم، خروج</button><button class="b" data-r="0">أكملي اللعب</button></div>`,1).then(r=>{pause(false);if(r==='1')close(false)})};
 $('#advPs').onclick=()=>pause(!A.paused);
 $('#advMu').onclick=()=>{A.mute=!A.mute;$('#advMu').textContent=A.mute?'🔇':'🔊';if(A.mute)voice.pause();plat(A.mute)};
 $('#advPad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();act(b.dataset.k)}});
 $('#advC').addEventListener('pointerdown',e=>{const r=$('#advC').getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)});
 $('#advC').addEventListener('pointermove',e=>{if(!A||!A.wrap||!(e.buttons||e.pointerType==='touch'))return;const r=$('#advC').getBoundingClientRect();turn(e.clientX-r.left,e.clientY-r.top)});
 $('#advC').addEventListener('pointerup',()=>{if(A&&A.wrap)A.wrap.la=null});
}
// موسيقى المنصة تتبع زر الصوت داخل التحدي
function plat(m){const g=document.getElementById('gpMusic');if(g){g.muted=!!m;g.volume=A?.07:.22}}
function pause(p){A.paused=p;$('#advPs').textContent=p?'▶':'❚❚';if(p)voice.pause();else if(voice.src&&!voice.ended&&voice.currentTime>0&&!A.mute)voice.play().catch(()=>{})}
function close(done){cancelAnimationFrame(raf);voice.pause();removeEventListener('resize',size);removeEventListener('keydown',key);const a=A;A=null;document.documentElement.classList.remove('advOn');plat(false);const d=$('#adv');if(d)d.remove();a.end(done,a)}
function size(){const c=$('#advC');if(!c)return;const b=$('#advBox').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0);shelf=null;if(A&&A.books)place();if(A&&A.t)draw()}
function key(e){const k=A&&A.ans&&/^[atgcu]$/i.test(e.key)&&A.st&&(A.br||A.mc)?'b:'+e.key.toUpperCase():{ArrowRight:'r',ArrowLeft:'l',ArrowUp:'j',' ':'f',s:'s'}[e.key];if(k){e.preventDefault();act(k)}}
function pop(h,over,cls){return new Promise(ok=>{const p=document.createElement('div');p.className='advP '+(cls||'');p.innerHTML='<div>'+h+'</div>';if(over)p.style.zIndex=5;$('#advPop').appendChild(p);p.onclick=e=>{const b=e.target.closest('[data-r]');if(b){p.remove();ok(b.dataset.r)}};p._x=v=>{p.remove();ok(v)};A.pop=p})}
function hud(){if(!A)return;$('#advPow i').style.width=A.pow*100+'%';$('#advPow').classList.toggle('low',A.pow<.4);$('#advMis').textContent='الأخطاء '+A.mis+' من 3';$('#advHlp').textContent='🛸 '+A.helps;const sb=$('#advPad [data-k=s]');if(sb)sb.disabled=!A.helps;
 const c=A.cur;$('#advGoal').style.display=c||A.goal?'':'none';if(A.goal)$('#advGoal').innerHTML=`<b>🎯 ${A.goal}</b><span></span><span style="flex:none;direction:ltr">${[0,1,2,3].map(i=>i<A.lamps?'💡':'⚪').join('')}</span>`;if(c)$('#advGoal').innerHTML=`<b>مفتاح قفص ${c.n}:</b><span>${[0,1].map(i=>A.got[i]?'✅ '+A.got[i]:'❔').join(' &nbsp; ')}</span>`}
/* ---------- الأفعال ---------- */
function act(k){if(!A||A.paused)return;const h=A.h;if(k[0]==='b'&&k[1]===':'){if(A.ans&&!(A.pop&&A.pop.isConnected)){const a=A.ans;A.ans=null;a(k.slice(2))}return}
 if(k==='r')h.tx=cl(h.tx+.5,-1,1);else if(k==='l')h.tx=cl(h.tx-.5,-1,1);
 else if(k==='j'){if(h.y<=0){h.vy=2.35;S.jump()}}
 else if(k==='f'){const s=A.sol;fire(s&&!s.dead?px(s.x,s.z):[W/2,H*.3],!!s&&!s.dead)}
 else if(k==='s'){const s=A.sol;if(s&&!s.dead&&A.helps>0){A.helps--;hud();S.laser();const p=px(s.x,s.z);A.beams.push({a:[A.sx,A.sy],b:[p[0],p[1]-p[2]*H*.26],t:.3,c:'#6bffd0'});s.hp=0;kill(s);if(!A.helps&&!A.hg){A.hg=1;say('انتهت طاقة الصحن الطائر للمساعدة.. عليكِ أن تقاتلي وحدكِ!','b06')}}}}
function tap(x,y){if(!A||A.paused)return;
 if(A.st&&!(A.sol&&!A.sol.dead)&&!A.bub){if(A.fac&&facTap(x,y))return;if(A.gt&&A.gt.p&&A.ans&&y<H*.56){const g=gatePos();const k=x>g.D?'D':x<g.R+g.w?'R':0;if(k){const a=A.ans;A.ans=null;a(k)}return}if(A.mc&&y>H*.5){act(x<W/2?'l':'r');return}}
 if(A.pick){const b=A.books.find(b=>b.lit&&!b.gone&&Math.abs(x-b.x)<Math.max(30,b.w)&&Math.abs(y-b.y)<Math.max(46,b.h));if(b){const p=A.pick;A.pick=null;p(b)}return}
 if(A.wrap){const s=A.sol;if(s&&!s.dead){const p=px(s.x,s.z);if(Math.hypot(x-p[0],y-(p[1]-p[2]*H*.24))<p[2]*H*.34+30){fire(p,true);return}}A.wrap.la=null;turn(x,y);return}
 if(A.shootLock){const f=A.shootLock;A.shootLock=null;A.beams.push({a:gun(),b:[W/2,H*.27],t:.35,c:'#ff3355'});S.laser();f();return}
 const s=A.sol;if(s&&!s.dead){const p=px(s.x,s.z);fire([x,y],Math.hypot(x-p[0],(y-(p[1]-p[2]*H*.24))*.7)<p[2]*H*.26+26,true)}
 else if(A.run){if(x<W*.33)act('l');else if(x>W*.67)act('r');else act('j')}}
function gun(){const p=px(A.h.x,0);return[p[0]+W*.03,p[1]-H*.24-A.h.y*H*.16]}
function fire(p,hit,raw){if(A.cd>0)return;A.cd=.42;S.laser();const s=A.sol;const b=raw?p:[p[0],p[1]-(p[2]||0)*H*.24];A.beams.push({a:gun(),b,t:.2,c:'#ff3355'});if(hit&&s&&!s.dead){s.hp--;s.fl=.2;s.z=Math.min(1,s.z+.1);if(s.hp<=0)kill(s)}}
function kill(s){s.dead=.7;for(let i=0;i<26;i++){const p=px(s.x,s.z);A.fx.push({x:p[0],y:p[1]-p[2]*H*.24,vx:(R()-.5)*320,vy:(R()-.7)*300,t:.8,c:['#ff7a3c','#ffd76a','#59ff8a'][i%3]})}S.hit()}
async function mistake(){A.mis++;A.tot++;A.pow=Math.max(.05,A.pow-.34);A.sh=.5;S.hit();hud();if(A.mis>=3)await rescue()}
async function rescue(){if(A.fly)return;A.resc++;const s=A.sol;if(s)s.dead=s.dead||.01;A.bub=1;A.fly=1;await say('ثلاثة أخطاء! خاف الصحن الطائر على حياة الحارسة، فوضعها في فقاعة، وأنزلها إلى الأرض بهدوء.','b07');A.fly=0;A.pow=1;A.mis=0;hud();await wait(1);A.bub=0}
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
// أطلس عالِم: 14 عمودًا، لقطة 180×305 (تمثّل 700×1185). SC: n لقطات الحلقة، d مدّتها، p لكل لقطة [س، ع، يد يسرى، يد يمنى] ثم 8 لقطات تحرّر و24 بعده
const SC=/*SC*/{"0":{"n":112,"d":11.15,"ax":350,"fy":1153,"fl":1263,"p":[[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0.002,0.278,0,0],[0.012,0.272,0,0],[0.03,0.26,0,0],[0.058,0.241,0,0],[0.094,0.217,0,0],[0.134,0.19,0,0],[0.174,0.164,0,0],[0.208,0.141,0,0],[0.234,0.124,0,0],[0.25,0.113,0,0],[0.257,0.108,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,[820,478],[736,508]],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.259,0.107,0,0],[0.258,0.107,0,0],[0.254,0.107,0,0],[0.246,0.107,0,0],[0.232,0.107,0,0],[0.212,0.107,0,0],[0.185,0.107,0,0],[0.153,0.107,0,0],[0.114,0.107,0,0],[0.071,0.107,0,0],[0.026,0.107,0,0],[-0.021,0.107,0,0],[-0.067,0.107,0,0],[-0.11,0.107,0,0],[-0.149,0.107,0,0],[-0.182,0.107,0,0],[-0.21,0.107,0,0],[-0.23,0.107,0,0],[-0.245,0.107,0,0],[-0.254,0.107,0,0],[-0.258,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,[384,527],[300,459]],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.259,0.107,0,0],[-0.258,0.108,0,0],[-0.251,0.112,0,0],[-0.236,0.122,0,0],[-0.211,0.139,0,0],[-0.177,0.161,0,0],[-0.138,0.188,0,0],[-0.098,0.214,0,0],[-0.061,0.239,0,0],[-0.032,0.258,0,0],[-0.013,0.271,0,0],[-0.003,0.278,0,0],[-0.0,0.28,0,0]]},"1":{"n":96,"d":8.1,"ax":350,"fy":1153,"fl":1263,"p":[[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,[669,538],[451,518]],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[0,0.28,0,0],[-0.0,0.28,0,0],[-0.004,0.279,0,0],[-0.013,0.275,0,0],[-0.029,0.268,0,0],[-0.053,0.258,0,0],[-0.082,0.246,0,0],[-0.113,0.233,0,0],[-0.142,0.221,0,0],[-0.166,0.211,0,0],[-0.184,0.204,0,0],[-0.194,0.2,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,[471,540],[316,483]],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.198,0.198,0,0],[-0.197,0.198,0,0],[-0.192,0.201,0,0],[-0.18,0.205,0,0],[-0.161,0.213,0,0],[-0.135,0.224,0,0],[-0.105,0.237,0,0],[-0.074,0.249,0,0],[-0.046,0.261,0,0],[-0.024,0.27,0,0],[-0.01,0.276,0,0],[-0.002,0.279,0,0],[0.0,0.28,0,0]]},"2":{"n":52,"d":4.6,"ax":310,"fy":1153,"fl":1263,"p":[[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0],[0.05,0,0,0]]},"3":{"n":48,"d":3.95,"ax":350,"fy":1153,"fl":1263,"p":[[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]],[-0.215,-0.02,0,[335,564]]]},"3b":{"n":60,"d":5,"ax":350,"fy":1153,"fl":1263,"p":[[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0],[0.215,-0.02,[785,583],0]]}};/*CS*/
function scn(id,k,x,y,h){const im=IM['sci'+id],m=SC[id];if(!im.naturalWidth)return;const q=h/1120;ctx.drawImage(im,180*(k%14),305*Math.floor(k/14),180,305,x-m.ax*q,y-m.fy*q,700*q,1185*q)}
function spr(im,n,k,x,y,h,al,flip){if(!im.naturalWidth)return;const w=im.naturalWidth/n,d=h*w/im.naturalHeight;ctx.save();ctx.globalAlpha=al==null?1:al;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(im,w*(k%n),0,w,im.naturalHeight,-d/2,-h,d,h);ctx.restore()}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function line(a,b,c,w){ctx.lineCap='round';for(const[q,o]of[[w*4,.22],[w*2,.45],[w*.7,1]]){ctx.strokeStyle=o===1?'#fff':c;ctx.globalAlpha=o;ctx.lineWidth=q;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}ctx.globalAlpha=1}
function draw(){const t=A.t;ctx.save();ctx.clearRect(0,0,W,H);if(A.sh>0)ctx.translate((R()-.5)*14*A.sh*2,(R()-.5)*14*A.sh*2);
 const hz=H*.56;shelf=shelf||(A.st?mkWall():mkShelf());const z=1+A.wv*.22;const sw=Math.max(W,hz*1.61)*z,shh=sw*.62;ctx.fillStyle='#07081a';ctx.fillRect(0,0,W,H);ctx.drawImage(shelf,W/2-sw/2,hz-shh,sw,shh);
 const g=ctx.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#46587c');g.addColorStop(.5,'#26324f');g.addColorStop(1,'#0c1226');ctx.fillStyle=g;ctx.fillRect(-20,hz,W+40,H-hz+20);
 ctx.strokeStyle='#c9a13b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,hz);ctx.lineTo(W+20,hz);ctx.stroke();
 ctx.strokeStyle='#ffffff22';ctx.lineWidth=2;for(let k=0;k<6;k++){const zz=1-((k/6+(A.run?t*.45:0))%1);const y=lerp(H,hz,Math.pow(zz,.6));ctx.beginPath();ctx.ellipse(W/2,H*1.25,W*1.1,Math.max(1,H*1.25-y),0,Math.PI,2*Math.PI);ctx.stroke()}
 if(A.sim){drawSim(t);if(A.paused){ctx.fillStyle='#000a';ctx.fillRect(-20,-20,W+40,H+40);txt('توقّف مؤقّت',W/2,H/2,30,'#fff')}ctx.restore();return}
 if(A.st)drawHall(t);else if(A.wrap)drawWrap(t);else if(A.lock)drawLock(t);else if(!A.books||A.op)drawCage(t);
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
function drawCage(t){const x=W/2,b=H*.6,ch=H*.48*(1+A.wv*.1),op=A.op,n=A.i===3?2:1,hc=ch*.8,R=hc*.5,S=.242,yc=b-ch*.07,ht=hc*1.1,w=ch*.5,lw=Math.max(2,ch*.012),up=op*ch*1.3;
 const el=(y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,r*S,0,0,7);ctx.fill()};
 const bar=(a,c,l)=>{const X=x+Math.sin(a)*R,Y=yc+Math.cos(a)*R*S;ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(X,Y-ht-up);ctx.lineTo(X,Y-up);ctx.stroke()},A16=[...Array(16)].map((_,i)=>(11.25+22.5*i)*Math.PI/180);
 el(yc+ch*.025,R*1.13,'#241a0a');el(yc,R*1.1,'#4a3818');ctx.fillStyle='rgba(8,11,34,'+.72*(1-op)+')';ctx.fillRect(x-R,yc-ht,R*2,ht);glow(x,yc-hc*.5,ch*.5,'#ffe6a026');
 [90,112.5,135,157.5,180,202.5,225,247.5,270].map(d=>d*Math.PI/180).forEach(a=>bar(a,'#8f7426',lw*.8));
 const id=k=>A.i+(k?'b':''),N=k=>SC[id(k)].n,lf=k=>Math.floor(Math.max(0,t)/SC[id(k)].d*N(k)+k*9)%N(k);if(!op)A.ot=0;else if(!A.ot)A.ot=t;const e=op?t-A.ot:0;
 const P=(k,f)=>{const p=SC[id(k)].p[f];return[x+p[0]*hc,yc+p[1]*hc*S,p]},sh=(X,Y)=>{ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(X,Y,hc*.15,hc*.036,0,0,7);ctx.fill()};
 for(let k=0;k<n;k++){if(!op)A['lf'+k]=lf(k);const f=A['lf'+k]||0,[X,Y]=P(k,f);sh(X,Y);if(!op)scn(id(k),f,X,Y,hc);else{scn(id(k),e<.8?N(k)+Math.min(7,Math.floor(e*10)):N(k)+8+Math.max(0,Math.floor((e-.8)*10))%24,X,Y,hc);if(e<.3){ctx.globalAlpha=1-e/.3;scn(id(k),f,X,Y,hc);ctx.globalAlpha=1}}}
 A16.filter(a=>Math.cos(a)>0).forEach(a=>bar(a,'#ffd84d',lw));
 if(!op)for(let k=0;k<n;k++){const f=A['lf'+k],[X,Y,p]=P(k,f),q=hc/1120;[p[2],p[3]].forEach(g=>{if(!g)return;ctx.save();ctx.beginPath();ctx.arc(X+(g[0]-560)*q,Y+(g[1]-SC[id(k)].fl)*q,hc*.042,0,7);ctx.clip();scn(id(k),f,X,Y,hc);ctx.restore()})}
 el(yc-ht-up,R*1.08,'#8a6a22');el(yc-ht-up-ch*.02,R*1.0,'#b58c30');
 if(!op){const ly=yc+R*S-hc*.3,z=hc*.12;ctx.fillStyle='#d8a62a';ctx.fillRect(x-z/2,ly,z,z*.85);ctx.strokeStyle='#e9edf8';ctx.lineWidth=Math.max(2,z*.13);ctx.beginPath();ctx.arc(x,ly,z*.32,Math.PI,0);ctx.stroke()}
 const nm=(A.cur||{n:''}).n;ctx.font=`900 ${cl(ch*.115,17,34)}px "Aref Ruqaa",Tajawal,Tahoma`;ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#1a0f00';const sx=Math.cos(t*.9);ctx.save();ctx.translate(x+Math.sin(t*.9)*w*.22,b-ch*1.09);ctx.scale(.86+.14*Math.abs(sx),1);ctx.strokeText(nm,0,0);ctx.fillStyle='#ffe08a';ctx.fillText(nm,0,0);ctx.restore()}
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
/* ================= المرحلة الثانية: ورشة الشيفرة =================
   مصنع النيوكليوتيد ← البوابتان ← جسر القواعد ← آلة النسخ ← محاكاة ← القفل الثاني */
const BC={A:'#43d17a',T:'#ff5d6c',G:'#ffc93c',C:'#4aa8ff',U:'#b984ff'},BN={A:'الأدينين',T:'الثايمين',G:'الجوانين',C:'السايتوسين',U:'اليوراسيل'},PAIR={A:'T',T:'A',G:'C',C:'G'},MRN={A:'U',T:'A',G:'C',C:'G'};
const CH2=['مصنع النيوكليوتيد','بوّابتا DNA و RNA','جسر القواعد','آلة النسخ'],FT='Tajawal,Tahoma,Arial';
const PADSTD=`<button data-k="r">▶<br>يمين</button><button data-k="j">⤒<br>اقفزي</button><button data-k="f" class="f">⚡<br>ليزر</button><button data-k="s" class="h">🛸<br>الصحن</button><button data-k="l">◀<br>يسار</button>`;
function pad(h){const p=$('#advPad');if(!p)return;p.style.flexWrap=h?'wrap':'';p.innerHTML=h||PADSTD;p.classList.toggle('keys2',!!h);hud();size()}
const bkeys=l=>l.map(b=>`<button data-k="b:${b}" dir="ltr" style="background:${BC[b]};border-color:#fff;color:#08102a;font-size:25px;font-weight:900">${b}</button>`).join('');
const ask=()=>new Promise(ok=>A.ans=ok),pickN=(a,n)=>a.slice().sort(()=>R()-.5).slice(0,n);
async function screen2(t,rows,btn,v){A.bub=1;if(v)say('',v);await pop(`<h3>🛸 شاشة الصحن الطائر</h3><div style="font-weight:700">${t}</div>${rows.map(r=>`<p style="font-size:17px;padding:8px">${r}</p>`).join('')}<button data-r="1">${btn||'فهمت.. سأخرج من الفقاعة'}</button>`);if(!A)return;voice.pause();A.bub=0}
async function run(n,v){A.run=1;A.h.tx=0;say('أشعّة زوراك في الممرّ! اقفزي فوق الشعاع المنخفض، وابتعدي عن الستارة والبرج.',v);
 for(let k=0;k<n&&A;k++){await wait(k?.5:1.4);if(!A)return;const t=['cur','low','tur'][(k+A.i)%3];A.haz={t,z:1.02,side:R()<.5?-1:1,x:t==='tur'?A.h.tx:0,sp:(.36+.04*A.i)*[.85,1,1.15,1.3][A.d],ok:0};snd(200,500,.4,'square',.04);await until(()=>!A.haz&&!A.bub&&!A.fly);if(!A)return;A.wall=(k+1)/n}
 A.run=0;A.wall=0}
async function putBack(txt){S.hit();const p=pop(`<h3 style="color:#ff8a9a">قطعة خاطئة!</h3><p>${txt}</p><div class="cnt">2</div><button data-r="0">↩ أرجعيها الآن!</button>`,0,'bad'),el=A.pop;let x=2;
 const tm=setInterval(()=>{if(!A){clearInterval(tm);return}if(A.paused)return;x-=.1;const q=el.querySelector('.cnt');if(q)q.textContent=Math.max(1,Math.ceil(x));if(x<=0){clearInterval(tm);if(el.isConnected)el._x('late')}},100);
 const a=await p;clearInterval(tm);if(!A)return false;if(a==='0'){S.good();return true}await mistake();return false}
async function attack(x,t,v,hp){S.growl();pad();A.sol={x,z:1,hp:hp||2+(A.d>1?1:0),sp:(.2+.02*A.i)*[.8,1,1.2,1.4][A.d],t:0,fl:0,dead:0,ph:R()*6};say(t,v);await until(()=>!A.sol&&!A.bub&&!A.fly)}
async function story2(){A.cur=null;A.lamps=0;const F=[factory,gates,bridge,machine];
 await say('الطابق الثاني: ورشة الشيفرة. هنا يصنع زوراك شيفرةً مزيّفة، والقفل الثاني معلّقٌ فوق جزيء DNA، وحوله أربعة مصابيح.','t01');if(!A)return;
 for(let i=0;i<4;i++){A.i=i;A.mis=0;A.h.tx=-.85;A.goal=CH2[i];hud();await F[i]();if(!A)return;A.fac=A.gt=A.br=A.mc=null;pad();A.lamps=i+1;A.pow=Math.min(1,A.pow+.2);hud();S.lock();
  await say('أضاء المصباح '+['الأول','الثاني','الثالث','الرابع'][i]+' من مصابيح القفل الثاني!',['t10','t11','t12','t13'][i]);if(!A)return}
 A.goal='القفل الثاني';hud();A.h.tx=0;A.shootLock=null;say('أضاءت المصابيح الأربعة! اضغطي على القفل الثاني لتطلقي الليزر عليه.','t40');await new Promise(ok=>A.shootLock=ok);S.lock();A.lock=2;for(let i=0;i<50;i++)A.fx.push({x:W/2,y:H*.27,vx:(R()-.5)*520,vy:(R()-.6)*440,t:1.2,c:i%2?'#ffd76a':'#5ad1ff'});
 await wait(.8);await say('تحطّم القفل الثاني! لكنّ باب الورشة حاسوبٌ، ولا يُفتح إلا لمن تجيب عن أسئلته.','t41');if(A)close(true)}
/* ---------- ١) مصنع النيوكليوتيد ---------- */
async function factory(){
 await say('التحدّي الأول: مصنع النيوكليوتيد.','t02');if(!A)return;
 await screen2('النيوكليوتيد ثلاثة أجزاء، كما حدّدها ليفين:',['١. <b style="color:#7dffb0">سكر خماسي</b>: منقوص الأكسجين في DNA، ورايبوزي في RNA','٢. <b style="color:#ffb35a">مجموعة فوسفات</b>: ترتبط بذرّة الكربون رقم 5','٣. <b style="color:#5ad1ff">قاعدة نيتروجينية</b>: ترتبط بذرّة الكربون رقم 1'],0,'t03');if(!A)return;
 for(let r=0;r<2;r++){const dna=r===0;A.fac={dna,st:0,off:0,need:null,put:{},it:pickN([{k:'s',v:'d',n:'سكر منقوص الأكسجين'},{k:'s',v:'r',n:'سكر رايبوزي'},{k:'p',n:'مجموعة فوسفات'},{k:'b',v:'T',n:'قاعدة T'},{k:'b',v:'U',n:'قاعدة U'},{k:'x',n:'حمض أميني'},{k:'x',n:'هستون'}],7)};
  A.goal=(dna?'ركّبي نيوكليوتيد DNA':'ركّبي نيوكليوتيد RNA');hud();
  if(!dna){await say('والآن ركّبي نيوكليوتيدًا لجزيء RNA. انتبهي إلى نوع السكر والقاعدة!','t08');if(!A)return}
  const Q=[['اضغطي على السكر الخماسي المناسب لجزيء '+(dna?'DNA':'RNA')+'.',i=>i.k==='s'&&i.v===(dna?'d':'r')],['أحسنتِ! التقطي الآن مجموعة الفوسفات عن الحزام.',i=>i.k==='p'],['بقيت القاعدة النيتروجينية الخاصّة بـ '+(dna?'DNA':'RNA')+'.',i=>i.k==='b'&&i.v===(dna?'T':'U')]];
  for(let s=0;s<3;s++){A.fac.st=s;let it;
   for(;;){say(Q[s][0],dna?['t04','t06','t07'][s]:null);A.fac.grab=1;it=await ask();if(!A)return;A.fac.grab=0;if(Q[s][1](it))break;
    const why=it.k==='x'?it.n+' ليس من أجزاء النيوكليوتيد.':it.k==='s'&&s===0?'السكر '+(it.v==='r'?'الرايبوزي يوجد في RNA، لا في DNA.':'منقوص الأكسجين يوجد في DNA، لا في RNA.'):it.k==='b'&&s===2?(it.v==='U'?'اليوراسيل U يوجد في RNA، لا في DNA.':'الثايمين T يوجد في DNA، لا في RNA.'):'ليست هذه القطعة المطلوبة الآن.';
    const ok=await putBack(why);if(!A)return;await say((ok?'أرجعتِها في الوقت المناسب! ':'')+why);if(!A)return;await wait(1.4);if(!A)return}
   it.gone=1;S.good();
   if(s===0){A.fac.put.s=it;await wait(.5);if(!A)return;if(dna){A.fac.put.s=null;await attack(.6,'جنديّ خرج من خلف الحزام وخطف السكر! أطلقي الليزر عليه لتستعيديه.','t05');if(!A)return;A.fac.put.s=it;S.good();await say('استعدتِ السكر!')}}
   else{const c=s===1?5:1;A.fac.hold=it;for(;;){A.fac.need=c;say('أين تضعينها؟ اضغطي على ذرّة الكربون الصحيحة في السكر.',dna&&s===1?'t09':null);const n=await ask();if(!A)return;if(n===c)break;S.hit();await say(s===1?'لا! ترتبط مجموعة الفوسفات بذرّة الكربون رقم 5.':'لا! ترتبط القاعدة النيتروجينية بذرّة الكربون رقم 1.');if(!A)return;await mistake();if(!A)return}
    A.fac.need=null;A.fac.hold=null;A.fac.put[s===1?'p':'b']=it;S.good()}
   if(!A)return}
  await say(dna?'اكتمل نيوكليوتيد DNA: سكر منقوص الأكسجين، وفوسفات، وقاعدة نيتروجينية.':'اكتمل نيوكليوتيد RNA: سكر رايبوزي، وفوسفات، وقاعدة نيتروجينية.',dna?'t14':'t15');if(!A)return;await wait(.7);if(!A)return}}
function ringPts(){const L=H<340,x=W/2,y=H*(L?.31:.235),r=Math.min(W*.15,H*(L?.155:.105));const p=a=>[x+Math.cos(a*Math.PI/180)*r,y+Math.sin(a*Math.PI/180)*r];const c=[null,p(-10),p(58),p(122),p(190),0],q=c[4];c[5]=[q[0]-r*.35,q[1]-r*.85];return{x,y,r,c,o:p(-90)}}
function facItems(){const f=A.fac,w=cl(W*.23,84,120),h=cl(H*.1,38,60),L=f.it.length*(w+16),y=H*(H<340?.665:.425);return f.it.map((i,k)=>{let x=((k*(w+16)+f.off)%L+L)%L-w;return{i,x,y,w,h}})}
function facTap(x,y){const f=A.fac;if(f.need){const g=ringPts();let b=0,m=1e9;for(let k=1;k<6;k++){const d=Math.hypot(x-g.c[k][0],y-g.c[k][1]);if(d<m){m=d;b=k}}if(m<Math.max(34,g.r*.55)&&A.ans){const a=A.ans;A.ans=null;a(b)}return true}
 if(f.grab){const t=facItems().find(o=>!o.i.gone&&Math.abs(x-o.x-o.w/2)<o.w/2+8&&Math.abs(y-o.y)<o.h/2+12);if(t&&A.ans){const a=A.ans;A.ans=null;S.scan&&snd(500,700,.1);a(t.i);return true}}return false}
const ICO={s:'#7dffb0',p:'#ffb35a',b:'#5ad1ff',x:'#c9a0ff'};
function txt(s,x,y,z,c,o){ctx.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';ctx.font=`900 ${z}px ${FT}`;ctx.textAlign='center';ctx.textBaseline='middle';if(o){ctx.strokeStyle=o;ctx.lineWidth=z*.22;ctx.lineJoin='round';ctx.strokeText(s,x,y)}ctx.fillStyle=c;ctx.fillText(s,x,y);ctx.textBaseline='alphabetic';ctx.direction='rtl'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function fitT(s,x,y,z,w,c){ctx.font=`900 ${z}px ${FT}`;const m=ctx.measureText(s).width;const p=s.split(' ');if(m>w&&p.length>1){let b=1,best=1e9;for(let k=1;k<p.length;k++){const q=Math.max(ctx.measureText(p.slice(0,k).join(' ')).width,ctx.measureText(p.slice(k).join(' ')).width);if(q<best){best=q;b=k}}const k=Math.min(1,w/best)*z;txt(p.slice(0,b).join(' '),x,y-k*.58,k,c);txt(p.slice(b).join(' '),x,y+k*.62,k,c)}else txt(s,x,y,Math.min(1,w/m)*z,c)}
function drawFactory(t){const f=A.fac,g=ringPts(),{r,c}=g;const Ls=H<340;rr(W*.05,H*(Ls?.02:.05),W*.9,H*(Ls?.53:.305),16);ctx.fillStyle='#071036e6';ctx.fill();ctx.strokeStyle='#5ad1ff';ctx.lineWidth=3;ctx.stroke();
 txt(f.dna?'نيوكليوتيد DNA':'نيوكليوتيد RNA',Ls?W*.83:W/2,Ls?H*.09:H*.05+15,cl(H*.03,13,18),'#ffd76a');
 const s=f.put.s,ln=(a,b,k)=>{ctx.strokeStyle=k;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()};
 const P=[c[5][0]-r*1.05,c[5][1]+r*.1],B=[c[1][0]+r*1.15,c[1][1]-r*.45];
 ctx.setLineDash(f.put.p?[]:[6,6]);ln(c[5],P,f.put.p?'#fff':'#ffffff55');ctx.setLineDash(f.put.b?[]:[6,6]);ln(c[1],B,f.put.b?'#fff':'#ffffff55');ctx.setLineDash([]);
 ctx.beginPath();ctx.moveTo(...g.o);[1,2,3,4].forEach(k=>ctx.lineTo(...c[k]));ctx.closePath();ctx.fillStyle=s?'#1c8a5a':'#ffffff12';ctx.fill();ctx.strokeStyle=s?'#7dffb0':'#ffffff66';ctx.lineWidth=4;ctx.setLineDash(s?[]:[6,6]);ctx.stroke();ctx.beginPath();ctx.moveTo(...c[4]);ctx.lineTo(...c[5]);ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(P[0],P[1],r*.42,0,7);ctx.fillStyle=f.put.p?'#ff9a2e':'#ffffff12';ctx.fill();ctx.strokeStyle='#ffb35a';ctx.lineWidth=3;ctx.stroke();fitT(f.put.p?'فوسفات':'؟',P[0],P[1],r*.27,r*.75,'#fff');
 rr(B[0]-r*.1,B[1]-r*.36,r*1.05,r*.72,8);ctx.fillStyle=f.put.b?BC[f.put.b.v]:'#ffffff12';ctx.fill();ctx.strokeStyle='#5ad1ff';ctx.stroke();txt(f.put.b?f.put.b.v:'؟',B[0]+r*.43,B[1],r*.5,f.put.b?'#08102a':'#fff');
 fitT(s?(s.v==='d'?'منقوص الأكسجين':'رايبوزي'):'السكر؟',g.x,g.y+r*.08,r*.25,r*1.15,'#fff');
 for(let k=1;k<6;k++){const n=f.need,z=r*.2*(n?1.25+.15*Math.sin(t*6):1);if(n)glow(c[k][0],c[k][1],z*2.6,'#ffd76a88');ctx.beginPath();ctx.arc(c[k][0],c[k][1],z,0,7);ctx.fillStyle=n?'#ffd76a':'#e9f2ff';ctx.fill();txt(k,c[k][0],c[k][1]+1,z*1.4,'#08102a')}
 // الحزام
 const it=facItems(),y=it[0].y,h=it[0].h;ctx.fillStyle='#1a2140';ctx.fillRect(-20,y-h*.62,W+40,h*1.24);ctx.fillStyle='#c9a13b';ctx.fillRect(-20,y-h*.66,W+40,4);ctx.fillRect(-20,y+h*.62,W+40,4);ctx.fillStyle='#ffffff14';for(let k=-1;k<W/34+2;k++)ctx.fillRect(k*34+(f.off%34),y-h*.6,4,h*1.2);
 it.forEach(o=>{if(o.i.gone)return;const X=o.x,Y=o.y-o.h/2;if(f.grab)glow(X+o.w/2,o.y,o.w*.62,ICO[o.i.k]+'44');rr(X,Y,o.w,o.h,12);ctx.fillStyle='#0c1a4a';ctx.fill();ctx.strokeStyle=ICO[o.i.k];ctx.lineWidth=3;ctx.stroke();fitT(o.i.n,X+o.w/2,o.y,cl(o.h*.36,14,18),o.w-10,'#fff')});
 if(f.hold){const z=Math.max(170,W*.3);const hy=H*(Ls?.8:.51);rr(W/2-z/2,hy,z,34,12);ctx.fillStyle='#ffd76a';ctx.fill();txt('معكِ: '+f.hold.n,W/2,hy+18,14,'#1a1200')}}
/* ---------- ٢) البوابتان ---------- */
const GP=[['سلسلتان ملتفّتان','D'],['سلسلة واحدة','R'],['سكر منقوص الأكسجين','D'],['سكر رايبوزي','R'],['القاعدة T','D'],['القاعدة U','R'],['mRNA','R'],['tRNA','R'],['المكوّن الرئيس للكروموسوم','D'],['له ثلاثة أنواع','R'],['ينقل الصفات من جيل إلى آخر','D'],['يعبّر عن الصفات بتكوين البروتينات','R']];
async function gates(){
 await say('التحدّي الثاني: بوّابتا DNA و RNA.','t16');if(!A)return;
 await screen2('قارني قبل أن تفرزي القطع:',['<b style="color:#7cc4ff">DNA</b>: سلسلتان ملتفّتان لولبيًّا، سكر منقوص الأكسجين، القاعدة T','<b style="color:#ff9ad0">RNA</b>: سلسلة واحدة، سكر رايبوزي، القاعدة U بدل T','<b style="color:#7cc4ff">DNA</b> يحمل المعلومات الوراثية وينقلها، و<b style="color:#ff9ad0">RNA</b> يعبّر عنها بتكوين البروتينات'],0,'t17');if(!A)return;
 await run(2+(A.d>1?1:0),'t18');if(!A)return;A.h.tx=0;
 const n=[6,8,10,12][A.d];let q=pickN(GP.slice(0,6),6).concat(pickN(GP.slice(6),6)).slice(0,n);let done=0;let first=1;
 while(q.length){const p=q.shift(),T=[11,9,7.5,6.5][A.d];A.goal=`القطع المفروزة: ${done} من ${n}`;hud();A.gt={p,t:T,T,go:0};pad(`<button data-k="b:D" style="background:#1d5fc4">▶<br>بوّابة DNA</button><button data-k="b:R" style="background:#b03a86">◀<br>بوّابة RNA</button>`);
  say(first?'اضغطي على البوّابة الصحيحة قبل أن ينتهي الوقت!':'إلى أيّ بوّابة تنتمي هذه القطعة؟',first?'t19':null);first=0;
  const a=await ask();if(!A)return;A.gt.go=a==='X'?0:a;A.h.tx=a==='D'?.6:a==='R'?-.6:0;await wait(.55);if(!A)return;
  const nm=p[1]==='D'?'DNA':'RNA';A.gt.p=null;
  if(a===p[1]){done++;S.good();A.h.tx=0;if(done===Math.floor(n/2)){await attack(.5,'جنود زوراك يهجمون من بين البوّابتين! أطلقي الليزر.','t20',1);if(!A)return}}
  else{q.push(p);say(a==='X'?`انتهى الوقت! «${p[0]}» من ${nm}.`:`خطأ! «${p[0]}» من ${nm}.`);await wait(1.6);if(!A)return;await mistake();if(!A)return;if(a!=='X'){await attack(a==='D'?.6:-.6,'خرج جنديّ من البوّابة الخاطئة! قاتليه.',null,1);if(!A)return}}
  A.h.tx=0}
 A.goal=`القطع المفروزة: ${n} من ${n}`;hud();await say('فُرزت القطع كلّها! DNA سلسلتان وفيه الثايمين، و RNA سلسلة واحدة وفيه اليوراسيل.','t21')}
function gatePos(){const w=W*.36,h=H*.34,y=H*.17;return{w,h,y,D:W*.95-w,R:W*.05}}
function drawGates(t){const g=gatePos(),q=A.gt;[['D','DNA','#3d8bff'],['R','RNA','#ff6ab8']].forEach(([k,n,c])=>{const x=g[k],on=q.go===k;glow(x+g.w/2,g.y+g.h*.55,g.w*.75,c+(on?'cc':'55'));ctx.fillStyle='#050a22';rr(x,g.y,g.w,g.h,[g.w/2,g.w/2,6,6]);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=on?10:6;ctx.stroke();
  const m=k==='D'?2:1;for(let s=0;s<m;s++){ctx.strokeStyle=c;ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<=24;i++){const yy=g.y+g.h*(.42+.5*i/24),xx=x+g.w/2+Math.sin(i*.55+t*1.6+s*Math.PI)*g.w*.14;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke()}
  txt(n,x+g.w/2,g.y+g.h*.26,cl(g.w*.22,20,38),'#fff',c)});
 if(q.p){const w=Math.min(W*.62,300),h=cl(H*.11,46,64),k=q.go?1:0,x=lerp(W/2,(q.go?g[q.go]+g.w/2:W/2),k),y=H*.085+(q.go?H*.22:Math.sin(t*3)*4);glow(x,y,w*.6,'#ffd76a55');rr(x-w/2,y-h/2,w,h,14);ctx.fillStyle='#fff6d6';ctx.fill();ctx.strokeStyle='#ffb300';ctx.lineWidth=4;ctx.stroke();fitT(q.p[0],x,y,cl(h*.38,17,23),w-16,'#241400');
  const f=Math.max(0,q.t/q.T);ctx.fillStyle='#0008';ctx.fillRect(W*.1,H*.15,W*.8,7);ctx.fillStyle=f<.35?'#ff4460':'#6bff9a';ctx.fillRect(W*.1+W*.8*(1-f),H*.15,W*.8*f,7)}}
/* ---------- لوحة السلسلة (الجسر وآلة النسخ) ---------- */
function drawStrand(o,t){const n=o.a.length,pw=W*.94,x0=W*.03,c=Math.min((pw-64)/n,H*.13,58),X=W/2-c*n/2,y1=H*.145,z=c*.8,gap=Math.min(H*.12,64),y2=y1+z+gap;
 rr(x0,H*.03,pw,y2+z/2+14-H*.03,16);ctx.fillStyle='#071036e6';ctx.fill();ctx.strokeStyle='#5ad1ff';ctx.lineWidth=3;ctx.stroke();if(H>=340)txt(o.t1,W/2,H*.03+15,cl(H*.028,12,16),'#ffd76a');
 const s=cl(c*.42,13,17);txt(o.e1[0],X-15,y1,s,'#fff');txt(o.e1[1],X+c*n+15,y1,s,'#fff');txt(o.e2[0],X-15,y2,s,'#fff');txt(o.e2[1],X+c*n+15,y2,s,'#fff');
 ctx.strokeStyle='#9fb4ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(X,y1-z*.5);ctx.lineTo(X+c*n,y1-z*.5);ctx.moveTo(X,y2+z*.5);ctx.lineTo(X+c*n,y2+z*.5);ctx.stroke();
 for(let k=0;k<n;k++){const x=X+c*k+c/2,b=o.b[k],cur=k===o.k;if(cur)glow(x,(y1+y2)/2,c*1.25,'#ffd76a66');rr(x-z/2,y1-z/2,z,z,7);ctx.fillStyle=BC[o.a[k]];ctx.fill();txt(o.a[k],x,y1+1,z*.7,'#08102a');
  rr(x-z/2,y2-z/2,z,z,7);if(b){ctx.fillStyle=BC[b];ctx.fill();txt(b,x,y2+1,z*.7,'#08102a')}else{ctx.fillStyle=cur?'#ffd76a33':'#ffffff10';ctx.fill();ctx.strokeStyle=cur?'#ffd76a':'#ffffff55';ctx.lineWidth=cur?4:2;ctx.stroke();if(cur)txt('؟',x,y2+1,z*.6,'#ffd76a')}
  const m=o.h&&o.h[k];if(m){for(let j=0;j<m;j++){const xx=x+(j-(m-1)/2)*z*.28;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(xx,y1+z/2+3);ctx.lineTo(xx,y2-z/2-3);ctx.stroke();ctx.setLineDash([])}}}
 return y2+z/2}
/* ---------- ٣) جسر القواعد ---------- */
function seqOf(n){let s;do{s=Array.from({length:n},()=>'ATGC'[R()*4|0])}while(new Set(s).size<4);return s}
async function bridge(){
 await say('التحدّي الثالث: جسر القواعد.','t22');if(!A)return;
 await screen2('الجسر سلّم DNA مكسور. أصلحيه بهذه القاعدة:',['<span dir="ltr" style="font-size:22px">A ═ T</span><br>رابطتان هيدروجينيتان','<span dir="ltr" style="font-size:22px">C ≡ G</span><br>ثلاث روابط هيدروجينية','السلسلتان متعاكستان في الاتجاه'],0,'t23');if(!A)return;
 const n=[6,7,8,10][A.d],a=seqOf(n);A.h.tx=0;A.br={a,b:[],h:[],k:0,p:0,brk:0,t1:'أكملي السلسلة المتمّمة في DNA',e1:["5'","3'"],e2:["3'","5'"]};
 for(let k=0;k<n;k++){A.br.k=k;A.goal=`درجات الجسر: ${k} من ${n}`;hud();const c=PAIR[a[k]],m='AT'.includes(c)?2:3;
  if(k===Math.floor(n/2)){await attack(0,'جنديّ يقف في وسط الجسر! أبعديه بالليزر.','t26');if(!A)return}
  for(;;){pad(bkeys(['A','T','G','C']));say('ما القاعدة المكمّلة للقاعدة '+a[k]+'؟',k===0?'t24':null);const r=await ask();if(!A)return;if(r===c)break;A.br.brk=1;A.bub=1;S.hit();say(`انكسرت الدرجة! ${BN[a[k]]} ${a[k]} يرتبط مع ${BN[c]} ${c}.`,A.f27?null:'t27');A.f27=1;await wait(2.4);if(!A)return;A.bub=0;await mistake();if(!A)return;A.br.brk=0}
  A.br.b[k]=c;S.good();
  for(;;){pad(`<button data-k="b:2">رابطتان<br><span style="font-size:22px">═</span></button><button data-k="b:3">ثلاث روابط<br><span style="font-size:22px">≡</span></button>`);say(`كم رابطة هيدروجينية بين ${a[k]} و ${c}؟`,k===0?'t25':null);const r=await ask();if(!A)return;if(+r===m)break;S.hit();say(m===2?'بين A و T رابطتان هيدروجينيتان.':'بين C و G ثلاث روابط هيدروجينية.');await wait(1.6);if(!A)return;await mistake();if(!A)return}
  A.br.h[k]=m;S.jump();A.h.vy=2;A.br.p=k+1;await wait(.75);if(!A)return}
 A.br.k=-1;A.goal=`درجات الجسر: ${n} من ${n}`;hud();const tot=A.br.h.reduce((x,y)=>x+y,0);
 pad();const op=[tot,tot+1+(R()*2|0),tot-1-(R()*2|0)].sort(()=>R()-.5);
 for(;;){const r=await pop(`<h3>🔓 رمز نهاية الجسر</h3><p style="font-size:17px">كم رابطة هيدروجينية في الجسر كلّه؟</p><div style="direction:ltr;font-weight:900;font-size:19px;letter-spacing:3px">${a.join('')}<br>${A.br.b.join('')}</div><div style="font-weight:700;margin-top:6px">كلّ A مع T رابطتان، وكلّ C مع G ثلاث روابط</div>${op.map(o=>`<button data-r="${o}">${o} رابطة</button>`).join('')}`);if(!A)return;if(+r===tot)break;S.hit();await mistake();if(!A)return}
 S.good();await say('عبرتِ الجسر! الأدينين مع الثايمين برابطتين، والسايتوسين مع الجوانين بثلاث روابط.','t28')}
function drawBridge(t){const b=A.br;ctx.fillStyle='#16062c';ctx.beginPath();const a0=px(-1.3,0),a1=px(1.3,0),z0=px(1.2,1),z1=px(-1.2,1);ctx.moveTo(a0[0],H+20);ctx.lineTo(a1[0],H+20);ctx.lineTo(...z0.slice(0,2));ctx.lineTo(...z1.slice(0,2));ctx.fill();glow(W/2,H*.9,W*.7,'#ff2a8a33');
 A.bp=(A.bp||0)+((b.p)-(A.bp||0))*.08;const n=b.a.length;for(const s of[-1,1]){ctx.strokeStyle='#9fb4ff';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(...px(s*.62,0).slice(0,2));ctx.lineTo(...px(s*.62,1).slice(0,2));ctx.stroke()}
 for(let k=Math.min(n-1,Math.floor(A.bp)+5);k>=0;k--){const z=(k-A.bp+.55)/5;if(z<-.05||z>1)continue;const l=px(-.62,z),m=px(0,z),r=px(.62,z),w=16*l[2];const br=k===b.k&&b.brk;ctx.lineCap='butt';ctx.lineWidth=w;ctx.strokeStyle=BC[b.a[k]];ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(m[0],m[1]);ctx.stroke();ctx.strokeStyle=b.b[k]?BC[b.b[k]]:br?'#ff2244':'#ffffff22';ctx.beginPath();ctx.moveTo(m[0]+3,m[1]+(br?12:0));ctx.lineTo(r[0],r[1]);ctx.stroke()}
 drawStrand(b,t)}
/* ---------- ٤) آلة النسخ ---------- */
async function machine(){
 await say('التحدّي الرابع: آلة النسخ.','t29');if(!A)return;
 await screen2('اكتبي سلسلة mRNA مقابل سلسلة DNA:',['<span dir="ltr" style="font-size:20px">A → U &nbsp; T → A &nbsp; G → C &nbsp; C → G</span>','لا يوجد الثايمين T في RNA، ويحلّ محلّه اليوراسيل U','برج الليزر يصوّب نحوكِ: ابتعدي يمينًا أو يسارًا عن الدائرة الحمراء'],0,'t30');if(!A)return;
 await run(2+(A.d>1?1:0));if(!A)return;A.h.tx=0;
 const n=[6,8,10,12][A.d],a=seqOf(n);const kb=()=>pad(`<div class="kb" style="flex:1 0 100%;display:flex;gap:7px">${bkeys(['A','U','G','C','T'])}</div><button data-k="r">▶ يمين</button><button data-k="l">◀ يسار</button>`);
 A.mc={a,b:[],k:0,t1:'فوق: سلسلة DNA — تحت: سلسلة mRNA',e1:["3'","5'"],e2:["5'","3'"],nx:A.t+5};kb();
 for(let k=0;k<n;k++){A.mc.k=k;A.goal=`كتبتِ ${k} من ${n} قواعد`;hud();
  if(k===Math.floor(n/2)){A.mc.nx=1e9;await until(()=>!A.haz&&!A.bub&&!A.fly);if(!A)return;await attack(R()<.5?-.5:.5,'الجنود يحاولون خطف سلسلة mRNA! أطلقي الليزر.','t32');if(!A)return;A.mc.nx=A.t+5;kb()}
  for(;;){say('ماذا تكتبين في mRNA مقابل '+a[k]+'؟',k===0?'t31':null);const r=await ask();if(!A)return;if(A.bub||A.fly)await until(()=>!A.bub&&!A.fly);if(!A)return;if(r===MRN[a[k]])break;S.hit();say(r==='T'?'لا يوجد الثايمين T في RNA! نكتب اليوراسيل U بدلًا منه.':`مقابل ${a[k]} في DNA نكتب ${MRN[a[k]]} في mRNA.`,r==='T'?'t33':null);await wait(1.8);if(!A)return;await mistake();if(!A)return}
  A.mc.b[k]=MRN[a[k]];S.good()}
 A.mc.k=-1;A.mc.nx=1e9;A.haz=null;pad();A.goal='اكتملت السلسلة';hud();await until(()=>!A.bub&&!A.fly);if(!A)return;await say('اكتملت سلسلة mRNA! شاهدي على الشاشة الكبيرة إلى أين تذهب.','t34');if(!A)return;await sim()}
/* محاكاة للمشاهدة فقط: النسخ ثم الترجمة */
async function sim(){const m=A.mc;A.mc=null;A.goal='شاشة العرض: من DNA إلى البروتين';hud();pad('<button data-k="b:skip">⏭ تخطّي العرض</button>');A.sim={p:0,t:0};let sk=0;ask().then(()=>{sk=1;voice.pause()});
 const L=[['ينفتح جزيء DNA عند الجين، وتبتعد السلسلتان.','t35'],['تُبنى سلسلة mRNA مقابل سلسلة DNA. هذه عملية النسخ.','t36'],['تخرج سلسلة mRNA من النواة إلى السيتوبلازم.','t37'],['وفي عملية الترجمة تُستخدم رسالتها لتكوين بروتينٍ محدّد يُظهر الصفة.','t38']];
 for(let k=0;k<4&&!sk;k++){A.sim.p=k;A.sim.t=0;let v=0;say(...L[k]).then(()=>v=1);await until(()=>sk||(v&&A.sim.t>4.6));if(!A)return}
 A.ans=null;A.sim=null;A.mc=null}
function drawSim(t){const s=A.sim,q=cl(s.t/4,0,1),e=q*q*(3-2*q),x0=W*.04,y0=H*.04,w=W*.92,h=Math.min(H*.92,W*1.25);ctx.save();rr(x0,y0,w,h,16);ctx.fillStyle='#05102e';ctx.fill();ctx.strokeStyle='#5ad1ff';ctx.lineWidth=4;ctx.stroke();ctx.clip();
 const D='TACGGATC'.split(''),n=8,c=w*.72/n,z=c*.62,cx=k=>x0+w*.14+c*(k+.5),cy=y0+h*.42;
 const base=(b,x,y,r)=>{rr(x-r/2,y-r/2,r,r,5);ctx.fillStyle=BC[b];ctx.fill();txt(b,x,y+1,r*.72,'#08102a')};
 const lab=(l,x,y,k)=>txt(l,x,y,cl(w*.042,13,18),k||'#fff','#05102e');
 if(s.p<2){const op=s.p?1:e,g=z*.55+op*h*.2;ctx.strokeStyle='#9fb4ff';ctx.lineWidth=6;for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(x0,cy+d*z);ctx.quadraticCurveTo(x0+w/2,cy+d*(g*1.6+z*.3),x0+w,cy+d*z);ctx.stroke()}
  D.forEach((b,k)=>{const u=(k+.5)/n*.72+.14,o=4*u*(1-u),G=lerp(z*.55,g,o);base(b,cx(k),cy-G,z);base(PAIR[b],cx(k),cy+G,z);if(op<.4){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(cx(k),cy-G+z/2);ctx.lineTo(cx(k),cy+G-z/2);ctx.stroke();ctx.setLineDash([])}
   if(s.p===1&&k<e*n+.2){base(MRN[b],cx(k),cy-G+z*1.25,z)}});
  lab('DNA',x0+w*.08,cy-z*1.9,'#9fd0ff');if(s.p===1)lab('mRNA',x0+w*.92,cy,'#ff9ad0');lab(s.p?'النسخ':'ينفتح جزيء DNA',x0+w/2,y0+h*.93,'#ffd76a')}
 else if(s.p===2){const nx=x0+w*.76,ny=y0+h*.45,r=Math.min(w*.3,h*.36);glow(nx,ny,r*1.4,'#ffa53c55');ctx.beginPath();ctx.arc(nx,ny,r,.35+Math.PI,Math.PI*3-.35);ctx.fillStyle='#ffa53c2e';ctx.fill();ctx.strokeStyle='#ffb35a';ctx.lineWidth=7;ctx.stroke();lab('النواة',nx,ny-r*.62,'#ffcf8a');lab('السيتوبلازم',x0+w*.22,y0+h*.14,'#9fd0ff');const m=z*.72;for(let k=0;k<n;k++)base(MRN[D[k]],lerp(nx-r*.1,x0+w*.27,e)+(k-3.5)*m*.98,ny+Math.sin(t*4+k*.7)*5,m*.9);lab('mRNA تخرج من النواة',x0+w/2,y0+h*.93,'#ffd76a')}
 else{const y=y0+h*.62,rx=lerp(x0+w*.2,x0+w*.8,e);ctx.fillStyle='#7a5bd6';ctx.beginPath();ctx.ellipse(rx,y-z*.95,z*1.7,z*1.05,0,0,7);ctx.fill();ctx.fillStyle='#5a3fb4';ctx.beginPath();ctx.ellipse(rx,y+z*.75,z*1.4,z*.55,0,0,7);ctx.fill();D.forEach((b,k)=>base(MRN[b],cx(k),y,z));
  const C=['#ff7a5a','#ffd76a','#6bff9a','#5ad1ff','#ff9ad0','#c9a0ff'],m=Math.floor(e*6+.6);for(let k=0;k<m;k++){const X=rx-(m-1-k)*z*.7,Y=y-z*2.35-Math.sin(k*.8+t)*z*.16;ctx.fillStyle=C[k];ctx.beginPath();ctx.arc(X,Y,z*.4,0,7);ctx.fill();ctx.strokeStyle='#fff8';ctx.lineWidth=2;ctx.stroke()}
  lab('سلسلة البروتين',x0+w/2,y0+h*.1,'#ffcf8a');lab('الترجمة: تكوين البروتين',x0+w/2,y0+h*.93,'#ffd76a')}
 ctx.restore()}
/* ---------- قاعة الورشة والقفل الثاني ---------- */
function mkWall(){const c=document.createElement('canvas');c.width=1000;c.height=620;const g=c.getContext('2d');const b=g.createLinearGradient(0,0,0,620);b.addColorStop(0,'#070a20');b.addColorStop(1,'#182250');g.fillStyle=b;g.fillRect(0,0,1000,620);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let k=0;k<6;k++){const x=k*170+12;g.fillStyle='#0b1130';g.fillRect(x,30,146,560);g.strokeStyle='#33427e';g.lineWidth=3;g.strokeRect(x,30,146,560);g.fillStyle='#8a742f';g.fillRect(x+152,0,9,620);
  for(let m=0;m<9;m++){const y=60+m*58;g.fillStyle=['#43d17a','#ff5d6c','#ffc93c','#4aa8ff'][r()*4|0]+'99';g.fillRect(x+14,y,30+r()*80,7);g.fillStyle='#5ad1ff44';g.fillRect(x+14,y+16,110*r()+10,4);if(r()<.4){g.fillStyle='#ff6ab8';g.beginPath();g.arc(x+130,y+10,5,0,7);g.fill()}}}return c}
function drawLock2(t){const x=W/2,y=H*.27,s=Math.min(W,H)*.13;for(let k=0;k<26;k++){const a=k*.42+t*.9,yy=lerp(H*.02,H*.56,k/25),w=s*1.5,p=['AT','CG','TA','GC'][k%4],xa=x+Math.sin(a)*w,xb=x-Math.sin(a)*w;ctx.globalAlpha=.75;ctx.lineWidth=5;ctx.strokeStyle=BC[p[0]];ctx.beginPath();ctx.moveTo(xa,yy);ctx.lineTo(x,yy);ctx.stroke();ctx.strokeStyle=BC[p[1]];ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(xb,yy);ctx.stroke();ctx.fillStyle='#9fd0ff';ctx.beginPath();ctx.arc(xa,yy,6,0,7);ctx.arc(xb,yy,6,0,7);ctx.fill()}ctx.globalAlpha=1;
 [-1.9,-1.1,1.1,1.9].forEach((u,k)=>{const lx=x+u*s*(Math.abs(u)>1.5?1.35:1.75),ly=y+(Math.abs(u)>1.5?-s*.9:s*1.3),on=k<A.lamps;if(on)glow(lx,ly,s*1.1,'#ffe27a');ctx.beginPath();ctx.arc(lx,ly,s*.3,0,7);ctx.fillStyle=on?'#fff0a8':'#2b3358';ctx.fill();ctx.strokeStyle='#d8a62a';ctx.lineWidth=4;ctx.stroke()});
 if(A.lock!==2){ctx.strokeStyle='#e9edf8';ctx.lineWidth=s*.22;ctx.beginPath();ctx.arc(x,y-s*.35,s*.55,Math.PI,0);ctx.stroke();ctx.fillStyle='#d8a62a';ctx.fillRect(x-s*.85,y-s*.35,s*1.7,s*1.35);txt('٢',x,y+s*.36,s*.95,'#3b2600');if(A.shootLock){ctx.strokeStyle='#ff5570';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,s*(1.6+.1*Math.sin(t*6)),0,7);ctx.stroke()}}}
function drawHall(t){if(A.fac)drawFactory(t);else if(A.gt)drawGates(t);else if(A.br)drawBridge(t);else if(A.mc)drawStrand(A.mc,t);else if(!A.run)drawLock2(t)}
function step2(d){if(A.sim)A.sim.t+=d;const busy=A.sol||A.bub||A.fly||A.pop&&A.pop.isConnected;
 if(A.fac&&!busy)A.fac.off+=d*[34,46,58,70][A.d];
 if(A.gt&&A.gt.p&&!A.gt.go&&!busy&&A.ans){A.gt.t-=d;if(A.gt.t<=0){const a=A.ans;A.ans=null;a('X')}}
 if(A.mc&&A.t>A.mc.nx&&!A.haz&&!busy){A.mc.nx=A.t+[10,8.5,7,6][A.d];A.haz={t:'tur',z:1.02,x:A.h.tx,sp:.3*[.8,1,1.15,1.3][A.d],ok:0};snd(200,500,.4,'square',.05)}}
/* ---------- الدورة ---------- */
function step(d){A.t+=d;if(A.st)step2(d);const h=A.h;h.x+=(h.tx-h.x)*Math.min(1,d*9);if(h.y>0||h.vy>0){h.y=Math.max(0,h.y+h.vy*d);h.vy-=4.6*d;if(h.y<=0)h.vy=0}
 A.cd-=d;A.sh=Math.max(0,A.sh-d);A.wv+=(A.wall-A.wv)*Math.min(1,d*2);A.bv+=((A.bub?1:0)-A.bv)*Math.min(1,d*6);A.flv=(A.flv||0)+((A.fly?1:0)-(A.flv||0))*Math.min(1,d*1.6);if(A.op>0&&A.op<1)A.op=Math.min(1,A.op+d*.8);
 A.beams=A.beams.filter(b=>(b.t-=d)>0);A.fx=A.fx.filter(f=>{f.t-=d;f.x+=f.vx*d;f.y+=f.vy*d;f.vy+=600*d;return f.t>0});
 if(A.scan>0){A.scan+=d/2.4;A.books.forEach(b=>{if(!b.lit&&lerp(W*.08,W*.92,A.scan)>b.x){b.lit=1;snd(700,900,.12)}});if(A.scan>=1)A.scan=0}
 const q=A.haz;if(q){q.z-=q.sp*d;if(q.z<=.03&&!q.ok){q.ok=1;const bad=q.t==='low'?h.y<.12:q.t==='cur'?(q.side<0?h.x<.12:h.x>-.12):Math.abs(h.x-q.x)<.33;if(bad){A.haz=null;mistake()}else snd(700,1000,.1)}if(A.haz&&q.z<-.12)A.haz=null}
 const s=A.sol;if(s){if(s.dead){s.dead-=d;if(s.dead<=0)A.sol=null}else if(!A.fly){s.t+=d;s.fl-=d;if(A.wrap){if(s.z>.35)s.z-=s.sp*d;A.wrap.a=Math.max(0,A.wrap.a-d*.55)}else{s.z-=s.sp*d;s.x+=Math.sin(s.t*1.6+s.ph)*d*.7;if(s.z<.5)s.x+=(h.x-s.x)*d*.6;s.x=cl(s.x,-1,1);
   if(s.z<=.06){if(Math.abs(s.x-h.x)<.34){s.z=.62;S.growl();mistake()}else{s.z=.62;snd(500,900,.15)}}}}}
 A.waits=A.waits.filter(w=>{if(A.t>=w[0]){w[1]();return false}return true});A.untils=A.untils.filter(u=>{if(u[0]()){u[1]();return false}return true})}
function loop(n){if(!A)return;const d=Math.min(.05,(n-last)/1000||0);last=n;if(!A.paused)step(d);if(A){draw();raf=requestAnimationFrame(loop)}}
window.GenomeAdv={start(o){A={t:0,waits:[],untils:[],h:{x:0,tx:0,y:0,vy:0},pow:1,mis:0,tot:0,resc:0,helps:5,got:[],beams:[],fx:[],cd:0,sh:0,wall:0,wv:0,bub:0,bv:0,fly:0,scan:0,op:0,i:0,cur:o.stage?null:SCI[0],goal:o.stage?'ورشة الشيفرة':0,d:o.level||0,mute:false,end:o.onEnd,st:o.stage||0,lamps:0};shelf=null;open();hud();last=performance.now();raf=requestAnimationFrame(loop);(A.st?story2():story()).catch(e=>{if(A)throw e})},_a:()=>A,_act:act,_tap:tap,_turn:turn,_step:step}
})();
