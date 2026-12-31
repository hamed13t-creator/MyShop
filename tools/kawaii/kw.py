"""MyShop v51 kawaii people, made only from code (no body scans): clean round topology on one skeleton, every piece in 7 body shapes (shape keys).
Metres, y up, facing +z, feet on y=0. python3 kw.py [piece...] -> glb_w/<piece>.glb + rig.json"""
import bpy, sys, os, json, math, numpy as np
A=np.array; PI=math.pi; OUT='/tmp/work/glb_w/'; os.makedirs(OUT,exist_ok=True)
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,k): return a+(b-a)*k
def rows(tab,t):                                    # a smooth curve through a small table: [(t, values...)]
    T=A(tab,float); x=T[:,0]; t=np.clip(np.asarray(t,float),x[0],x[-1]); i=np.clip(np.searchsorted(x,t,side='right')-1,0,len(x)-2); h=x[i+1]-x[i]; u=((t-x[i])/h)[...,None]; Y=T[:,1:]
    d=np.gradient(Y,x,axis=0) if len(x)>2 else np.repeat((Y[1:]-Y[:-1])/(x[1:]-x[:-1])[:,None],2,0); m0=d[i]*h[...,None]; m1=d[i+1]*h[...,None]
    return (2*u**3-3*u**2+1)*Y[i]+(u**3-2*u**2+u)*m0+(-2*u**3+3*u**2)*Y[i+1]+(u**3-u**2)*m1
# ---------- the bodies: height, half head (height, width, depth), half shoulders, width of chest / waist / hips, limbs, belly ----------
SH={'man':  dict(H=1.66,hh=.205,hw=.190,hd=.188,sw=.146,ch=1.22,wa=1.20,hi=1.06,li=1.30,be=0),
    'lady': dict(H=1.58,hh=.205,hw=.190,hd=.188,sw=.122,ch=1.08,wa=1.00,hi=1.12,li=1.12,be=0),
    'boy':  dict(H=1.22,hh=.174,hw=.166,hd=.164,sw=.100,ch=1.00,wa=1.06,hi=.96,li=1.06,be=.010),
    'girl': dict(H=1.22,hh=.174,hw=.166,hd=.164,sw=.094,ch=.96,wa=.98,hi=.98,li=1.02,be=.008),
    'gman': dict(H=1.56,hh=.205,hw=.192,hd=.188,sw=.134,ch=1.20,wa=1.36,hi=1.12,li=1.22,be=.03),
    'glady':dict(H=1.48,hh=.203,hw=.192,hd=.188,sw=.120,ch=1.14,wa=1.30,hi=1.24,li=1.14,be=.022),
    'heavy':dict(H=1.64,hh=.207,hw=.198,hd=.192,sw=.156,ch=1.38,wa=1.68,hi=1.32,li=1.42,be=.05)}
