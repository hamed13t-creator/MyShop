"""MyShop v50 people. Blender (bpy 5.3) + MakeHuman CC0 data -> SK_*.glb modules on one skeleton.
Every module carries the same six body shapes as shape keys, so any cloth fits any body. Units: metres, y up in the GLB, feet on y=0."""
import sys, json, os, math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bl import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
B,BA=mh.base(); FV=BA['faceVerts'].astype(np.int64).reshape(-1,4); FU=BA['faceUVs'].astype(np.int64).reshape(-1,4); UV=BA['uvs'].reshape(-1,2)
# ---------- shapes ----------
KID={'macrodetails/height/%s-child-averagemuscle-averageweight-minheight':.35}
def sh(sex,age,extra=None,**k):
    t=mh.macro(sex,age,**k); t.update(extra or {}); return t
SH={'man':sh('male','young',muscle=.5,weight=.48),'lady':sh('female','young',muscle=.45,weight=.45),'boy':sh('male','child',muscle=.45,weight=.45),'girl':sh('female','child',muscle=.45,weight=.45),
    'gman':sh('male','old',muscle=.42,weight=.6),'glady':sh('female','old',muscle=.4,weight=.62),'heavy':sh('male','young',muscle=.5,weight=.86)}
SHN=list(SH)
def groundless(P): return P-np.array([0,P[np.unique(FV)][:,1].min(),0])
PS={k:groundless(mh.shape(t)) for k,t in SH.items()}
# faces and expressions: differences on top of the man
def delta(t): return mh.shape(t)-mh.shape({})
E='expression/units/caucasian/'
def both(n,w): return {E+n%s:w for s in('left','right')}
EX={'blink':both('eye-%s-closure',1),'smile':{E+'mouth-corner-puller':.75,E+'mouth-retraction':.15,**both('eyebrows-%s-up',.12),**both('eye-%s-slit',.2)},'open':{E+'mouth-open':.55,E+'mouth-corner-puller':.45},'browUp':both('eyebrows-%s-up',.8),'browDown':both('eyebrows-%s-down',.6),
    'faceA':{'nose/nose-scale-horiz-incr':.6,'mouth/mouth-scale-horiz-incr':.4,'mouth/mouth-lowerlip-volume-incr':.6,'mouth/mouth-upperlip-volume-incr':.6,'chin/chin-width-incr':.3,'head/head-round':.6},
    'faceB':{'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.4,'chin/chin-prominent-incr':.5,'head/head-oval':.7,'cheek/l-cheek-bones-incr':.5,'cheek/r-cheek-bones-incr':.5},
    'faceC':{'head/head-fat-incr':.7,'chin/chin-height-decr':.4,'nose/nose-scale-vert-decr':.4,'nose/nose-point-up':.4,'eyes/l-eye-scale-incr':.4,'eyes/r-eye-scale-incr':.4}}
TN=mh.pack('targets.pack')[0]['targets']
for k in EX: 
    miss=[t for t in EX[k] if t not in TN]; assert not miss,(k,miss)
DX={k:delta(t) for k,t in EX.items()}
# ---------- the skeleton: 163 MakeHuman bones -> 47 game bones ----------
BN=[b['name'] for b in B['bones']]; PAR={b['name']:b['parent'] for b in B['bones']}; J=B['joints']; BH={b['name']:b for b in B['bones']}
RIG=[('hips',None,'root'),('spine','hips','spine04'),('chest','spine','spine02'),('neck','chest','neck01'),('head','neck','head'),('jaw','head','jaw')]
for s in 'LR':
    RIG+=[('eye'+s,'head','eye.'+s),('clav'+s,'chest','clavicle.'+s),('uarm'+s,'clav'+s,'upperarm01.'+s),('farm'+s,'uarm'+s,'lowerarm01.'+s),('hand'+s,'farm'+s,'wrist.'+s),
     ('thA'+s,'hand'+s,'finger1-1.'+s),('thB'+s,'thA'+s,'finger1-2.'+s),('ixA'+s,'hand'+s,'finger2-1.'+s),('ixB'+s,'ixA'+s,'finger2-2.'+s),('fgA'+s,'hand'+s,'finger4-1.'+s),('fgB'+s,'fgA'+s,'finger4-2.'+s),
     ('thigh'+s,'hips','upperleg01.'+s),('shin'+s,'thigh'+s,'lowerleg01.'+s),('foot'+s,'shin'+s,'foot.'+s),('toe'+s,'foot'+s,'toe1-1.'+s)]
RIG+=[('skF','hips',None),('skF2','skF',None),('skB','hips',None),('skB2','skB',None),('skL','hips',None),('skL2','skL',None),('skR','hips',None),('skR2','skR',None),('hairA','head',None),('hairB','hairA',None)]
RN=[r[0] for r in RIG]; RI={n:i for i,n in enumerate(RN)}; SRC={r[2]:r[0] for r in RIG if r[2]}
def own(b):                                         # which game bone moves this MakeHuman bone
    s=b[-1]
    if b.startswith(('finger3','finger5')): return ('fgA' if '-1.' in b else 'fgB')+s
    if b.startswith('finger1-3'): return 'thB'+s
    if b.startswith('finger2-3'): return 'ixB'+s
    if b.startswith('finger4-3'): return 'fgB'+s
    if b.startswith('metacarpal'): return 'hand'+s
    if b.startswith('toe'): return 'toe'+s
    if b in SRC: return SRC[b]
    return own(PAR[b])
MAP=np.array([RI[own(b)] for b in BN])
W=np.zeros((len(BA['positions'])//3,len(RIG)),np.float32); o=BA['wOff'].astype(np.int64); vi=np.repeat(np.arange(len(o)-1),np.diff(o)); np.add.at(W,(vi,MAP[BA['wBone']]),BA['wVal'])
W[W.sum(1)==0,RI['hips']]=1; W/=W.sum(1,keepdims=True)
def joints(P):
    D={n:P[J[BH[s]['head']]].mean(0) for n,p,s in RIG if s}; D['hips']=(D['thighL']+D['thighR'])/2+np.array([0,.35,0])*0+[0,.5,0]
    h=D['hips']; w=abs(D['thighL'][0])+.75; kn=(D['shinL'][1]+D['shinR'][1])/2
    for n,(x,z) in {'skF':(0,.9),'skB':(0,-.9),'skL':(w,0),'skR':(-w,0)}.items(): D[n]=np.array([x,h[1]-.6,h[2]+z]); D[n+'2']=np.array([x*1.1,kn,h[2]+z*1.15])
    e=D['head']; D['hairA']=e+[0,.2,-.9]; D['hairB']=e+[0,-1.9,-1.1]; return D
JS={k:joints(P) for k,P in PS.items()}
# ---------- helpers ----------
TRI=np.concatenate([FV[:,[0,1,2]],FV[:,[0,2,3]]])
BVH=BVHTree.FromPolygons([Vector(p) for p in PS['man'][:13380]],FV.tolist())
def bind(Q,rigid=None):                             # points drawn on the man -> the same place on every body, and their weights
    """each point keeps its place on the nearest face: corner weights + an offset in that face's own frame"""
    R=np.zeros((len(Q),4),np.int64); C=np.zeros((len(Q),4)); 
    for i,q in enumerate(Q):
        c,n,f,d=BVH.find_nearest(Vector(q)); v=FV[f]; R[i]=v; X=PS['man'][v]; w=1/(np.linalg.norm(X-np.array(c),axis=1)+1e-4)**2; C[i]=w/w.sum()
    return R,C
def carry(Q,P,b,scale=None):
    R,C=b; M=PS['man']; off=Q-(M[R]*C[...,None]).sum(1); f0=frame(M,R); f1=frame(P,R); loc=np.einsum('nij,ni->nj',f0,off); k=1 if scale is None else scale; return (P[R]*C[...,None]).sum(1)+np.einsum('nij,nj->ni',f1,loc)*k
def frame(P,R):
    a=P[R[:,2]]-P[R[:,0]]; b=P[R[:,3]]-P[R[:,1]]; n=np.cross(a,b); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; t=a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-9); return np.stack([t,np.cross(n,t),n],2)
HL=np.unique(FV); HL=HL[W[HL][:,RI['head']]>.6]; 
def headbox(P): q=P[HL]; return q.min(0),q.max(0)
def onhead(Q,P):                                    # hats, glasses...: stretched with the skull
    a0,a1=headbox(PS['man']); b0,b1=headbox(P); s=(b1-b0)/(a1-a0); return (Q-a0)*s+b0
OUT={}; os.makedirs('/tmp/work/glb',exist_ok=True)
def quads(n): return np.full(n,4,np.int64)
class Mod:
    """name, parts: list of (material, faces(sizes, verts, uvidx), uvs); pos: shape -> points; w: point weights"""
    def __init__(s,name,pos,parts,w,uvs,extra=None,shapes=None,cut=()): s.n=name; s.pos=pos; s.parts=parts; s.w=w; s.uv=uvs; s.x=extra or {}; s.sh=shapes or SHN; s.cut=cut
def make(mod):
    base=mod.pos('man'); n=np.concatenate([p[1][0] for p in mod.parts]); fv=np.concatenate([p[1][1] for p in mod.parts]); fu=np.concatenate([p[1][2] for p in mod.parts]); used=np.unique(fv)
    ob=obj('SK_'+mod.n,base,(n,fv,fu),mod.uv,None); me=ob.data; Q=lambda P:(lambda q:np.stack([q[:,0],-q[:,2],q[:,1]],1))(P[used]*.1)
    i=0
    for mi,(mn,f,*_) in enumerate(mod.parts):
        m=bpy.data.materials.get('MAT_'+mn) or bpy.data.materials.new('MAT_'+mn); m.use_nodes=True; m.use_backface_culling=False; me.materials.append(m); me.polygons.foreach_get
        for p in range(min(len(f[0]),len(me.polygons)-i)): me.polygons[i+p].material_index=mi
        i+=len(f[0])
    ob.shape_key_add(name='Basis',from_mix=False)
    for k in mod.sh:
        if k=='man': continue
        sk=ob.shape_key_add(name=k,from_mix=False); sk.data.foreach_set('co',Q(mod.pos(k)).astype('f4').ravel()); sk.value=0
    for k,f in mod.x.items(): sk=ob.shape_key_add(name=k,from_mix=False); sk.data.foreach_set('co',Q(f()).astype('f4').ravel()); sk.value=0
    w=mod.w[used].copy(); top=np.argsort(-w,1)[:,:4]; m=np.zeros_like(w); np.put_along_axis(m,top,np.take_along_axis(w,top,1),1); m/=m.sum(1,keepdims=True)
    for b in range(len(RIG)):
        ix=np.nonzero(m[:,b]>.004)[0]
        if len(ix):
            g=ob.vertex_groups.new(name=RN[b])
            for v in ix: g.add([int(v)],float(m[v,b]),'REPLACE')
    return ob
def rig():
    a=bpy.data.armatures.new('RIG_Person'); o=bpy.data.objects.new('RIG_Person',a); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT'); D=JS['man']
    for n,p,_ in RIG:
        e=a.edit_bones.new(n); q=D[n]*.1; e.head=(q[0],-q[2],q[1]); e.tail=(q[0],-q[2],q[1]+.04); e.use_deform=True
        if p: e.parent=a.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def export(mod,x=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); a=rig(); o=make(mod); o.parent=a; m=o.modifiers.new('Armature','ARMATURE'); m.object=a
    if x: x(o)
    f=f'/tmp/work/glb/{mod.n}.glb'; bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_morph_normal=False,export_morph_tangent=False,export_normals=True,export_tangents=False,export_texcoords=True,export_skins=True,export_animations=False,export_yup=True,export_attributes=True,export_extras=True,export_influence_nb=4,export_all_influences=False,export_materials='EXPORT',export_vertex_color='NONE')
    print(mod.n,len(o.data.vertices),'v',len(o.data.polygons),'f',os.path.getsize(f)//1024,'KB'); return f
def from_proxy(name,px,groups,extra=False,deform=None,cut=None,extrap=None):
    """groups: [(material, [piece numbers] or None)] of a MakeHuman proxy"""
    m,a=mh.pack(px); n,of,fv,fu,uv=mh.faces(a); c,fl,_=mh.parts(px); r=a['refs'].astype(np.int64).reshape(-1,3); w=a['weights'].reshape(-1,3); ww=np.clip((W[r]*w[...,None]).sum(1),0,None); ww/=ww.sum(1,keepdims=True); P=[]
    for mn,ks in groups:
        ok=np.ones(len(n),bool) if ks is None else (ks(fl,n,of,fv,fu,uv) if callable(ks) else np.isin(fl,ks))
        if cut is not None: ok&=cut(n,of,fv)
        K=np.repeat(ok,n); P.append((mn,(n[ok],fv[K],fu[K])))
    d=deform or (lambda Q,k:Q); pos=lambda k:d(mh.fit(px,PS[k]),k)
    ex={k:(lambda k=k:d(mh.fit(px,PS['man']+DX[k]),'man')) for k in EX} if extra else None
    return Mod(name,pos,P,ww,uv,ex)
