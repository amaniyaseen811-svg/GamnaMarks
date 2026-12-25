from PIL import Image,ImageDraw,ImageFont,ImageEnhance
import subprocess
B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',92);S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',50)
ff=subprocess.Popen('ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart scientists.mp4'.split(),stdin=subprocess.PIPE)
bg=Image.new('RGB',(1080,1920),'#141a3e');d=ImageDraw.Draw(bg);d.rectangle((150,300,930,1500),fill='#0a0d24');d.ellipse((100,1410,980,1570),fill='#3a2d14')
C={}
def fr(f,i,b):
    if (f,i) not in C:
        im=Image.open(f'n_{f}_{i:02d}.png')
        if b!=1:
            a=im.getchannel('A');im=ImageEnhance.Brightness(im.convert('RGB')).enhance(b);im.putalpha(a)
        C[f,i]=im
    return C[f,i]
SC=[('مندل','مؤسّس علم الوراثة',[('mendel',540,1.25,(1,1))]),('غريفيث','أولى التجارب عن المادة الوراثية',[('suit',540,1.2,(1,1))]),('أفري','أكمل البحث بعد غريفيث',[('avery',540,1,(1,1))]),('هيرشي وتشيس','أثبتا أن العامل الوراثي في DNA',[('hershey',400,1,(1/3,1)),('chase',680,1,(1,1/3))])]
n=0
for t,s,P in SC:
    C.clear()
    for k in range(120+16+44):
        o=bg.copy();d=ImageDraw.Draw(o);lift=0 if k<120 else int(min(1,(k-120)/18)**2*1500)
        L=[]
        for j,(f,x,b,g) in enumerate(P):
            i=(k+j*26)%60 if k<120 else 0
            if k>=120:i=60+min(15,k-120) if k<136 else 76+(k-136)%40
            im=fr(f,i,b);L.append((im,x-560,1490-1283));o.paste(im,L[-1][1:],im)
        for q in (-350,-210,-70,70,210,350):
            if 1490-lift>0:d.line((540+q,300-lift,540+q,1490-lift),fill='#ffd84d',width=13)
        if lift<400:d.ellipse((130,235-lift,950,355-lift),fill='#8a6a22')
        if k<120:
            for (im,X,Y),(f,x,b,g) in zip(L,P):
                m=Image.new('L',(1120,1440));md=ImageDraw.Draw(m)
                for sx,z in((1,0),(-1,1)):
                    cx=560+sx*210*g[z];cy=1283-(.725+(.018 if z else 0))*1120;md.ellipse((cx-46,cy-46,cx+46,cy+46),fill=255)
                h=Image.composite(im.getchannel('A'),Image.new('L',im.size),m);o.paste(im,(X,Y),h)
        d.rectangle((0,1620,1080,1920),fill='#0a0d24');d.line((0,1620,1080,1620),fill='#5ad1ff',width=6)
        d.text((540,1720),t,font=B,fill='#ffe08a',anchor='mm',direction='rtl');d.text((540,1840),s,font=S,fill='white',anchor='mm',direction='rtl')
        if k in(20,34,150) :o.resize((270,480)).save(f'vs_{n}.png');n+=1
        ff.stdin.write(o.tobytes())
ff.stdin.close();ff.wait()
