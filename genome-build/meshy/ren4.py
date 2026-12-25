from rl import *
import sys,json
f=sys.argv[1]
with sync_playwright() as p:
    g=page(p);g.evaluate(f"load('{f}.glb')");g.evaluate(f"start('{f}')");n=g.evaluate('spec()');D=g.evaluate(f"(()=>{{const c=S4x('{f}');return c}})()")
    n2=n*2;S=[('g',k/n2) for k in range(n2)]+[('f',k/15) for k in range(16)]+[('i',k/48) for k in range(48)];M=[]
    for k,(m,u) in enumerate(S):
        V=g.evaluate(f"shot4('{m}',{u})");M.append(V[1]);im(V[0]).save(f'q_{f}_{k:03d}.png',compress_level=1)
    json.dump(dict(n=n,D=D,m=M,fl=V[2]),open(f'q_{f}.json','w'))