SHN=list(SH)
for k,s in SH.items(): s['B']=s['H']-2*s['hh']; s['cy']=s['H']-s['hh']; s['kid']=k in('boy','girl')
BONES=[('hips',None),('spine','hips'),('chest','spine'),('neck','chest'),('head','neck'),('jaw','head')]
for s in 'LR': BONES+=[('eye'+s,'head'),('clav'+s,'chest'),('uarm'+s,'clav'+s),('farm'+s,'uarm'+s),('hand'+s,'farm'+s),('thA'+s,'hand'+s),('thB'+s,'thA'+s),('ixA'+s,'hand'+s),('ixB'+s,'ixA'+s),('fgA'+s,'hand'+s),('fgB'+s,'fgA'+s),('thigh'+s,'hips'),('shin'+s,'thigh'+s),('foot'+s,'shin'+s),('toe'+s,'foot'+s)]
BONES+=[('skF','hips'),('skF2','skF'),('skB','hips'),('skB2','skB'),('skL','hips'),('skL2','skL'),('skR','hips'),('skR2','skR'),('hairA','head'),('hairB','hairA')]
BN=[b[0] for b in BONES]; BI={n:i for i,n in enumerate(BN)}
AD=.62                                                 # how far the arms stand out in the resting pose (radians from straight down)
def armv(sg): return A([sg*math.sin(AD),-math.cos(AD),0.])
def joints(k):
    s=SH[k]; B=s['B']; J={}; kd=s['kid']; J['hips']=(0,.60*B,0); J['spine']=(0,.70*B,-.004); J['chest']=(0,.82*B,-.006); J['neck']=(0,B-.035,-.012); J['head']=(0,B+.045,-.008); J['jaw']=(0,B+.06,.03)
    for S,g in(('L',1),('R',-1)):
        J['eye'+S]=(g*.42*s['hw'],s['cy']-.17*s['hh'],s['hd']*.8); J['clav'+S]=(g*.022,B-.075,0); u=A([g*(s['sw']-.016),B-.104,-.004]); L=.385*B*(.94 if kd else 1); d=armv(g); e=u+d*L*.50; w=u+d*L*.93; J['uarm'+S]=u; J['farm'+S]=e; J['hand'+S]=w
        q=.92 if kd else 1.; z=A([0,0,1.]); J['thA'+S]=w+d*.018*q+z*.018*q; J['thB'+S]=w+d*.038*q+z*.03*q; J['ixA'+S]=w+d*.052*q+z*.010*q; J['ixB'+S]=w+d*.072*q+z*.010*q; J['fgA'+S]=w+d*.050*q-z*.014*q; J['fgB'+S]=w+d*.068*q-z*.014*q
        lx=.056*s['hi']+.004; J['thigh'+S]=(g*lx,.575*B,0); J['shin'+S]=(g*lx,.318*B,.004); J['foot'+S]=(g*lx,.062,-.006); J['toe'+S]=(g*lx,.022,.065)
    kn=.318*B
    for n,(x,z) in {'skF':(0,.09),'skB':(0,-.09),'skL':(.1,0),'skR':(-.1,0)}.items(): J[n]=(x*s['hi'],.60*B-.04,z*s['hi']); J[n+'2']=(x*1.2,kn,z*1.25)
    J['hairA']=(0,B+.07,-.10); J['hairB']=(0,B-.09,-.12); return {n:A(v,float) for n,v in J.items()}
JT={k:joints(k) for k in SHN}
def W(n,*pairs):                                       # weights: (bone, value per point)
    w=np.zeros((n,len(BN)))
    for b,v in pairs: w[:,BI[b]]+=np.broadcast_to(v,(n,))
    return w/np.maximum(w.sum(1,keepdims=True),1e-9)
