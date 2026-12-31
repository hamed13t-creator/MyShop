from people import *
rng=np.random.default_rng(7)
PM=PS['man']; HM0,HM1=headbox(PM); HC=(HM0+HM1)/2
# ---------- grids: rows x cols of points, closed around or not, with a tile UV in metres ----------
def grid(R,C,closed=True,off=0):
    f=[]; 
    for i in range(R-1):
        for j in range(C if closed else C-1): k=(j+1)%C; f.append([i*C+j,(i+1)*C+j,(i+1)*C+k,i*C+k])
    f=np.array(f)+off; u=[]; W1=C+1 if closed else C
    for i in range(R-1):
        for j in range(C if closed else C-1): u.append([i*W1+j,(i+1)*W1+j,(i+1)*W1+j+1,i*W1+j+1])
    return f,np.array(u)
def griduv(Q,R,C,closed=True):
    Q=Q.reshape(R,C,3); 
    if closed: Q=np.concatenate([Q,Q[:,:1]],1)
    d=np.linalg.norm(np.diff(Q,axis=1),axis=2).mean(0); u=np.concatenate([[0],np.cumsum(d)]); e=np.linalg.norm(np.diff(Q,axis=0),axis=2).mean(1); v=np.concatenate([[0],np.cumsum(e)]); return np.stack(np.broadcast_arrays(u[None,:],-v[:,None]),2).reshape(-1,2)*.1
class Kit:                                          # several grids -> one module
    def __init__(s): s.f={}; s.uv=[]; s.nv=0; s.nu=0; s.gen=[]; s.w=[]
    def add(s,mat,R,C,gen,w,closed=True,flip=False,flat=False):
        """gen(shape) -> (R*C,3); w: (R*C, bones)"""
        f,u=grid(R,C,closed); 
        if flip: f=f[:,::-1]; u=u[:,::-1]
        q=griduv(gen('man'),R,C,closed); q=np.full_like(q,.004) if flat else q; s.f.setdefault(mat,[]).append((f+s.nv,u+s.nu)); s.uv.append(q); s.nv+=R*C; s.nu+=len(q); s.gen.append(gen); s.w.append(w); return s
    def raw(s,mat,F,uvf,uv,gen,w): s.f.setdefault(mat,[]).append((F+s.nv,uvf+s.nu)); s.uv.append(uv); s.nv+=len(w); s.nu+=len(uv); s.gen.append(gen); s.w.append(w); return s
    def mod(s,name):
        P=[(m,(quads(sum(len(a) for a,_ in L)),np.concatenate([a for a,_ in L]).ravel(),np.concatenate([b for _,b in L]).ravel())) for m,L in s.f.items()]; pos=lambda k:np.concatenate([g(k) for g in s.gen]); return Mod(name,pos,P,np.concatenate(s.w),np.concatenate(s.uv))
def rigid(n,b): w=np.zeros((n,len(RIG)),np.float32); w[:,RI[b]]=1; return w
def bound(Q):                                       # drawn on the man, glued to the nearest skin
    b=bind(Q); w=(W[b[0]]*b[1][...,None]).sum(1); return (lambda k:carry(Q,PS[k],b)),w
def head(Q,b='head'): return (lambda k:onhead(Q,PS[k])),rigid(len(Q),b)
def tube(path,rad,C=12,up=(0,0,1),flat=1.):          # a tube along points; rad: number or per point
    p=np.array(path,float); t=np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); u=np.array(up,float); a=np.cross(t,u); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; b=np.cross(a,t); r=np.broadcast_to(np.asarray(rad,float),(len(p),)); th=np.arange(C)/C*2*np.pi
    return (p[:,None]+r[:,None,None]*(np.cos(th)[None,:,None]*a[:,None]+flat*np.sin(th)[None,:,None]*b[:,None])).reshape(-1,3),len(p),C
def support(pts,C,cen,k=None):                      # how far the points reach in each direction (their convex outline)
    th=np.arange(C)/C*2*np.pi; d=np.stack([np.sin(th),np.cos(th)],1); return ((pts[:,[0,2]]-cen)@d.T).max(0) if len(pts) else np.zeros(C)
def smooth(a,n,axis,closed):
    for _ in range(n):
        if closed: a=(np.roll(a,1,axis)+2*a+np.roll(a,-1,axis))/4
        else: b=a.copy(); s=[slice(None)]*a.ndim; s1=s[:]; s2=s[:]; s[axis]=slice(1,-1); s1[axis]=slice(0,-2); s2[axis]=slice(2,None); b[tuple(s)]=(a[tuple(s1)]+2*a[tuple(s)]+a[tuple(s2)])/4; a=b
    return a
