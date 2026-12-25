from PIL import Image,ImageEnhance
S=list(range(0,60,2))+list(range(60,76,2))+list(range(76,116,4))
W,H=178,341
for f,n,b in(('mendel','sci0',1.25),('suit','sci1',1.2),('avery','sci2',1),('hershey','sci3',1),('chase','sci3b',1)):
    o=Image.new('RGBA',(W*10,H*5));bb=[9999,9999,0,0]
    for k,i in enumerate(S):
        im=Image.open(f'n_{f}_{i:02d}.png');q=im.getbbox();bb=[min(bb[0],q[0]),min(bb[1],q[1]),max(bb[2],q[2]),max(bb[3],q[3])]
        t=im.crop((250,120,870,1305)).resize((W,H),Image.LANCZOS);a=t.getchannel('A');r=ImageEnhance.Brightness(t.convert('RGB')).enhance(b);r.putalpha(a);o.paste(r,(W*(k%10),H*(k//10)))
    o.save(f'/home/claude/gen/genome-img/{n}.webp',quality=80);print(n,bb)
