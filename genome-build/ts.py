from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);q=b.new_page(viewport={'width':390,'height':844})
    q.goto('http://localhost:8124/index.html');q.click('#introPick button');q.wait_for_timeout(4000);print(q.evaluate("[gmsV.getAttribute('src'),gmsV.currentTime]"));q.set_viewport_size({'width':844,'height':390});q.wait_for_timeout(3000);print(q.evaluate("[gmsV.getAttribute('src'),gmsV.currentTime]"));q.click('[data-a=skip]');q.wait_for_timeout(300);print(q.evaluate("document.getElementById('introOv').className"))