class Kit:
    """pieces of cloth, skin, hair: a grid of rows x columns drawn by gen(shape)"""
    def __init__(s,name): s.n=name; s.g=[]
    def grid(s,mat,R,C,gen,w,closed=True,part=0,cap0=False,cap1=False,flip=False,uv=None): s.g.append((mat,R,C,gen,w,closed,part,cap0,cap1,flip,uv)); return s
    def export(s):
        bpy.ops.wm.read_factory_settings(use_empty=True); a=bpy.data.armatures.new('RIG_Person'); ar=bpy.data.objects.new('RIG_Person',a); bpy.context.scene.collection.objects.link(ar); bpy.context.view_layer.objects.active=ar; bpy.ops.object.mode_set(mode='EDIT')
        for n,p in BONES:
            q=JT['man'][n]; e=a.edit_bones.new(n); e.head=(q[0],-q[2],q[1]); e.tail=(q[0],-q[2],q[1]+.03)
            if p: e.parent=a.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT'); F=[];U=[];M=[];WW=[];PT=[];o=0; mats=list(dict.fromkeys(g[0] for g in s.g)); gens=[]
        for mat,R,C,gen,w,closed,part,c0,c1,flip,uv in s.g:
            P=gen('man'); assert P.shape==(R*C,3),(s.n,mat,P.shape,R,C); mi=mats.index(mat); fs=[]; q=[]; Z=P.reshape(R,C,3); cc=Z.mean(1,keepdims=True); d1=Z[1:]-Z[:-1]; d2=np.roll(Z,-1,1)[:-1]-Z[:-1]; flip=flip!=bool((np.cross(d1,d2)*(Z-cc)[:-1]).sum()<0) if closed else flip
            for i in range(R-1):
                for j in range(C if closed else C-1):
                    k=(j+1)%C; f=[i*C+j,(i+1)*C+j,(i+1)*C+k,i*C+k]; t=[(j/C,i/(R-1)),(j/C,(i+1)/(R-1)),((j+1)/C,(i+1)/(R-1)),((j+1)/C,i/(R-1))]
                    if flip: f=f[::-1]; t=t[::-1]
                    fs.append(f); q.append(t)
            n=R*C; ex=0
            for c,row in((c0,0),(c1,R-1)):
                if not c: continue
                for j in range(C):
                    k=(j+1)%C; f=[n+ex,row*C+j,row*C+k]; 
                    if (row==0)==flip: f=f[::-1]
                    fs.append(f); q.append([(.5,row/(R-1))]*3)
                ex+=1
            def G(k,gen=gen,R=R,C=C,c0=c0,c1=c1):
                P=gen(k); E=[P]; 
                if c0: E.append(P[:C].mean(0)[None])
                if c1: E.append(P[(R-1)*C:].mean(0)[None])
                return np.concatenate(E)
            wa=[w]; 
            if c0: wa.append(w[:C].mean(0)[None])
            if c1: wa.append(w[(R-1)*C:].mean(0)[None])
            gens.append(G); WW.append(np.concatenate(wa)); PT+=[part]*(n+ex)
            for f,t in zip(fs,q): F.append([i+o for i in f]); U+=t; M.append(mi)
            o+=n+ex
        pos=lambda k:np.concatenate([g(k) for g in gens]); bl=lambda P:np.stack([P[:,0],-P[:,2],P[:,1]],1); P0=bl(pos('man'))
        me=bpy.data.meshes.new('SK_'+s.n); me.from_pydata(P0.tolist(),[],F); ob=bpy.data.objects.new('SK_'+s.n,me); bpy.context.scene.collection.objects.link(ob); l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',A(U,'f4').ravel()); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.polygons.foreach_set('material_index',M)
        for m in mats: q=bpy.data.materials.new('MAT_'+m); q.use_nodes=True; me.materials.append(q)
        at=me.attributes.new('_part','FLOAT','POINT'); at.data.foreach_set('value',A(PT,'f4')); ob.shape_key_add(name='Basis')
        for k in SHN[1:]: sk=ob.shape_key_add(name=k); sk.data.foreach_set('co',bl(pos(k)).astype('f4').ravel()); sk.value=0
        w=np.concatenate(WW); top=np.argsort(-w,1)[:,:4]; m=np.zeros_like(w); np.put_along_axis(m,top,np.take_along_axis(w,top,1),1); m/=np.maximum(m.sum(1,keepdims=True),1e-9)
        for b in range(len(BN)):
            ix=np.nonzero(m[:,b]>.004)[0]
            if len(ix):
                g=ob.vertex_groups.new(name=BN[b])
                for v in ix: g.add([int(v)],float(m[v,b]),'REPLACE')
        ob.parent=ar; mo=ob.modifiers.new('Armature','ARMATURE'); mo.object=ar
        T=[]; [T.append(q) if len(q)==3 else T.extend([[q[0],q[1],q[2]],[q[0],q[2],q[3]]]) for q in F]; vm=[]; [vm.extend([mats.index(g[0])]*(g[1]*g[2]+g[7]+g[8])) for g in s.g]; os.makedirs('/tmp/work/npz',exist_ok=True); np.savez('/tmp/work/npz/%s.npz'%s.n,V=np.stack([pos(k) for k in SHN]),F=A(T),W=m,mi=vm,mats=mats,pt=PT)
        f=OUT+s.n+'.glb'; bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_morph_normal=False,export_normals=True,export_texcoords=True,export_skins=True,export_animations=False,export_yup=True,export_attributes=True,export_influence_nb=4,export_materials='EXPORT',export_vertex_color='NONE')
        print('piece',s.n,len(me.vertices),'v',len(F),'f',os.path.getsize(f)//1024,'KB',flush=True)
def ringxz(C): t=np.arange(C)/C*2*PI; return np.sin(t),np.cos(t)          # column 0 looks to the front (+z)
# ---------- trunk: height along the body 0 (crotch) .. 1 (neck) -> half width, half depth, middle, squareness ----------
def trunk(k,t,off=0.):
    s=SH[k]; B=s['B']; w=s['sw']; q=.8 if s['kid'] else 1.; ch,wa,hi,be=s['ch'],s['wa'],s['hi'],s['be']; lady=k in('lady','glady')
    T=rows([(0,.106*hi,.078*hi,-.004),(.14,.120*hi,.090*hi,-.006),(.30,mix(.100*hi,.088*wa,.45),.078*mix(hi,wa,.5)+be*.6,-.002+be*.5),(.48,.084*wa,.066*wa+be,.002+be*.7),(.68,.096*ch,.076*ch+be*.3+(.004 if lady else 0),.002+be*.2),(.82,w*1.0,.070*ch,-.004),(.92,w*.86,.056*ch,-.008),(.975,.050,.044,-.010),(1,.040,.040,-.010)],t)
    y=mix(.548*B,B-.030,np.asarray(t)); return y,T[...,0]+off,T[...,1]+off,T[...,2]
def trunkpt(k,t,C,off=0.,wave=None):
    y,rx,rz,cz=trunk(k,t,off); sx,cx=ringxz(C); e=.86; fx=np.sign(sx)*np.abs(sx)**e; fz=np.sign(cx)*np.abs(cx)**e; R=len(t); P=np.zeros((R,C,3)); P[...,0]=rx[:,None]*fx; P[...,1]=y[:,None]; P[...,2]=cz[:,None]+rz[:,None]*fz
    P[...,1]-=np.abs(P[...,0])*ss(.86,.97,t)[:,None]*.16; return P
def trunkw(t,C):
    t=np.repeat(t,C); a=ss(.05,.32,t); b=ss(.36,.66,t); c=ss(.95,1.02,t); return W(len(t),('hips',1-a),('spine',a*(1-b)),('chest',b*(1-c)),('neck',c))
# ---------- limbs ----------
def limb(k,path,rad,t,C,front=A([0,0,1.])):            # a round tube; path(t) -> points, rad(t) -> radius (or two)
    p=path; T=np.gradient(p,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; s=np.cross(T,front); s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-9; f=np.cross(s,T); a=np.arange(C)/C*2*PI; r=rad if rad.ndim==2 else np.stack([rad,rad],1)
    return p[:,None]+s[:,None]*(np.sin(a)[None,:,None]*r[:,None,:1])+f[:,None]*(np.cos(a)[None,:,None]*r[:,None,1:])
def armpath(k,S,t):                                    # 0 shoulder, 1 elbow, 2 wrist
    J=JT[k]; a,b,c=J['uarm'+S],J['farm'+S],J['hand'+S]; t=np.asarray(t,float)[:,None]; q=np.linalg.norm(b-a); g=1 if S=='L' else -1; u=np.clip(-t,0,1); return np.where(t<0,a+A([-g*.95,-.02,0])*u*q,np.where(t<1,mix(a,b,t),mix(b,c,t-1)))
def armrad(k,t): s=SH[k]['li']*(.92 if SH[k]['kid'] else 1); return rows([(-.3,.022),(-.1,.031),(.1,.0345),(.4,.034),(1,.0275),(1.4,.0275),(2,.0195)],t)[...,0]*s
def armw(S,t,C): t=np.repeat(t,C); a=ss(-.28,.12,t); b=ss(.78,1.22,t); c=ss(1.86,2.06,t); return W(len(t),('chest',(1-a)*.4),('clav'+S,(1-a)*.6),('uarm'+S,a*(1-b)),('farm'+S,b*(1-c)),('hand'+S,c))
def legpath(k,S,t):                                    # 0 hip, 1 knee, 2 ankle
    J=JT[k]; a,b,c=J['thigh'+S],J['shin'+S],J['foot'+S]; t=np.asarray(t,float)[:,None]; return np.where(t<1,mix(a,b,t),mix(b,c,t-1))
def legrad(k,t): s=SH[k]['li']*(.9 if SH[k]['kid'] else 1); return rows([(-.2,.054),(0,.056),(.3,.054),(.7,.044),(1,.0385),(1.35,.0385),(1.75,.029),(2,.0255),(2.2,.026)],t)[...,0]*s
def legw(S,t,C): t=np.repeat(t,C); a=ss(-.25,.18,t); b=ss(.80,1.20,t); c=ss(1.90,2.12,t); return W(len(t),('hips',1-a),('thigh'+S,a*(1-b)),('shin'+S,b*(1-c)),('foot'+S,c))
def flat3(P): return P.reshape(-1,3)
# ---------- head: a round skull that narrows to a small chin; the face is drawn on it by the shader ----------
def hsurf(k,x,y,z,off=0.):                             # unit direction -> point on the head (+ off outwards)
    s=SH[k]; dn=np.clip(-y,0,1); fr=ss(-.25,.6,z); nar=1-.17*ss(.15,1.,dn)*mix(.7,1,fr); X=s['hw']*x*nar*(1-.03*fr); Zf=s['hd']*z*np.where(z>0,.93-.10*ss(.45,1,dn),1.0-.20*ss(.2,1,dn)); Y=s['hh']*(y+0.) 
    ck=np.exp(-(((np.abs(x)-.55)/.22)**2+((y+.42)/.22)**2))*(z>0); X=X+np.sign(x)*ck*.004; Zf=Zf+ck*.004
    n=np.exp(-((x/.055)**2+((y+.30)/.06)**2))*(z>0); Zf=Zf+n*.0085; Y=Y-n*.001
    P=np.stack([X,Y+s['cy'],Zf-.002],-1); 
    if np.any(off): d=np.stack([x*nar,y,z],-1); d=d/(np.linalg.norm(d,axis=-1,keepdims=True)+1e-9); P=P+d*np.asarray(off)[...,None] if np.ndim(off) else P+d*off
    return P
def hp(k,az,el,off=0.): az,el=np.radians(az),np.radians(el); return hsurf(k,np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el),off)
def headgrid():
    el=np.concatenate([np.linspace(89,20,16),np.linspace(14,-46,26),np.linspace(-51,-89,11)]); a=np.linspace(0,1,64,endpoint=False); az=(a+.085*np.sin(a*2*PI)*-1)*360                    # closer columns on the face
    return el,az
# ---------- hair ----------
def curve(pts,n):                                       # Catmull-Rom through the points, even steps
    P=A(pts,float); Q=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); o=[]
    for i in range(len(P)-1):
        a,b,c,d=Q[i:i+4]
        for u in np.linspace(0,1,14,endpoint=False): o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    o.append(P[-1]); o=A(o); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))]); t=np.linspace(0,L[-1],n); return np.stack([np.interp(t,L,o[:,i]) for i in range(3)],1)
