from PIL import Image,ImageEnhance
import json,re
W,H,CO=180,305,14;meta={}
for f,n,b in(('mendel','0',1.25),('suit','1',1.2),('avery','2',1),('hershey','3',1),('chase','3b',1)):
    m=json.load(open(f'q_{f}.json'));N=m['n'];X0=250 if f=='avery' else 210;Y0=110
    S=list(range(0,2*N,2))+list(range(2*N,2*N+16,2))+list(range(2*N+16,2*N+64,2));o=Image.new('RGBA',(W*CO,H*-(-len(S)//CO)));bb=[9999,9999,0,0]
    for k,i in enumerate(S):
        im=Image.open(f'q_{f}_{i:03d}.png');q=im.getbbox();bb=[min(bb[0],q[0]),min(bb[1],q[1]),max(bb[2],q[2]),max(bb[3],q[3])]
        t=im.crop((X0,Y0,X0+700,Y0+1185)).resize((W,H),Image.LANCZOS);a=t.getchannel('A');r=ImageEnhance.Brightness(t.convert('RGB')).enhance(b);r.putalpha(a);o.paste(r,(W*(k%CO),H*(k//CO)))
    p=[[round(a+(.05 if f=='avery' else 0),3),round(z,3),*(h or [0,0])] for a,z,h in m['m'][:2*N:2]]
    meta[n]=dict(n=N,d=round(m['D'],2),ax=560-X0,fy=round(m['fl']-Y0),fl=round(m['fl']),p=p);o.save(f'/home/claude/gen/genome-img/sci{n}.webp',quality=76,method=6);print(n,len(S),bb,X0,o.size)
p='/home/claude/gen/genome-adv.js';s=open(p).read();s=re.sub(r"const SC=/\*SC\*/.*?/\*CS\*/",lambda _:"const SC=/*SC*/"+json.dumps(meta,separators=(',',':'))+";/*CS*/",s,count=1);open(p,'w').write(s)
