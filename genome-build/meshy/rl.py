
import base64,io,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',int(__import__("os").environ.get("PT","8179"))),functools.partial(Q,directory='/home/claude/m'));threading.Thread(target=S.serve_forever,daemon=True).start()
open('i3.html','w').write('<body><script src=b3.js></script>')
def page(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text) if 'ERR' in m.text else 0);g.goto(f'http://127.0.0.1:{S.server_port}/i3.html');g.evaluate('prep()');return g
def im(d):return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))
