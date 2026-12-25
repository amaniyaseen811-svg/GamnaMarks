# لاعب آلي يلعب التحديات كلها
from playwright.sync_api import sync_playwright
import sys
W,H,name,bad=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]=='1'
BOT="""bad=>{window._log=[];window._shots=[];const A=()=>GenomeAdv._a();let sk=0;window._bot=setInterval(()=>{const a=A();if(!a)return;
 if(a.op&&!window._o){}
 const p=[...document.querySelectorAll('.advP')].pop();
 if(p){const t=p.textContent;if(p.querySelector('.keys')){const c=a.cur.code;const n=[...p.querySelectorAll('.slots b')].filter(b=>b.textContent).length;if(n<2)p.querySelector('[data-n="'+c[n]+'"]').click()}
  else if(t.includes('التاسع'))p.querySelector('[data-r="9"]').click();
  else if(t.includes('بطاقة معلومة')){const g=a.cur.good.some(x=>t.includes(x));p._w=(p._w||0)+1;if(p._w>6)p.querySelector(g||(bad&&a.i<2)?'[data-r="1"]':'[data-r="0"]').click()}
  else if(t.includes('أرجعيها الآن')){if(a.i===1)p.querySelector('[data-r]').click()}
  else {p._w=(p._w||0)+1;if(p._w>6)p.querySelector('[data-r]').click()}return}
 if(a.pick){const b=a.books.find(b=>!b.gone&&(b.k==2||1)&&(!a._ll||1));GenomeAdv._tap(b.x,b.y);return}
 if(a.haz&&!(bad&&a.i===0)){const q=a.haz;if(q.t==='low'&&q.z<.14&&a.h.y<=0)GenomeAdv._act('j');if(q.t==='cur')a.h.tx=q.side<0?.5:-.5;if(q.t==='tur'&&q.z<.8)a.h.tx=q.x>0?q.x-.5:q.x+.5}
 if(a.sol&&!a.sol.dead){if(a.sol.z<.7||a.wrap)GenomeAdv._act(a.i===2&&a.helps?'s':'f');}
 if(a.wrap&&!a.wrap.done){const b=document.querySelector('#advBox').getBoundingClientRect();window._an=(window._an||0)+.35;GenomeAdv._turn(b.width/2+80*Math.cos(_an),b.height*.42+80*Math.sin(_an))}
 if(a.shootLock)GenomeAdv._tap(10,10)},60)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    q=b.new_page(viewport={'width':W,'height':H},has_touch=True,is_mobile=True);er=[];q.on('pageerror',lambda e:er.append(str(e)));q.on('response',lambda r:er.append(r.url[-40:]) if r.status>=400 else None)
    q.goto('http://localhost:8124/index.html');q.wait_for_timeout(800);q.screenshot(path=f'/tmp/g/{name}_home.png')
    q.evaluate("introEnd();pickMode('solo');DIFF=0;startLevel(0);STORYSKIP()");q.click('#storyBtns button');q.evaluate("reviewDone();STORYSKIP()");q.click('#storyBtns button')
    q.evaluate(BOT,bad);seen={};
    for i in range(1500):
        s=q.evaluate("""()=>{const a=GenomeAdv._a();if(!a)return null;const p=[...document.querySelectorAll('.advP')].pop();return [a.i,p?(p.querySelector('.keys')?'code':p.classList.contains('bad')?'bad':p.textContent.includes('شاشة')?'screen':'card'):a.wrap?(a.sol?'wrapS':'wrap'+(a.wrap.n||'')):a.lock?'lock'+a.lock:a.fly?'rescue':a.sol?(a.sol.z<.65?'solN':'sol'):a.haz?(a.haz.z<.5?a.haz.t:'hz'):a.scan?'scan':a.books?'books':a.op>.5?'open':'cage',a.mis,a.tot,a.resc,+a.t.toFixed(0)]}""")
        if s is None:break
        k=s[1]
        if k not in seen and k!='hz':
            seen[k]=s;q.wait_for_timeout(120);q.screenshot(path=f'/tmp/g/{name}_{k}.png')
        q.wait_for_timeout(150)
    print(name,'end',i,s,'last',list(seen.values())[-1] if seen else None,q.inner_text('#storyTitle') if s is None else 'STUCK',er[:5]);print(seen)
