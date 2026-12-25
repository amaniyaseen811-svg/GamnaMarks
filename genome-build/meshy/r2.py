import sys,base64,io,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H=functools.partial(Q,directory='/home/claude/m')
S=http.server.ThreadingHTTPServer(('127.0.0.1',8177),H);threading.Thread(target=S.serve_forever,daemon=True).start()
names=sys.argv[3].split(',');n=int(sys.argv[1]);yaw=float(sys.argv[2]);sh=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print(e));g.goto('http://127.0.0.1:8177/i2.html')
    for f in names:
        i=g.evaluate(f"load('{f}.glb')");print(f,i[0],len(g.evaluate('names()')) if f!='mendel' else g.evaluate('names()'),flush=True);d=i[0];g.evaluate('TW='+('0' if f in('mendel','suit') else '.28'))
        SEQ=[('g',k/60) for k in range(60)]+[('f',k/15) for k in range(16)]+[('i',k/40) for k in range(40)]
        if n: SEQ=[SEQ[k] for k in (0,4,8,12,16,20,24,36,49,68,80,86)]
        for k,(m,u) in enumerate(SEQ):
            im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"shot('{m}',{u},'{f}')").split(',')[1])));im.save(f'n_{f}_{k:02d}.png',compress_level=1);sh.append(im)
if not n: sys.exit()
n=12
o=Image.new('RGB',(175*n,225*len(names)),(70,80,100))
for j,im in enumerate(sh):
    t=im.resize((175,225));o.paste(t,(175*(j%n),225*(j//n)),t)
o.save('sheet.png')
