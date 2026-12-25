import sys,base64,io,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H=functools.partial(Q,directory='/home/claude/m')
S=http.server.ThreadingHTTPServer(('127.0.0.1',8177),H);threading.Thread(target=S.serve_forever,daemon=True).start()
names=sys.argv[3].split(',');n=int(sys.argv[1]);yaw=float(sys.argv[2]);sh=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print(e));g.goto('http://127.0.0.1:8177/i.html')
    for f in names:
        i=g.evaluate(f"load('{f}.glb')");print(f,i[0],len(g.evaluate('names()')) if f!='mendel' else g.evaluate('names()'),flush=True);d=i[0];g.evaluate('TW='+('0' if f in('mendel','suit') else '.28'))
        for k in range(n):
            im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"shot({k/n},{yaw},{names.index(f)*1.3})").split(',')[1])));im.save(f'f_{f}_{k:02d}.png');sh.append(im)
o=Image.new('RGB',(175*n,225*len(names)),(70,80,100))
for j,im in enumerate(sh):
    t=im.resize((175,225));o.paste(t,(175*(j%n),225*(j//n)),t)
o.save('sheet.png')
