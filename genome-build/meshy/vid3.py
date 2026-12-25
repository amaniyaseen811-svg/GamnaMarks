from PIL import Image,ImageDraw,ImageFont,ImageEnhance
import subprocess
B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',92);S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',50)
ff=subprocess.Popen('ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart scientists.mp4'.split(),stdin=subprocess.PIPE)
bg=Image.new('RGB',(1080,1920),'#141a3e');d=ImageDraw.Draw(bg);d.rectangle((150,300,930,1500),fill='#0a0d24');d.ellipse((100,1410,980,1570),fill='#3a2d14')
C={}
import json
J={f:json.load(open(f'k_{f}.json')) for f in('mendel','suit','avery','hershey','chase')}
FY=dict(mendel=1200,suit=1266,avery=1286,hershey=1262,chase=1266)
def fr(f,i,b):
    if (f,i) not in C:
        im=Image.open(f'k_{f}_{i:03d}.png')
        if b!=1:
            a=im.getchannel('A');im=ImageEnhance.Brightness(im.convert('RGB')).enhance(b);im.putalpha(a)
        C[f,i]=im
    return C[f,i]
SC=[('مندل','يبحث عن مخرج ثم يمسك القضبان',[('mendel',540,1.25,(1,1))]),('غريفيث','يهزّ القضبان بقوّة',[('suit',540,1.2,(1,1))]),('أفري','يجلس على الكرسي ويتحدّث',[('avery',540,1,(1,1))]),('هيرشي وتشيس','يتحاوران معًا داخل القفص',[('hershey',330,1,1),('chase',750,1,1)])]
n=0
for t,s,P in SC:
    C.clear()
    T={'مندل':132,'غريفيث':192,'أفري':208}.get(t,192)
    for k in range(T+16+60):
        o=bg.copy();d=ImageDraw.Draw(o);rel=k>=T;lift=0 if not rel else int(min(1,(k-T)/18)**2*1500);L=[]
        for j,(f,x,b,g) in enumerate(P):
            N=2*J[f]['n'];i=(k-T)%N if not rel else 0
            if rel:i=N+min(15,k-T) if k-T<16 else N+16+(k-T-16)%48
            im=fr(f,i,b);L.append((im,x-(585 if f=='avery' else 560),1490-FY[f],J[f]['g'][i]));o.paste(im,L[-1][1:3],im)
        for q in ((-350,-210,-105,105,210,350) if len(P)<2 else (-350,-70,70,350)):
            if 1490-lift>0:d.line((540+q,300-lift,540+q,1490-lift),fill='#ffd84d',width=13)
        if lift<400:d.ellipse((130,235-lift,950,355-lift),fill='#8a6a22')
        if not rel:
            for im,X,Y,gw in L:
                m=Image.new('L',im.size);md=ImageDraw.Draw(m)
                for w,cx,cy in((gw[0],770 if len(P)<2 else 700,496),(gw[1],350 if len(P)<2 else 420,476)):
                    if w>.97:md.ellipse((cx-46,cy-46,cx+46,cy+46),fill=255)
                o.paste(im,(X,Y),Image.composite(im.getchannel('A'),Image.new('L',im.size),m))
        d.rectangle((0,1620,1080,1920),fill='#0a0d24');d.line((0,1620,1080,1620),fill='#5ad1ff',width=6)
        d.text((540,1720),t,font=B,fill='#ffe08a',anchor='mm',direction='rtl');d.text((540,1840),'انفتح القفص وتحرّر!' if rel and len(P)<2 else 'انفتح القفص وتحرّرا!' if rel else s,font=S,fill='white',anchor='mm',direction='rtl')
        if k in(20,75,T+40) :o.resize((270,480)).save(f'vs_{n}.png');n+=1
        ff.stdin.write(o.tobytes())
ff.stdin.close();ff.wait()