ARM=[RI[n+s] for s in 'LR' for n in('uarm','farm','hand','thA','thB','ixA','ixB','fgA','fgB')]; BODY=np.unique(FV); TORSO=BODY[(W[BODY][:,ARM].sum(1)<.45)&(W[BODY][:,RI['head']]<.5)]
def ring_levels(k,hem,R,C,top=None):
    """rings of cloth hanging on the body of shape k, from the neck to the hem (hem: 0 floor .. 1 hips)"""
    P=PS[k][TORSO]; D=JS[k]; yt=D['neck'][1]-.12; yh=hem*D['hips'][1] if hem<=1 else hem; s=np.linspace(0,1,R)**1.0; ys=yt+(yh-yt)*s; r=np.zeros((R,C)); cz=np.zeros(R)
    for i,y in enumerate(ys):
        h=.45 if y>D['hips'][1] else .7; q=P[abs(P[:,1]-y)<h]; cz[i]=0; r[i]=support(q,C,(0,0)) if len(q)>4 else r[i-1]
    return ys,r
SWB=None
def robe(kit,mat,hem=.035,R=30,C=56,loose=.16,flare=.9,folds=.05,seed=1,top=12.35,loop=None):
    """a long skirt that starts flush with the top garment, under the arms (top: height on the man), and falls to the hem"""
    if loop: lg,li=loop[:2]; q=lg('man')[li]; th=np.arctan2(q[:,0],q[:,2]-JS['man']['chest'][2]); C=len(li)
    else: th=np.arange(C)/C*2*np.pi
    g=np.random.default_rng(seed); ph=g.uniform(0,6.28,5); fr=np.array([5,7,9,12,16]); fold=sum(np.cos(f*th+p+.4*np.sin(2*th+p))*a for f,p,a in zip(fr,ph,[.6,.8,.7,.5,.3])); fold/=abs(fold).max(); SW='proxies/outfit_male_casualsuit02.pack'
    c,fl,_=mh.parts(SW); _,a=mh.pack(SW); n,of,fv,fu,uv=mh.faces(a); sv=np.unique(np.concatenate([fv[of[i]:of[i+1]] for i in np.nonzero(fl==1)[0]])); sv=sv[abs(mh.fit(SW,PS['man'])[sv][:,0])<2.05]
    def gen(k):
        D=JS[k]; S=mh.fit(SW,PS[k])[sv]; T=np.concatenate([S,PS[k][TORSO]]); hip=D['hips'][1]; A=JS['man']; yt=hip+(top-A['hips'][1])/(A['chest'][1]-A['hips'][1])*(D['chest'][1]-hip); ys=yt+(hem*hip-yt)*np.linspace(0,1,R)**1.35; out=np.zeros((R,C,3)); m=np.zeros(C); r=np.zeros((R,C)); cz=D['chest'][2]*np.ones(R)
        for i,y in enumerate(ys): q=T[abs(T[:,1]-y)<(.3 if y>hip else .7)]; r[i]=((q[:,[0,2]]-(0,cz[i]))@np.stack([np.sin(th),np.cos(th)])).max(0) if len(q)>4 and y>1.3 else r[i-1]
        q=S[abs(S[:,1]-ys[0])<.45]; an=np.arctan2(q[:,0],q[:,2]-cz[0]); rad=np.hypot(q[:,0],q[:,2]-cz[0]); d=np.abs((an[:,None]-th[None]+np.pi)%(2*np.pi)-np.pi); wt=np.exp(-(d/.13)**2)+1e-9; near=(wt*rad[:,None]).sum(0)/wt.sum(0)      # the real surface where the two pieces meet
        r=smooth(r,3,1,True); r=np.array([near+(r[i]-near)*sm((ys[0]-y)/1.6) for i,y in enumerate(ys)])
        for i,y in enumerate(ys):
            t=i/(R-1); m=np.maximum(m*.985 if t<.35 else m,r[i]); d=(ys[0]-y); rr=m if t>.1 else r[i]; rr=rr-.03+.05*min(1,i/2)+loose*sm(d/3); rr=rr*(1+flare*.5*t**1.5)+folds*8*fold*sm(t*1.6-.1)*(.25+t); out[i]=np.stack([np.sin(th)*rr,np.full(C,y),np.cos(th)*rr+cz[i]],1)
        if loop:                                       # start exactly on the edge of the cut garment and ease into the hanging cloth
            L=lg(k)[li]; b0=L-out[0]; out[0]=L
            for i in range(1,R): f=1-sm((ys[0]-ys[i])/2.6); out[i]+=b0*f*np.array([1,1 if i<9 else 0,1])
        return out.reshape(-1,3)
    M=gen('man').reshape(R,C,3); D=JS['man']; w=np.zeros((R,C,len(RIG)),np.float32)
    for i in range(R):
        y=M[i,0,1]
        for j in range(C):
            a=th[j]; q=np.array([max(0,np.cos(a))**2,max(0,-np.cos(a))**2,max(0,np.sin(a))**2,max(0,-np.sin(a))**2]); q/=q.sum()
            if y>D['hips'][1]: t1=np.clip((y-D['hips'][1])/(D['chest'][1]-D['hips'][1]),0,1); w[i,j,RI['hips']]=(1-t1)**2; w[i,j,RI['spine']]=2*t1*(1-t1); w[i,j,RI['chest']]=t1**2
            else:
                kn=D['skF2'][1]; t1=np.clip((D['hips'][1]-y)/(D['hips'][1]-kn)*1.2,0,1); t2=np.clip((kn+.8-y)/1.8,0,1); w[i,j,RI['hips']]=1-t1
                for b,x in zip(('skF','skB','skL','skR'),q): w[i,j,RI[b]]+=t1*(1-t2)*x; w[i,j,RI[b+'2']]+=t1*t2*x
    if loop: w[0]=loop[2]; w[1]=(w[1]+loop[2])/2
    kit.add(mat,R,C,gen,w.reshape(R*C,-1),flat=bool(loop)); kit.rb=(gen,C,w); return gen