def lock(kit,ptf,w,th,n=10,C=8,mat='Hair',tip=1.5,wt=None,root=.35,blunt=0.):
    """one clump: a fat, pointed ribbon along ptf(shape) (a list of points); it lies flat on the head and bulges outwards"""
    def gen(k):
        s=SH[k]; q=s['hh']/.19; c=curve(ptf(k),n); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; o=c-A([0,s['cy']-.02,-.01]); o[:,1]*=.35; N=o-T*(o*T).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; S=np.cross(T,N); u=np.linspace(0,1,n); pr=np.minimum(1,root+(1-root)*(u/.28))*np.clip(1-(1-blunt)*u**(2.1*tip),.03,1)**.85; a=np.arange(C)/C*2*PI; y=np.cos(a); y=np.where(y>0,y,y*.35)
        return flat3(c[:,None]+S[:,None]*(np.sin(a)[None,:,None]*(w*q*pr)[:,None,None])+N[:,None]*(y[None,:,None]*(th*q*pr**.8)[:,None,None]))
    kit.grid(mat,n,C,gen,wt(n,C) if wt else W(n*C,('head',1)),cap0=True,cap1=True)
def tailw(y0,y1,y2):                                    # by how far along: head -> hairA -> hairB
    def f(n,C): t=np.repeat(np.linspace(0,1,n),C); a=ss(y0,y1,t); b=ss(y1,y2,t); return W(len(t),('head',1-a),('hairA',a*(1-b)),('hairB',b))
    return f
def cap(kit,line,off=.012,mat='Hair',R=16,C=56,vol=lambda az,el:0*az):   # the hair close to the skull, down to the hairline line(az)
    az=np.arange(C)/C*360; L=line(np.where(az>180,az-360,az)); u=np.linspace(0,1,R)
    def gen(k): q=SH[k]['hh']/.19; EL=89-(89-L)[None,:]*(u[:,None]); AZ=np.broadcast_to(az,EL.shape); o=(off+vol(np.where(AZ>180,AZ-360,AZ),EL))*q*np.clip((1-u[:,None])*9,.12,1); return flat3(hp(k,AZ,EL,o))
    kit.grid(mat,R,C,gen,W(R*C,('head',1)),cap0=True)
def line(front,side,back): return lambda az: np.interp(np.abs(az),[0,38,62,82,100,130,180],[front,front-2,mix(front,side,.55),side,side-16,back,back])
