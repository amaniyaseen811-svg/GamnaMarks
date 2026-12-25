from PIL import Image,ImageEnhance
for f,n,b in(('mendel','sci0',1.25),('suit','sci1',1.2),('avery','sci2',1),('hershey','sci3',1),('chase','sci3b',1)):
    I=[Image.open(f'f_{f}_{k:02d}.png') for k in range(12)];B=[i.getbbox() for i in I]
    x0=min(a[0] for a in B);x1=max(a[2] for a in B);y0=min(a[1] for a in B);y1=max(a[3] for a in B);w=round((x1-x0)*420/(y1-y0));o=Image.new('RGBA',(w*12,420))
    for k,i in enumerate(I):
        t=i.crop((x0,y0,x1,y1)).resize((w,420),Image.LANCZOS);a=t.getchannel('A');r=ImageEnhance.Brightness(t.convert('RGB')).enhance(b);r.putalpha(a);o.paste(r,(w*k,0))
    o.save(f'/home/claude/gen/genome-img/{n}.webp',quality=86);print(n,w)
