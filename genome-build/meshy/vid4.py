from PIL import Image,ImageDraw,ImageFont,ImageEnhance
import subprocess,json,math
FP='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';B=ImageFont.truetype(FP,92);S=ImageFont.truetype(FP,50)
ff=subprocess.Popen('ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart scientists.mp4'.split(),stdin=subprocess.PIPE)
hc=880;q=hc/1120;R=hc*.5;TS=.242;cx,cy=540,1410;ht=hc*1.12
J={f:json.load(open(f'q_{f}.json')) for f in('mendel','suit','avery','hershey','chase')};BR=dict(mendel=1.25,suit=1.2);C={}
def fr(f,i):
    if (f,i) not in C:
        im=Image.open(f'q_{f}_{i:03d}.png').resize((round(1120*q),round(1440*q)),Image.LANCZOS)
        if f in BR:
            a=im.getchannel('A');im=ImageEnhance.Brightness(im.convert('RGB')).enhance(BR[f]);im.putalpha(a)
        C[f,i]=im
    return C[f,i]
AN=[math.radians(11.25+22.5*i) for i in range(16)]
bg=Image.new('RGB',(1080,1920),'#141a3e');d=ImageDraw.Draw(bg)
def el(d,y,r,c):d.ellipse((cx-r,y-r*TS,cx+r,y+r*TS),fill=c)
d.rectangle((cx-R,cy-ht,cx+R,cy),fill='#0c1030');el(d,cy+24,R*1.12,'#241a0a');el(d,cy,R*1.09,'#4a3818')
def bars(d,front,up):
    for a in (AN[:4]+AN[-4:] if front else [math.radians(x) for x in(90,112.5,135,157.5,180,202.5,225,247.5,270)]):
        X=cx+math.sin(a)*R;Y=cy+math.cos(a)*R*TS
        if Y-up>0:d.line((X,max(-20,Y-ht-up),X,Y-up),fill='#ffd84d' if front else '#8f7426',width=11 if front else 8)
for M in J['avery']['m']:M[0]+=.05
SC=[('مندل','يمشي ويدور ويمسك القضبان من كل جهة',['mendel'],1),('غريفيث','يهزّ القضبان ثم ينتقل إلى جهة أخرى',['suit'],1),('أفري','يجلس على الكرسي ويتحدّث',['avery'],2),('هيرشي وتشيس','يتحاوران وهما ممسكان بالقضبان',['hershey','chase'],2)]
n=0;marks=[]
for t,s,P,rep in SC:
    C.clear();T=round(max(J[f]['D'] for f in P)*24*rep) if len(P)>1 else round(J[P[0]]['D']*24*rep);marks.append((n,T))
    for k in range(T+16+56):
        rel=k>=T;up=0 if not rel else int(min(1,(k-T)/18)**2*1500);o=bg.copy();d=ImageDraw.Draw(o);bars(d,False,up);L=[]
        for f in P:
            N=2*J[f]['n'];i=int(k/24/J[f]['D']*N)%N if not rel else (N+min(15,k-T) if k-T<16 else N+16+(k-T-16)%48);x,z,h=J[f]['m'][min(i,N-1)] if not rel else J[f]['m'][0]
            if rel and len(P)>1:pass
            X=round(cx+x*hc-560*q);Yg=cy+z*hc*TS;Y=round(Yg-J[f]['fl']*q);d.ellipse((cx+x*hc-130,Yg-31,cx+x*hc+130,Yg+31),fill='#33260f');im=fr(f,i);L.append((im,X,Y,h));o.paste(im,(X,Y),im)
        bars(d,True,up)
        if not rel:
            for im,X,Y,h in L:
                if not h:continue
                m=Image.new('L',im.size);md=ImageDraw.Draw(m)
                for g in h:
                    if g:md.ellipse((g[0]*q-37,g[1]*q-37,g[0]*q+37,g[1]*q+37),fill=255)
                o.paste(im,(X,Y),Image.composite(im.getchannel('A'),Image.new('L',im.size),m))
        if up<700:el(d,cy-ht-up,R*1.07,'#8a6a22');el(d,cy-ht-up-20,R*.99,'#b58c30')
        d.rectangle((0,1620,1080,1920),fill='#0a0d24');d.line((0,1620,1080,1620),fill='#5ad1ff',width=6)
        d.text((540,1720),t,font=B,fill='#ffe08a',anchor='mm',direction='rtl');d.text((540,1840),s if not rel else('انفتح القفص وتحرّرا!' if len(P)>1 else 'انفتح القفص وتحرّر!'),font=S,fill='white',anchor='mm',direction='rtl')
        ff.stdin.write(o.tobytes());n+=1
ff.stdin.close();ff.wait();json.dump(marks,open('marks.json','w'));print(marks,n/24)
