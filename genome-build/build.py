import re,json
from data import *
s=open('/home/claude/g/laylat.html',encoding='utf8').read()
J=lambda x:json.dumps(x,ensure_ascii=False)
def rx(p,r):
    global s; s,n=re.subn(p,lambda m:r,s,count=1,flags=re.S); assert n==1,p
def r(a,b,n=None):
    global s; k=s.count(a); assert k and (n is None or k==n),(a,k); s=s.replace(a,b)
rx(r'const STAGES=\[.*?\];\n','const STAGES='+J([stage])+';\n'); rx(r'const WS=\[.*?\];\n','const WS='+J(WS)+';\n')
rx(r'const IMG=\[.*?\];',"const IMG=['genome-img/st1.jpg'];")
rx(r'const LAST_ST=5;','const LAST_ST=2;\nconst LOCKED=[["المرحلة الثانية","ورشة الشيفرة"],["المرحلة الثالثة","مفاعل التضاعف"]];')
rx(r'const CLUES=\[.*?\];',"const CLUES=['انكسر القفل الأول من أقفال النواة الثلاثة'];")
rx(r'const WHO=\{.*?\};',"const WHO={N:'الراوي',H:'الحارسة',G:'جينا',Z:'زوراك',M:'مندل'};")
r('.wL b{background:#f2e2c4;color:#3a2a10}','.wH b{background:#5ad1ff;color:#04121c}.wG b{background:#b48cff;color:#140a2a}.wZ b{background:#c21f3a;color:#fff}.lv.lock{opacity:.6;cursor:default;filter:grayscale(.7)}')
# قائمة المراحل: الثانية والثالثة مقفولتان
r(").join('');\n go('levels');",").join('')+LOCKED.map(l=>`<div class=\"lv lock\"><div style=\"padding:14px\"><b>🔒 ${l[0]}</b><br>${l[1]}<small>قريبًا</small></div></div>`).join('');\n go('levels');",1)
r("${STAGE_NAMES[i]}</button>`).join('');\n document.getElementById('learnImg')","${STAGE_NAMES[i]}</button>`).join('')+LOCKED.map(l=>`<button class=\"sec\" disabled>🔒 ${l[0].replace('المرحلة ','')}</button>`).join('');\n document.getElementById('learnImg')",1)
r("grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}\n.tabs button","grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}#learnTabs{grid-template-columns:repeat(3,1fr)}\n.tabs button",1)
r("S.st<LAST_ST?`<button","STAGES[S.st+1]?`<button",1)
r("'السادسة','السابعة'][S.gi]","'السادسة','السابعة','الثامنة','التاسعة'][S.gi]",1)
# الصور والملفات
r("i===0?'laylat-img/dark.jpg':IMG[i]","'genome-img/zorak.jpg'"); r("'laylat-img/rana.jpg'","'genome-img/hero.jpg'"); r("S.st===LAST_ST?'laylat-img/win.webp':'laylat-img/clue.webp'","'genome-img/end.jpg'")
r('laylat','genome')
# النصوص
rx(r'<title>.*?</title>','<title>حارسة الجينوم – المادة الوراثية</title>')
r('ليلة انطفاء المدينة','حارسة الجينوم')
r('التيار الكهربائي والجهد الكهربائي – العلوم والحياة، الصف التاسع','المادة الوراثية – العلوم الحياتية، الصف العاشر')
rx(r'<p>ليلة عرس ليان.*?</p>','<p>من سفينته الفضائية، يهدّد <b>زوراك</b> بأخذ أنوية خلايا البشر وتحويلهم إلى مخلوقات تحت أمره! العلماء مسجونون في الأقفاص، والنواة أسيرة تحت قبّة زجاجية. أنتِ <b>حارسة الجينوم</b>: معكِ سلاح الليزر وصوت <b>جينا</b> من الأرض. أجيبي عن أسئلة الأقفاص قبل أن تنفد <b>طاقة الليزر</b>، وحرّري العلماء من جنود الطفرة!</p>')
r('شرح المراحل الست بالقصة، وبطاقات المعلومات','شرح المرحلة الأولى بالقصة، وبطاقات المعلومات')
r('الكشّاف والبوابات وأنواع الأسئلة والنقاط','الليزر والأقفاص وأنواع الأسئلة والنقاط')
r('لغز الحارة والشخصيات الثماني','القصة والشخصيات')
r('من أطفأ حارة الزيتون ليلة العرس؟','حرّري الأرض من زوراك!')
r('أنتِ وسلمى ويامن والمهندسة رنا في كشف السرّ','أنتِ وجينا في مواجهة زوراك')
r('لكل مرحلة قصّة: تبدأ في مكانٍ من الحارة، ثم تشرح المهندسة رنا الدرس ببطاقات، ثم يُشعل يامن الكشّاف وتبدأ البوابات.','لكل مرحلة قصّة: يظهر زوراك، ثم تشرح جينا الدرس ببطاقات، ثم تشحن الحارسة الليزر وتبدأ مواجهة الأقفاص.')
r('حين يُشعَل الكشّاف يبدأ <b>عدّاد بطاريته</b>','حين يُشحَن الليزر يبدأ <b>عدّاد طاقته</b>')
r('إذا نفدت البطارية قبل عبور كلّ البوابات <b>ينطفئ الكشّاف</b> وتنتهي المحاولة.','إذا نفدت الطاقة قبل فتح كلّ الأقفاص <b>يمسك بكِ جنود الطفرة</b> وتنتهي المحاولة.')
r('💡 البوابات ولمبات الزينة','🔒 البوابات والأقفاص'); r('تُعيد لمبةً من زينة العرس إلى الحياة','تكسر قفلًا وتقرّبكِ من تحرير العلماء')
r('أضاءت لمبة من زينة العرس.. وانفتحت البوابة!','انكسر القفل.. وانفتحت البوابة!'); r('💡','🔓')
r('انطفأ الكشّاف وعادت العتمة قبل أن تعبري كلّ البوابات.','أمسك بكِ جنود الطفرة قبل أن تعبري كلّ البوابات، لكنّ الصحن الطائر أنقذكِ بفقاعته وأنزلكِ إلى الأرض.')
r('كشفتِ السرّ وعادت الأنوار! انتهت حارسة الجينوم','حرّرتِ الأرض من زوراك!'); r('🔎 دليل لوح الأدلة:','🔓'); r('– الدليل','– القفل الأول')
r('نفدت البطارية..','نفدت طاقة الليزر..'); r('إشعال الكشّاف','شحن الليزر'); r('أشعلي الكشّاف وابدئي','اشحني الليزر وابدئي')
r('بطارية الكشّاف نحو','طاقة الليزر نحو'); r('نفدت بطارية الكشّاف','نفدت طاقة الليزر'); r('🔦 بطارية الكشّاف','🔦 طاقة الليزر')
s=s.replace('وبطارية الكشّاف واسعة','وطاقة الليزر واسعة').replace('بطارية الكشّاف','طاقة الليزر').replace('للمهندسة رنا','لجينا').replace('المهندسة رنا','جينا').replace('مساعدة رنا','مساعدة جينا').replace('👷‍♀️','🛸').replace('🔦','⚡').replace('أسئلة حساب ومواقف جديدة','أسئلة حساب ومواقف جديدة')
s=s.replace("<img ","<img onerror=\"this.onerror=null;this.src='genome-img/bg.svg'\" ") if False else s
s=s.replace('</script>\n<script src="gm-report.js">',"document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&/genome-img/.test(t.src)&&!/bg\\.svg/.test(t.src))t.src='genome-img/bg.svg'},true);\n</script>\n<script src=\"gm-report.js\">",1)
for w in ['كشّاف','رنا','سلمى','يامن','عرس','حارة','لمبة','كهرب','زينة','بطارية']:
    for m in re.finditer(w,s):
        print('LEFT',w,s[max(0,m.start()-40):m.end()+30].replace('\n',' '))
