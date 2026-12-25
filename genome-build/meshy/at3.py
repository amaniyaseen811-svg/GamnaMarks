from PIL import Image,ImageEnhance
import json
W,H=180,305;FY=dict(mendel=1216,suit=1206,avery=1290,hershey=1245,chase=1216);meta={}
for f,n,b in(('mendel','0',1.25),('suit','1',1.2),('avery','2',1),('hershey','3',1),('chase','3b',1)):
    X0=325 if f=='avery' else 262;m=json.load(open(f'k_{f}.json'));N=m['n'];S=list(range(0,2*N,2))+list(range(2*N,2*N+16,2))+list(range(2*N+16,2*N+64,2))
    R=-(-len(S)//10);o=Image.new('RGBA',(W*10,H*R));bb=[9999,9999,0,0]
    for k,i in enumerate(S):
        im=Image.open(f'k_{f}_{i:03d}.png');q=im.getbbox();bb=[min(bb[0],q[0]),min(bb[1],q[1]),max(bb[2],q[2]),max(bb[3],q[3])]
        t=im.crop((X0,120,X0+700,1305)).resize((W,H),Image.LANCZOS);a=t.getchannel('A');r=ImageEnhance.Brightness(t.convert('RGB')).enhance(b);r.putalpha(a);o.paste(r,(W*(k%10),H*(k//10)))
    g=[]
    for h in(0,1):
        fr=[k for k in range(N) if m['g'][2*k][h]>.97];g.append([fr[0],fr[-1]] if fr else 0)
    meta[n]=[N,*g,(630 if f=='avery' else 560)-X0,FY[f]-120];o.save(f'/home/claude/gen/genome-img/sci{n}.webp',quality=76,method=6);print(n,len(S),bb,g,o.size)
open('meta.js','w').write(json.dumps(meta))