def edgeloop(m,y0):                                    # the open edge of a cut garment that goes round the body near height y0, front first, counting towards +x
    F=np.concatenate([p[1][1].reshape(-1,4) for p in m.parts]); e=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); e=e[e[:,0]!=e[:,1]]; key=np.sort(e,1); u,ix,c=np.unique(key,axis=0,return_index=True,return_counts=True); e=e[ix[c==1]]; q=m.pos('man'); nx={}
    for a,b in e: nx.setdefault(a,[]).append(b); nx.setdefault(b,[]).append(a)
    seen=set(); best=[]
    for s in nx:
        if s in seen: continue
        L=[s]; seen.add(s)
        while True:
            n=[x for x in nx[L[-1]] if x not in seen]
            if not n: break
            L.append(n[0]); seen.add(n[0])
        if abs(q[L][:,1].mean()-y0)<.7 and len(L)>len(best): best=L
    L=np.array(best); z=JS['man']['chest'][2]; a=np.arctan2(q[L][:,0],q[L][:,2]-z); d=np.diff(np.unwrap(a)); L=L if d.sum()>0 else L[::-1]; a=np.arctan2(q[L][:,0],q[L][:,2]-z); i=int(np.argmin(abs(a))); return np.roll(L,-i)
def sm(t): t=np.clip(t,0,1); return t*t*(3-2*t)
def sleeve(kit,mat,s,wide=.0,length=1.,C=18,R=16,start=.0,r0=.78,r1=.52,seed=3):
    """a sleeve along the arm of side s; wide: how much it opens at the wrist"""
    g=np.random.default_rng(seed+(s=='R')); th=np.arange(C)/C*2*np.pi; ph=g.uniform(0,6.28,(R,2)); t=np.linspace(0,1,R)
    def gen(k):
        D=JS[k]; A,E,H=D['uarm'+s],D['farm'+s],D['hand'+s]; kk=np.linalg.norm(H-A)/np.linalg.norm(JS['man']['hand'+s]-JS['man']['uarm'+s]); L1=np.linalg.norm(E-A); L2=np.linalg.norm(H-E); u=(start+(length-start)*t)*(L1+L2); p=np.array([A+(E-A)*x/L1 if x<L1 else E+(H-E)*(x-L1)/L2 for x in u]); p=smooth(p,2,0,False)
        r=(r0+(r1-r0)*t)*kk*(1+(1.0 if k=='heavy' else 0)*.12)+wide*np.clip((t-.45)/.55,0,1)**1.5; r=r*(1+.045*np.sin(ph[:,0]+np.arange(R)*1.9))
        q,_,_=tube(p,r,C,(0,1,.3)); q=q.reshape(R,C,3); q[...,1]-=(wide*np.clip((t-.45)/.55,0,1)**1.5*.75)[:,None]; q+=.05*np.cos(2*th[None]+ph[:,1:2])[...,None]*t[:,None,None]; return q.reshape(-1,3)
    w=np.zeros((R,C,len(RIG)),np.float32); D=JS['man']; L1=np.linalg.norm(D['farm'+s]-D['uarm'+s]); L=L1+np.linalg.norm(D['hand'+s]-D['farm'+s])
    for i,x in enumerate((start+(length-start)*t)*L):
        e=np.clip((x-L1)/1.0+.5,0,1); w[i,:,RI['uarm'+s]]=1-e; w[i,:,RI['farm'+s]]=e
    kit.add(mat,R,C,gen,w.reshape(R*C,-1)); return gen
