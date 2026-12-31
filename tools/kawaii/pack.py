"""All people pieces and animals (npz written by pieces.py and kwpets.py) -> one small file: real numbers in steps of 0.1 mm, the other body shapes as a cubic curve of the first one (+ what is left over), raw deflate."""
import numpy as np,json,glob,os,sys,zlib,struct
SRC='/tmp/work/npz/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/work/kawaii.bin'; rig=json.load(open('/tmp/work/glb_w/rig.json')); B=[]; pos=0; H={'rig':rig,'P':{},'A':{}}
def put(a):
    global pos; b=a.tobytes(); B.append(b); o=pos; pos+=len(b); return o
def z16(a): a=a.astype(np.int64); u=np.where(a<0,-2*a-1,2*a); assert u.max(initial=0)<65536; u=u.astype('<u2'); return np.concatenate([(u&255).astype('u1'),(u>>8).astype('u1')])
def deltas(q): q=q.astype(np.int64); return np.concatenate([np.diff(q[:,i],prepend=0) for i in range(q.shape[1])])
def basis(p): x,y,z=p.T; return np.stack([np.ones_like(x),x,y,z,x*x,y*y,z*z,x*y,y*z,x*z,x**3,y**3,z**3,x*x*y,x*x*z,y*y*x,y*y*z,z*z*x,z*z*y,x*y*z],1)
tot=0; mx=0
for f in sorted(glob.glob(SRC+'*.npz')):
    n=os.path.basename(f)[:-4]; d=np.load(f); V=d['V'].astype(float); st=2e-5 if n.startswith('pet_') else 1e-4; q=np.round(V[0]/st); nv=len(q); W=d['W']; top=np.argsort(-W,1,kind='stable')[:,:4]; w=np.take_along_axis(W,top,1); w=w/w.sum(1,keepdims=True); wi=np.floor(w*255+.5).astype(int); wi[:,0]+=255-wi.sum(1); top=np.where(wi>0,top,0)
    e={'n':nv,'f':len(d['F']),'m':[str(x) for x in d['mats']],'s':st,'v':put(z16(deltas(q))),'i':put(z16(np.diff(d['F'].ravel(),prepend=0) if d['F'].max()<32768 else 1/0)),'w':put(np.concatenate([top.T.ravel(),wi.T.ravel()]).astype('u1')),'k':put(d['mi'].astype('u1'))}
    if n.startswith('pet_'): e['c']=put(np.round(np.sqrt(np.clip(d['C'],0,1))*255).astype('u1').T.ravel()); e['b']=json.loads(str(d['bones'])); H['A'][n[4:]]=e
    else:
        if 'body'==n: e['p']=put(d['pt'].astype('u1'))
        b=basis(q*st); co=[]; R=[]
        for k in range(1,7): c,_,_,_=np.linalg.lstsq(b,V[k]-q*st,rcond=1e-10); c=c.astype('f4'); co.append(c); R.append(V[k]-q*st-b@c)
        e['c']=put(np.stack(co).astype('<f4')); r=max(np.abs(x).max() for x in R)
        if r>.0012: e['r']=[put(z16(deltas(np.round(x/2e-4)))) for x in R]
        mx=max(mx,r if r<=.0012 else 0); H['P'][n]=e; tot+=nv
j=json.dumps(H,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); raw=struct.pack('<I',len(j))+j+b''.join(B); c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(raw)+c.flush(); open(OUT,'wb').write(struct.pack('<I',len(raw))+z); print(len(H['P']),'pieces',tot,'points',len(H['A']),'animals; raw',len(raw)//1024,'KB, packed',len(z)//1024,'KB; dropped at most',round(mx*1000,2),'mm; with rest:',[n for n,e in H['P'].items() if 'r' in e])
