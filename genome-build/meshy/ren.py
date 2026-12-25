from rl import *
import sys,json
f=sys.argv[1]
with sync_playwright() as p:
    g=page(p);g.evaluate(f"load('{f}.glb')");g.evaluate(f"start('{f}')");n=g.evaluate('spec()')
    n2=n*2;S=[('g',k/n2) for k in range(n2)]+[('f',k/15) for k in range(16)]+[('i',k/48) for k in range(48)];G=[]
    old=json.load(open(f'k_{f}.json'))['g'] if len(sys.argv)>2 else 0
    for k,(m,u) in enumerate(S):
        if len(sys.argv)>2 and m=='g':G.append(old[k]);continue
        V=g.evaluate(f"shot3('{m}',{u})");G.append(V[1]);im(V[0]).save(f'k_{f}_{k:03d}.png',compress_level=1)
    json.dump(dict(n=n,g=G),open(f'k_{f}.json','w'))
