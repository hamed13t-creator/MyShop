"""MakeHuman CC0 data (npm: ara3d-data) -> numpy. Format: gzip( u32 'pack' magic? , json length, json, aligned arrays )."""
import gzip, json, struct, numpy as np, functools
A='/tmp/src/ara3d-data/package/assets/'
T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int32Array':'<i4','Int8Array':'i1'}
@functools.lru_cache(None)
def pack(f):
    b=gzip.open(A+f).read(); n=struct.unpack('<I',b[4:8])[0]; j=json.loads(b[8:8+n].decode().rstrip('\0 ')); o=8+n; o=(o+3)//4*4
    return j['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']) for a in j['arrays']}
def base(): return pack('base.pack')
@functools.lru_cache(None)
def target(name):                       # (index, delta xyz in decimetres): both are stored as running differences
    m,a=pack('targets.pack'); s,n,k=m['targets'][name]
    i=np.cumsum(a['idx'][s:s+n].astype(np.int64))
    d=np.stack([np.cumsum((a[c+'hi'][s:s+n].astype(np.uint16)<<8|a[c+'lo'][s:s+n]).astype(np.int64)).astype(np.int16) for c in 'xyz'],1)
    return i,d.astype(np.float32)*k
def shape(tg):                          # {target: weight} -> all 19158 points
    P=base()[1]['positions'].reshape(-1,3).copy()
    for t,w in tg.items():
        if w: i,d,=target(t)[:2]; P[i]+=d*w
    return P
def fit(px,P):                          # a proxy's points on a body (MakeHuman's own rule: three body points, weights, an offset scaled by the body)
    m,a=pack(px); r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); o=a['offsets'].reshape(-1,3)
    k=np.array([abs(P[q[0],c]-P[q[1],c])/q[2] if q else 1. for c,q in enumerate(m['scale'])]) if m.get('scale') else np.ones(3)
    return (P[r]*w[...,None]).sum(1)+o*k
def faces(a):
    n=a['faceSizes'].astype(np.int64) if 'faceSizes' in a else np.full(len(a['faceVerts'])//4,4); o=np.concatenate([[0],np.cumsum(n)]).astype(np.int64); return n,o,a['faceVerts'].astype(np.int64),a['faceUVs'].astype(np.int64),a['uvs'].reshape(-1,2)
def macro(sex,age,muscle=.5,weight=.5,height=.5,race='caucasian'):
    """age: child / young / old; the universal and height targets sit around 'average'"""
    t={f'macrodetails/{race}-{sex}-{age}':1.}
    M={'minmuscle':max(0,1-2*muscle),'averagemuscle':1-abs(2*muscle-1),'maxmuscle':max(0,2*muscle-1)}; W={'minweight':max(0,1-2*weight),'averageweight':1-abs(2*weight-1),'maxweight':max(0,2*weight-1)}
    names=pack('targets.pack')[0]['targets']
    for a,x in M.items():
        for b,y in W.items():
            if x*y:
                u=f'macrodetails/universal-{sex}-{age}-{a}-{b}'
                if u in names: t[u]=t.get(u,0)+x*y
                h=max(0,2*height-1); l=max(0,1-2*height)
                for n,z in (('maxheight',h),('minheight',l)):
                    u=f'macrodetails/height/{sex}-{age}-{a}-{b}-{n}'
                    if z and u in names: t[u]=t.get(u,0)+x*y*z
                u=f'macrodetails/proportions/{sex}-{age}-{a}-{b}-idealproportions'
    return t
def parts(px):                          # connected pieces of a proxy: label per face
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    m,a=pack(px); n,of,fv,fu,uv=faces(a); N=m['vertexCount']; nx=np.arange(len(fv))+1; e=of[1:]-1; nx[e]=of[:-1]; c,l=connected_components(coo_matrix((np.ones(len(fv)),(fv,fv[nx])),(N,N)),False); return c,l[fv[of[:-1]]],l
