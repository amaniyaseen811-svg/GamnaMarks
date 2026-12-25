from playwright.sync_api import sync_playwright
import re
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    q=b.new_page(viewport={'width':390,'height':844});er=[];q.on('pageerror',lambda e:er.append(str(e)))
    q.goto('file:///home/claude/gen/prev/index.html');q.wait_for_timeout(500);n=[0]
    def S():q.screenshot(path=f's{n[0]}.png');n[0]+=1
    q.evaluate("introEnd()");S();q.evaluate("openLearn(0)");S();q.evaluate("pickMode('solo')");S()
    for d in (0,3):
        q.evaluate(f"DIFF={d};startLevel(0)");q.wait_for_timeout(100)
        if d==0:
            for _ in range(3):q.evaluate("STORYNEXT()")
            S()
        q.evaluate("STORYSKIP()");q.click('#storyBtns button');q.evaluate("reviewDone()");q.evaluate("STORYSKIP();newGame(0)")
        k=0
        while not q.evaluate("S.over") and k<200:
            k+=1
            if d==0 and k==1:S()
            wrong=(k%9==0)
            q.evaluate("""w=>{const c=cur();if(c.k==='c'||c.k==='tf'){const a=w?(c.a+1)%c.o.length:c.a;pick(a,document.querySelector('#qbox .opt[data-k="'+a+'"]'))}
             else if(c.k==='mu'){for(let i=0;i<c.g;i++)toggle(i,document.querySelector('#qbox .opt[data-k="'+i+'"]'));checkMu()}
             else if(c.k==='o'){c.o.forEach((_,i)=>ordAdd(i));checkOrd()} else {document.querySelectorAll('#qbox select').forEach(s=>s.value=s.dataset.k);mChange();checkM()}}""",wrong)
            if d==0 and k==9:S()
            q.evaluate("nextQ()")
            if q.evaluate("document.getElementById('modal').classList.contains('on')"):
                if d==0 and n[0]<8:S()
                q.evaluate("NEXTGATE()")
        print('level',d,'answered',k,q.evaluate("[S.ok,S.bad,S.total,S.endKind,S.gi,S.G.length]"))
        if d==0:S()
        q.evaluate("STORYSKIP()");q.click('#storyBtns button');S()
    for w in range(4):
        q.evaluate(f"startQuiz({w})")
        for i in range(10):q.evaluate("wsAns(Qz.set[Qz.i].a,document.querySelector('#quizBox .opt'));Qz.i++;renderQ()")
        print('ws',w,q.inner_text('#quizBox h2'))
    q.evaluate("showGenie()")
    q.set_viewport_size({'width':844,'height':390});q.evaluate("go('home')");S();print('err',er,'wide',q.evaluate("document.documentElement.scrollWidth"))
