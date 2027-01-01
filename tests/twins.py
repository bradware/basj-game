# compares two folders of twins.mjs: twins.py A B
import sys,json,os
import numpy as np
from PIL import Image
a,b=sys.argv[1:3];A=json.load(open(a+'/log.json'));B=json.load(open(b+'/log.json'));n=min(len(A),len(B));w=[];off=0
for i in range(n):
    if {k:A[i][k] for k in('x','ph','t','tr')}!={k:B[i][k] for k in('x','ph','t','tr')}: off+=1; w.append((-1,i,A[i],B[i])); continue
    p,q=(np.asarray(Image.open(f'{d}/{i:03d}.png').convert('RGB')).astype(int) for d in(a,b))
    d=np.abs(p-q).max(2); w.append((float((d>24).mean()*100),i,int(d.max()),A[i]))
print(n,'pairs,',off,'where the two films were at different places')
ok=[x for x in w if x[0]>=0]; print('pixels that differ visibly, in %: most',[(round(x[0],3),x[1],x[2],x[3]['t'] or x[3]['ph'] or x[3]['x']) for x in sorted(ok,reverse=True,key=lambda x:x[0])[:8]])
