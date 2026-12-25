from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
import math,subprocess,glob,os
W,H=540,960;G='genome-img/'
f=glob.glob('/tmp/t/cairo.ttf')[0]
sol=Image.open(G+'soldier.webp').convert('RGBA');sf=[sol.crop((i*221,0,i*221+221,340)) for i in range(9)]
hb=Image.open(G+'hero-back.webp').convert('RGBA');h=[hb.crop((i*241,0,i*241+241,520)) for i in range(7)]
z=Image.open(G+'zorak.webp').convert('RGBA').resize((440,937))
bg=Image.new('RGB',(W,H),'#070716');b=Image.open(G+'st1.jpg').crop((0,0,960,170)).resize((1300,460));bg.paste(b.crop((380,0,920,460)),(0,120));bg=bg.filter(ImageFilter.GaussianBlur(5));bg=ImageEnhance.Brightness(bg).enhance(.55)
gl=Image.new('RGBA',(W,H));d=ImageDraw.Draw(gl);d.ellipse((60,60,480,560),fill=(190,20,60,130));d.rectangle((0,700,W,H),fill=(10,20,60,200));gl=gl.filter(ImageFilter.GaussianBlur(70));bg.paste(gl,(0,0),gl)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','15','-i','-','-c:v','libx264','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart','genome-cover.mp4'],stdin=subprocess.PIPE)
F1=ImageFont.truetype(f,62);F2=ImageFont.truetype(f,27)
for n in range(90):
    t=n/90*2*math.pi;im=bg.copy();im.paste(z,(55,int(40+8*math.sin(t))),z)
    gr=Image.new('L',(W,H));ImageDraw.Draw(gr).rectangle((0,560,W,H),fill=235);gr=gr.filter(ImageFilter.GaussianBlur(60));im.paste((6,9,30),(0,0),gr)
    for x,o in((-20,0),(340,4)):
        s=sf[(n*9//15+o)%9].resize((221,340));s=s if x>0 else s.transpose(Image.FLIP_LEFT_RIGHT);im.paste(s,(x,430),s)
    q=h[[0,1,2,3,4,3,2,1,0][n//10%9]].resize((204,440));im.paste(q,(168,int(395+4*math.sin(2*t))),q)
    dr=ImageDraw.Draw(im);k=dict(direction='rtl',language='ar',anchor='mm')
    dr.text((W/2,868),'حارسة الجينوم',font=F1,fill='#ffd76a',stroke_width=5,stroke_fill='#1a0a00',**k);dr.text((W/2,925),'المرحلة الأولى: أرشيف العلماء',font=F2,fill='white',stroke_width=3,stroke_fill='#0a0a20',**k)
    p.stdin.write(im.tobytes())
    if n==0:im.save('genome-cover.jpg',quality=86)
p.stdin.close();p.wait()