rx(r"words:\{go:'بتضوّي المدينة'.*?\}","words:{go:'بتكسر الأقفال',goN:'بكسر الأقفال',did:'حرّرت العلماء',you:'حرّرتِ العلماء',all:'يحرّروا العلماء',team:'حرّر العلماء',bridge:'أقفاص العلماء',bicon:'🔓',build:'بتفتح',built:'فتحت',i0:'🔒',im:'🔑',ig:'🔓'}")
open('genome.html','w',encoding='utf8').write(s)
import collections
print([(g['n'],len(g['qs'])) for g in stage['gates']],sum(len(g['qs']) for g in stage['gates']),[len(w['qs']) for w in WS])
# التحديات قبل حاسوب الباب
r('onclick="newGame(${i})">⚡ اشحني الليزر وابدئي ←</button>`)}','onclick="advThen(${i})">⚡ ابدئي التحديات ←</button>`+(advDone()?`<button class="big ghost" style="margin-top:8px" onclick="newGame(${i})">⏭ إلى حاسوب باب الخروج مباشرة</button>`:\'\'))}\nfunction advDone(){try{return localStorage.getItem(\'genome_adv\')===\'1\'}catch(e){return false}}\nfunction advThen(i){if(MODE.k===\'exam\'||MODE.online||!window.GenomeAdv)return newGame(i);\n GenomeAdv.start({level:DIFF,onEnd:(ok,a)=>{if(!ok)return go(\'levels\');try{localStorage.setItem(\'genome_adv\',\'1\')}catch(e){}\n  storyScreen(\'حاسوب باب الخروج\',\'genome-img/zorak.jpg\',[[\'N\',\'تحطّم القفل الأول، لكنّ باب الأرشيف أُغلق فجأة، وظهر عليه حاسوب زوراك.\'],[\'Z\',\'لن يخرج أحد حتى يجيب عن كلّ أسئلتي!\'],[\'G\',\'كلّ بوابة أسئلة تفتح جزءًا من الباب. ركّزي!\']],`<button class="big" onclick="newGame(${i})">💻 أجيبي وافتحي الباب ←</button>`)}})}')
r('  <button class="big" onclick="go(\'modes\')">إلى اللعب ←</button>\n</section>\n\n<!-- MODES -->','  <div class="card"><h3>🕹️ تحديات الأقفاص الأربعة</h3><ol style="padding-right:20px"><li>داخل <b>الفقاعة</b> اقرئي على شاشة الصحن معلومتين صحيحتين عن العالِم.</li><li>اركضي نحو الكتب وتفادي أشعّة زوراك: <b>اقفزي</b> فوق الشعاع المنخفض، وتحرّكي <b>يمينًا ويسارًا</b> عن الستارة والبرج.</li><li>يمسح الصحن الرفوف فتضيء الكتب. اضغطي كتابًا، واقرئي بطاقته: خذيها إن كانت صحيحة، وأرجعيها إن كانت خاطئة. إذا أخذتِ الخاطئة فأمامكِ <b>ثانيتان</b> لإرجاعها.</li><li>يخرج جنديّ من خلف الكتاب: <b>أطلقي الليزر</b> عليه، أو اطلبي مساعدة <b>الصحن</b> (5 مرّات فقط).</li><li>كلّ بطاقة صحيحة تعطيكِ <b>رقمًا</b> لقفل القفص. أدخلي الرقمين فينفتح.</li><li><b>ثلاثة أخطاء:</b> يحميكِ الصحن في فقاعة، ويُنزلكِ إلى الأرض، ثم تكملين.</li><li>التحدي الأخير: لفّي DNA حول الهستونات مرّتين، ثم حطّمي القفل الأول، وأجيبي عن أسئلة حاسوب الباب لتخرجي.</li></ol></div>\n  <button class="big" onclick="go(\'modes\')">إلى اللعب ←</button>\n</section>\n\n<!-- MODES -->',1)
s=s.replace('<script src="gm-report.js">','<script src="genome-adv.js"></script>\n<script src="gm-report.js">',1)
r('الليزر والأقفاص وأنواع الأسئلة والنقاط','الأقفاص والجنود والليزر، وحاسوب الباب، والنقاط')
r('القصة والشخصيات','القصة والشرح: زوراك والحارسة وجينا')
r('أجيبي عن أسئلة الأقفاص قبل أن تنفد <b>طاقة الليزر</b>، وحرّري العلماء من جنود الطفرة!','ابحثي في الكتب عن البطاقات الصحيحة، وقاتلي جنود الطفرة، وحرّري العلماء من الأقفاص!')
# لحد ما يوصل الفيديو والغلاف: خلفية الجينوم، بدون زر فيديو
VID=True
if not VID:
    s=re.sub(r'<video src="genome-cover\.mp4"[^>]*></video>','',s)
    s,n=re.subn(r'    <button class="sec" onclick="introShow\(\)">.*?</button>\n','',s); assert n==1
    s=s.replace("if(!seen&&!/","if(false&&!seen&&!/")
open('genome.html','w',encoding='utf8').write(s)
# نسخة المعاينة الخاصة: بدون ربط بقاعدة بيانات الطالبات
import os,shutil
os.makedirs('prev/genome-img',exist_ok=True)
p=re.sub(r'<script src="gm-(?!story)[a-z]+\.js"></script>\n?','',s)
p=re.sub(r'  <button class="ghost big" style="margin-top:4px" onclick="location\.href=.*?</button>\n','',p)
open('prev/index.html','w',encoding='utf8').write(p); shutil.copytree('genome-img','prev/genome-img',dirs_exist_ok=True);shutil.copytree('genome-snd','prev/genome-snd',dirs_exist_ok=True)
for f in ['genome-adv.js','genome-cover.jpg','genome-cover.mp4','genome-intro-v.mp4','genome-intro.mp4','/home/claude/g/gm-story.js']:shutil.copy(f,'prev/')