def collar(kit,mat,h=.45,r=.72,open=.0,lean=.25,C=36,R=5,y0=-.15,tilt=.35,thick=.06):
    """a band round the neck, open at the front"""
    a=np.linspace(open,2*np.pi-open,C); 
    def gen(k):
        D=JS[k]['neck']; f=.86 if k in('boy','girl') else .92 if k in('lady','glady') else 1; o=[]
        for i,t in enumerate([0,.5,1,.5,0]):
            rr=(r+lean*t*h+(thick if i>2 else 0)+(.03 if i==2 else 0))*f; o.append(np.stack([np.sin(a)*rr*.98,D[1]+y0+h*t*f-np.cos(a)*tilt*rr*.8-.1,D[2]+np.cos(a)*rr*.95+.05],1))
        return np.concatenate(o)
    n=C*R; w=rigid(n,'chest')*.75+rigid(n,'neck')*.25; kit.add(mat,R,C,gen,w,closed=open==0)
def patch(kit,mat,Q,R,C,closed=False): g,w=bound(Q); kit.add(mat,R,C,g,w,closed)
def onbody(kit,mat,xs,ys,off,front=True):            # a flat piece laid on the front (or back) of the man's clothes
    Q=[]
    for y in ys:
        for x in xs:
            h=BVH.ray_cast(Vector((x,y,8 if front else -8)),Vector((0,0,-1 if front else 1)))[0]; z=h[2] if h else 0; Q.append([x,y,z+(off if front else -off)])
    Q=np.array(Q); q=smooth(Q.reshape(len(ys),len(xs),3),2,0,False); patch(kit,mat,q.reshape(-1,3),len(ys),len(xs))
def box(kit,mat,c,sz,gen,r=.25,rot=None,n=9,c2=20):         # a soft box (superellipsoid grid)
    R,C=n,c2; v=np.linspace(-np.pi/2,np.pi/2,R); u=np.arange(C)/C*2*np.pi; e=lambda a:np.sign(a)*abs(a)**r; Q=np.stack([np.outer(e(np.cos(v)),e(np.cos(u))),np.outer(e(np.sin(v)),np.ones(C)),np.outer(e(np.cos(v)),e(np.sin(u)))],2).reshape(-1,3)*np.array(sz)/2
    if rot is not None: Q=Q@np.array(rot).T
    g,w=gen(Q+np.array(c)); kit.add(mat,R,C,g,w,flip=True)
def rotm(ax,a): c,s=np.cos(a),np.sin(a); return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
# ---------- the head as directions: how far the skull reaches (for hats, scarves) ----------
SK=PM[HL]; HO=np.array([0,HM1[1]-1.15,HC[2]+.05])
def skull(d,off):                                    # d: (n,3) directions
    d=d/np.linalg.norm(d,axis=1,keepdims=True); r=((SK-HO)@d.T); 
    al=(SK-HO)/np.linalg.norm(SK-HO,axis=1,keepdims=True)@d.T; r=np.where(al>.86,np.linalg.norm(SK-HO,axis=1)[:,None]*al,0).max(0); return HO+d*(r+off)[:,None]
def dome(R,C,elev,off,tilt=0,sm=2):                    # a cap over the skull: elev = lowest angle (radians, 0 = level) for every column
    el=np.broadcast_to(np.asarray(elev,float),(C,)); th=np.arange(C)/C*2*np.pi; D=[]
    for i in range(R):
        t=i/(R-1); a=np.pi/2*(1-t)+el*t; a=np.minimum(a,np.pi/2-1e-3); D.append(np.stack([np.cos(a)*np.sin(th),np.sin(a),np.cos(a)*np.cos(th)],1))
    q=skull(np.concatenate(D),0).reshape(R,C,3)-HO; r=np.linalg.norm(q,axis=2,keepdims=True); q=q/r*(smooth(smooth(r,sm,1,True),sm,0,False)+off); q=q.reshape(-1,3)
    if tilt: q=q@rotm('x',tilt).T
    return q+HO
