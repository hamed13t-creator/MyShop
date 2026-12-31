"""MyShop v50 animals. Bodies are sculpted from bones, muscles and skin as smooth-blended volumes (signed distance), meshed, relaxed and thinned in Blender (bpy), painted per vertex
(coat colour + fur length), weighted to a quadruped / bird / fish skeleton and exported as SK_Pet_*.glb. Metres, y up, facing +z."""
import sys,os,json,numpy as np,bpy
from skimage import measure
OUTD='/tmp/work/glb_a/'; os.makedirs(OUTD,exist_ok=True)
A=np.array; clip=np.clip
def ss(a,b,x): t=clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class S:                                             # a sculpture: parts (distance function, bone, blend)
    def __init__(s): s.p=[]; s.sub=[]; s.j={}
    def cap(s,b,a,c,ra,rb,k=.02,sc=(1,1,1)):       # a limb: rounded cone from a to c
        a,c,sc=A(a,float),A(c,float),A(sc,float); s.p.append((lambda P:_cap(P,a,c,ra,rb,sc),b,k,(np.minimum(a,c)-max(ra,rb)*1.6,np.maximum(a,c)+max(ra,rb)*1.6))); return s
    def ell(s,b,c,r,k=.02,rot=None):               # an ellipsoid
        c,r=A(c,float),A(r,float); M=np.eye(3) if rot is None else A(rot,float); s.p.append((lambda P:_ell((P-c)@M,r),b,k,(c-r.max()*1.2,c+r.max()*1.2))); return s
    def fn(s,b,f,lo,hi,k=.01): s.p.append((f,b,k,(A(lo,float),A(hi,float)))); return s
    def both(s,m,b,*a,**k):                          # left and right
        for t,x in(('L',1),('R',-1)): f=A((x,1,1)); q=[A(v,float)*f if i<(2 if m=='cap' else 1) else v for i,v in enumerate(a)]; getattr(s,m)(b if b in('head','jaw') else b+t,*q,**k)
        return s
    def field(s,P):
        d=np.full(len(P),9.); 
        for f,b,k,_ in s.p: e=f(P); h=clip(.5+.5*(d-e)/k,0,1); d=d*(1-h)+e*h-k*h*(1-h)
        for f,k in s.sub: e=-f(P); h=clip(.5-.5*(d-e)/k,0,1); d=d*(1-h)+e*h+k*h*(1-h)
        return d
    def weights(s,P,bones,soft=.012):
        w=np.zeros((len(P),len(bones)))
        for f,b,k,_ in s.p: w[:,bones.index(b)]=np.maximum(w[:,bones.index(b)],np.exp(-np.maximum(f(P)+.004,0)/soft))
        w/=w.sum(1,keepdims=True)+1e-9; return w
def _cap(P,a,c,ra,rb,sc):
    q=(P-a)/sc; d=(c-a)/sc; t=clip(q@d/(d@d),0,1); return (np.linalg.norm(q-t[:,None]*d,axis=1)-(ra+(rb-ra)*t))*sc.min()
def _ell(q,r): k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/r**2,axis=1)+1e-9; return k0*(k0-1)/k1
def mesh(sc,h,faces,relax=4):
    lo=np.min([p[3][0] for p in sc.p],0)-.02; hi=np.max([p[3][1] for p in sc.p],0)+.02; n=np.ceil((hi-lo)/h).astype(int); ax=[lo[i]+np.arange(n[i])*h for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),3).reshape(-1,3); D=np.concatenate([sc.field(g) for g in np.array_split(G,40)]).reshape(n); v,f,_,_=measure.marching_cubes(D,0,spacing=(h,)*3); v=v+lo
    bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('m'); me.from_pydata(v.tolist(),[],f[:,::-1].tolist()); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=relax; m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,faces/len(f)); m.use_symmetry=True; m.symmetry_axis='X'
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).to_mesh(); V=np.zeros(len(e.vertices)*3); e.vertices.foreach_get('co',V); T=np.array([p.vertices[:] for p in e.polygons if len(p.vertices)==3]); V=V.reshape(-1,3)
    c=V[T]; nn=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]); out=sc.field(c.mean(1)+nn/np.linalg.norm(nn,axis=1,keepdims=True)*h)-sc.field(c.mean(1)); T=T if np.median(out)>0 else T[:,::-1]; return V,T
def sphere(c,r,n=20,m=14,sc=(1,1,1)):
    V=[];F=[]
    for i in range(m+1):
        for j in range(n): a=i/m*np.pi; b=j/n*2*np.pi; V.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
    for i in range(m):
        for j in range(n): a=i*n+j; b=i*n+(j+1)%n; F+=[[a,b,b+n],[a,b+n,a+n]]
    return A(V)*r*A(sc)+A(c),A(F)
def ring(c,r1,r2,th,rot,n=28,m=8,flat=1.):
    V=[];F=[]
    for i in range(n):
        for j in range(m): a=i/n*2*np.pi; b=j/m*2*np.pi; d=A([np.cos(a)*(r1+th*np.cos(b)),th*flat*np.sin(b),np.sin(a)*(r2+th*np.cos(b))]); V.append(d)
    for i in range(n):
        for j in range(m): a=i*m+j; b=i*m+(j+1)%m; c2=((i+1)%n)*m+j; d=((i+1)%n)*m+(j+1)%m; F+=[[a,b,d],[a,d,c2]]
    return A(V)@A(rot).T+A(c),A(F)
def rx(a): c,s=np.cos(a),np.sin(a); return A([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a): c,s=np.cos(a),np.sin(a); return A([[c,-s,0],[s,c,0],[0,0,1]])
def ry(a): c,s=np.cos(a),np.sin(a); return A([[c,0,s],[0,1,0],[-s,0,c]])
def build(name,bones,parts):
    """bones: [(name,parent,pos)]; parts: [(material, V, F, W, color rgba or None)]"""
    bpy.ops.wm.read_factory_settings(use_empty=True); a=bpy.data.armatures.new('RIG'); ar=bpy.data.objects.new('RIG_Pet_'+name,a); bpy.context.scene.collection.objects.link(ar); bpy.context.view_layer.objects.active=ar; bpy.ops.object.mode_set(mode='EDIT'); B={}
    for n,p,q in bones: e=a.edit_bones.new(n); e.head=(q[0],-q[2],q[1]); e.tail=(q[0],-q[2],q[1]+.03); B[n]=e; e.parent=B.get(p)
    bpy.ops.object.mode_set(mode='OBJECT'); V=np.concatenate([p[1] for p in parts]); F=[];C=[];W=np.concatenate([p[3] for p in parts]); o=0; mi=[]
    for i,p in enumerate(parts): F.append(p[2]+o); o+=len(p[1]); C.append(p[4] if p[4] is not None else np.ones((len(p[1]),4))*[1,1,1,0]); mi+=[i]*len(p[2])
    me=bpy.data.meshes.new('SK_Pet_'+name); me.from_pydata([(v[0],-v[2],v[1]) for v in V],[],np.concatenate(F).tolist()); ob=bpy.data.objects.new('SK_Pet_'+name,me); bpy.context.scene.collection.objects.link(ob)
    names=list(dict.fromkeys(p[0] for p in parts)); mi=[names.index(parts[i][0]) for i in mi]
    for q in names: m=bpy.data.materials.new('MAT_'+q); m.use_nodes=True; me.materials.append(m)
    me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',[True]*len(mi)); at=me.color_attributes.new('Color','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate(C).astype('f4').ravel()); me.color_attributes.active_color=at
    top=np.argsort(-W,1)[:,:4]; m=np.zeros_like(W); np.put_along_axis(m,top,np.take_along_axis(W,top,1),1); m/=m.sum(1,keepdims=True)
    for b,(n,_,_) in enumerate(bones):
        g=ob.vertex_groups.new(name=n); [g.add([int(i)],float(m[i,b]),'REPLACE') for i in np.nonzero(m[:,b]>.004)[0]]
    ob.parent=ar; ob.modifiers.new('A','ARMATURE').object=ar
    bpy.ops.export_scene.gltf(filepath=OUTD+name+'.glb',export_format='GLB',export_normals=True,export_texcoords=False,export_skins=True,export_animations=False,export_yup=True,export_influence_nb=4,export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_active_vertex_color_when_no_material=True); print(name,len(V),'v',len(mi),'t',os.path.getsize(OUTD+name+'.glb')//1024,'KB')
def noise(P,f,s=0):
    q=P*f+s*17.3; i=np.floor(q).astype(np.int64); u=q-i; u=u*u*(3-2*u); r=0
    H=lambda a:((np.sin(a@A([127.1,311.7,74.7])+s)*43758.5453)%1)
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): r=r+H(i+[dx,dy,dz])*(u[:,0] if dx else 1-u[:,0])*(u[:,1] if dy else 1-u[:,1])*(u[:,2] if dz else 1-u[:,2])
    return r
def lin(h): h=h.lstrip('#'); return A([(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)])
one=lambda n,B,b:np.eye(len(B))[[B.index(b)]*n]
def whisk(pts):
    V=[];F=[]
    for a,b,r in pts:
        a,b=A(a,float),A(b,float); m=(a+b)/2+A([0,.004,0]); n=len(V); u=A([0,r,0])
        for q,k in((a,1),(m,.7),(b,.15)): V+=[q-u*k,q+u*k]
        F+=[[n,n+1,n+3],[n,n+3,n+2],[n+2,n+3,n+5],[n+2,n+5,n+4]]
    return A(V),A(F)
QB=['hips','spine','chest','neck','head','jaw','earL','earR','tail1','tail2','tail3','tail4']+[a+s for s in'LR' for a in('fA','fB','fC','hA','hB','hC','hD')]
QP={'hips':None,'spine':'hips','chest':'spine','neck':'chest','head':'neck','jaw':'head','earL':'head','earR':'head','tail1':'hips','tail2':'tail1','tail3':'tail2','tail4':'tail3'}
for s in 'LR': QP.update({'fA'+s:'chest','fB'+s:'fA'+s,'fC'+s:'fB'+s,'hA'+s:'hips','hB'+s:'hA'+s,'hC'+s:'hB'+s,'hD'+s:'hC'+s})
def ear(c,h,w,th,rot,curve=.25):                   # a cupped triangle that stands on the head
    c=A(c,float); M=A(rot,float)
    def f(P):
        q=(P-c)@M; t=clip(q[:,1]/h,0,1); wd=w*(1-t**1.35)*.98+.0015; z=q[:,2]+curve*q[:,0]**2/w-.004*np.sin(t*3)*0; dx=np.maximum(abs(q[:,0])-wd,0); dy=np.maximum(np.maximum(-q[:,1]-.01,q[:,1]-h),0); return np.sqrt(dx**2+dy**2+z**2)-th*(1-.45*t)
    return f
def legs(s,J,R,toe):
    """front: shoulder, elbow, wrist, foot; back: hip, knee, hock, ball"""
    fa,fb,fc,fd=J['f']; ha,hb,hc,hd=J['h']; r=R
    s.both('cap','fA',fa,fb,r[0],r[1],k=.035); s.both('cap','fB',fb,fc,r[1]*.95,r[2],k=.012); s.both('cap','fC',fc,fd,r[2],r[2]*.95,k=.01)
    s.both('cap','hA',ha,hb,r[3],r[4],k=.04); s.both('cap','hB',hb,hc,r[4]*.9,r[5],k=.014); s.both('cap','hC',hc,hd,r[5]*.95,r[5]*.95,k=.008)
    for b,c in(('fC',fd),('hD',hd)):
        s.both('ell',b,A(c)+[0,-c[1]+toe*.62,toe*.45],(toe*.92,toe*.62,toe*1.15),k=.012)
        for i,x in enumerate((-.62,-.22,.22,.62)): s.both('ell',b,A(c)+[x*toe,-c[1]+toe*.5,toe*(1.35-abs(x)*.55)],(toe*.31,toe*.46,toe*.46),k=.005)
def bones(J):
    P={'hips':J['hips'],'spine':J['spine'],'chest':J['chest'],'neck':J['neck'],'head':J['head'],'jaw':J['jaw'],'earL':J['ear'],'earR':A(J['ear'])*[-1,1,1]}
    for i,t in enumerate(J['tail'][:4]): P[f'tail{i+1}']=t
    for k,b in(('f',('fA','fB','fC')),('h',('hA','hB','hC','hD'))):
        for n,q in zip(b,J[k]): P[n+'L']=q; P[n+'R']=A(q,float)*[-1,1,1]
    return [(b,QP[b],[float(x) for x in P[b]]) for b in QB]
def tailp(s,T,r0,r1,k=.012):
    for i in range(len(T)-1): a=i/(len(T)-1); b=(i+1)/(len(T)-1); s.cap(f'tail{min(4,i+1)}',T[i],T[i+1],r0+(r1-r0)*a,r0+(r1-r0)*b,k)
def cat():
    J={'hips':(0,.232,-.155),'spine':(0,.228,-.03),'chest':(0,.222,.09),'neck':(0,.248,.155),'head':(0,.296,.205),'jaw':(0,.283,.235),'ear':(.029,.345,.215),'tail':[(0,.25,-.205),(0,.236,-.275),(0,.246,-.345),(0,.30,-.39),(0,.36,-.395)],
     'f':[(.04,.215,.115),(.045,.132,.085),(.041,.05,.1),(.041,.02,.113)],'h':[(.04,.222,-.15),(.054,.142,-.09),(.046,.078,-.185),(.046,.02,-.168)]}
    s=S(); s.cap('hips',J['hips'],J['spine'],.058,.054,sc=(.88,1.04,1)); s.cap('spine',J['spine'],(0,.22,.03),.055,.06,k=.03,sc=(.92,1.06,1)); s.cap('chest',(0,.215,.03),(0,.215,.115),.063,.054,k=.03,sc=(.86,1.08,1)); s.cap('spine',(0,.195,-.06),(0,.185,.05),.036,.046,k=.04); s.cap('neck',(0,.235,.115),(0,.288,.195),.048,.04,k=.035)
    legs(s,J,(.036,.0185,.0125,.05,.025,.0115),.0195); tailp(s,J['tail'],.0135,.0085)
    s.ell('head',(0,.302,.222),(.047,.042,.046),k=.02); s.both('ell','head',(.021,.29,.245),(.0225,.0195,.022),k=.014); s.both('ell','head',(.0095,.284,.2655),(.0125,.0095,.0115),k=.007); s.ell('head',(0,.299,.262),(.0088,.0135,.0145),k=.009); s.ell('jaw',(0,.2735,.256),(.0105,.0065,.0125),k=.008); s.ell('head',(0,.327,.236),(.03,.017,.02),k=.018)
    for t,x in(('L',1),('R',-1)): s.fn('ear'+t,ear((x*.0275,.328,.213),.04,.0205,.0042,ry(x*.42)@rz(-x*.32)@rx(-.12)),(x*.03-.04,.32,.17),(x*.03+.04,.39,.25),k=.009)
    s.sub=[(lambda P,x=x:_ell(P-A([x*.0205,.3045,.2645]),A([.0115,.0098,.012])),.006) for x in(1,-1)]
    V,F=mesh(s,.0034,7600); W=s.weights(V,QB); c=A([lin('#C97A3A')]*len(V)); y=V[:,1]; z=V[:,2]; x=abs(V[:,0]); L=np.full(len(V),1.)
    st=np.sin(z*175+noise(V,30)*4.5+y*22)*.5+.5; st=ss(.45,.72,st)*ss(.17,.22,y)*(z<.19); hd=(z>.2)&(y>.262); fst=ss(.5,.75,np.sin(x*420+1.2)*.5+.5)*ss(.312,.322,y)*hd; lg=(y<.16); ls=ss(.4,.7,np.sin(y*230+noise(V,40)*3)*.5+.5)*lg*ss(.03,.05,y); tl=(z<-.21); ts=ss(.4,.65,np.sin((z*150-y*110)+noise(V,30)*2)*.5+.5)*tl
    k=np.maximum.reduce([st*.85,fst*.9,ls*.7,ts*.9]); c=c*(1-k[:,None]*.62); wh=np.maximum.reduce([ss(.185,.165,y)*(abs(z)<.12)*(x<.045),ss(.045,.026,y),ss(.293,.284,y)*ss(.238,.25,z)*(y>.26),ss(.235,.205,y)*ss(.115,.14,z)*(x<.03)]); c=c*(1-wh[:,None])+lin('#EFE3D2')*wh[:,None]; ei=W[:,QB.index('earL')]+W[:,QB.index('earR')]; n=(ei>.6)&(z>.215); c[n]=c[n]*.35+lin('#D89A8C')*.65; c*=(.88+.24*noise(V,60,3))[:,None]
    L=np.where(ei>.5,.25,L); L=np.where(hd&(z>.255),.2,np.where(hd,.5,L)); L=np.where(y<.05,.3,np.where(lg,.5,L)); L=np.where(tl,1.1,L); P=[('Fur',V,F,W,np.c_[c,L/1.3])]
    for x_ in(1,-1): v,f=sphere((x_*.0202,.3042,.2562),.0098); P.append(('PetEye',v,f,one(len(v),QB,'head'),None))
    v,f=sphere((0,.2945,.2775),.0052,12,8,(1.15,.8,.7)); P.append(('Nose',v,f,one(len(v),QB,'head'),np.tile([*lin('#C77F74'),0],(len(v),1))))
    w=[((x_*.012,.283+j*.0028,.272-j*.001),(x_*(.062+j*.004),.276+j*.013,.262-j*.004),.00033) for x_ in(1,-1) for j in range(4)]+[((x_*.018,.318,.262),(x_*.03,.347,.264),.0003) for x_ in(1,-1)]; v,f=whisk(w); P.append(('Whisker',v,f,one(len(v),QB,'head'),None))
    v,f=ring((0,.2615,.166),.047,.046,.0042,rx(.98),flat=1.7); P.append(('Collar',v,f,one(len(v),QB,'neck'),None)); v,f=sphere((0,.219,.1935),.0085,12,8); P.append(('Bell',v,f,one(len(v),QB,'neck'),None)); build('cat',bones(J),P)
def dog():
    J={'hips':(0,.395,-.2),'spine':(0,.392,-.03),'chest':(0,.38,.13),'neck':(0,.43,.215),'head':(0,.515,.275),'jaw':(0,.49,.32),'ear':(.05,.552,.268),'tail':[(0,.415,-.265),(0,.45,-.325),(0,.505,-.365),(0,.565,-.37),(0,.615,-.345)],
     'f':[(.066,.36,.155),(.07,.235,.115),(.066,.095,.135),(.066,.032,.15)],'h':[(.062,.375,-.2),(.08,.245,-.125),(.07,.135,-.255),(.07,.034,-.232)]}
    s=S(); s.cap('hips',J['hips'],J['spine'],.082,.082,sc=(.9,1.05,1),k=.03); s.cap('spine',J['spine'],(0,.375,.06),.084,.098,k=.05,sc=(.9,1.05,1)); s.cap('chest',(0,.36,.06),(0,.355,.155),.105,.088,k=.05,sc=(.82,1.12,1)); s.cap('spine',(0,.345,-.08),(0,.31,.08),.052,.07,k=.06); s.cap('neck',(0,.405,.16),(0,.495,.255),.075,.06,k=.05)
    legs(s,J,(.056,.031,.022,.074,.038,.019),.034); tailp(s,J['tail'],.02,.012,k=.02)
    s.ell('head',(0,.53,.285),(.066,.058,.068),k=.03); s.cap('head',(0,.508,.325),(0,.5,.39),.038,.026,k=.025,sc=(1.05,.95,1)); s.both('ell','head',(.0165,.49,.378),(.017,.019,.032),k=.014); s.ell('jaw',(0,.474,.362),(.0205,.012,.036),k=.01); s.both('ell','head',(.026,.555,.318),(.022,.012,.016),k=.02)
    for t,x in(('L',1),('R',-1)):
        def flop(P,x=x):
            a=A([x*.058,.56,.268]); b=A([x*.098,.525,.272]); c_=A([x*.095,.445,.29]); M=ry(x*.12)
            def seg(P,a,b,r0,r1): q=(P-a); d=b-a; t=clip(q@d/(d@d),0,1); u=q-t[:,None]*d; return np.sqrt((u[:,0]*3.0)**2+(u[:,1]*1.2)**2+u[:,2]**2)-(r0+(r1-r0)*t)
            e,g=seg(P,a,b,.026,.034),seg(P,b,c_,.036,.024); h=clip(.5+.5*(e-g)/.02,0,1); return (e*(1-h)+g*h-.02*h*(1-h))*.4
        s.fn('ear'+t,flop,(x*.09-.06,.40,.2),(x*.09+.06,.6,.34),k=.01)
    s.sub=[(lambda P,x=x:_ell(P-A([x*.0315,.532,.345]),A([.0125,.0105,.013])),.008) for x in(1,-1)]
    V,F=mesh(s,.0056,8200); W=s.weights(V,QB,.02); y=V[:,1]; z=V[:,2]; x=abs(V[:,0]); cr=lin('#E2C39A'); br=lin('#7A4A26'); c=A([cr]*len(V)); ei=W[:,QB.index('earL')]+W[:,QB.index('earR')]; n=noise(V,9,2)*.6+noise(V,20,5)*.4; sad=ss(.5,.62,n+ (y-.38)*1.6)*(z<.1)*(y>.3); k=np.maximum(sad,ss(.35,.6,ei)); k=np.maximum(k,ss(.03,.045,x)*ss(.515,.53,y)*(z>.27)*(z<.345)*.75); c=c*(1-k[:,None])+br*k[:,None]; wh=np.maximum.reduce([ss(.13,.07,y),ss(.33,.29,y)*(x<.06),ss(.505,.49,y)*ss(.32,.345,z)*(y>.45),ss(.012,.004,x-.004)*(z>.29)*(y>.5)*.8,ss(.42,.36,y)*ss(.17,.2,z)*(x<.05)]); c=c*(1-wh[:,None])+lin('#F3EADB')*wh[:,None]; c*=(.86+.26*noise(V,40,3))[:,None]
    L=np.full(len(V),1.); L=np.where(ei>.5,.7,L); L=np.where((z>.34)&(y>.45),.18,np.where((z>.23)&(y>.47)&(ei<.5),.45,L)); L=np.where(y<.06,.3,np.where(y<.24,.55,L)); L=np.where(z<-.28,1.2,L); P=[('Fur',V,F,W,np.c_[c,L/1.3])]
    for x_ in(1,-1): v,f=sphere((x_*.0308,.5315,.3365),.0112); P.append(('PetEye',v,f,one(len(v),QB,'head'),None))
    v,f=sphere((0,.5115,.4155),.0125,16,10,(1.2,.85,.8)); P.append(('Nose',v,f,one(len(v),QB,'head'),np.tile([*lin('#2A2322'),0],(len(v),1)))); v,f=ring((0,.44,.2),.0765,.075,.0065,rx(.85),flat=2.0); P.append(('Collar',v,f,one(len(v),QB,'neck'),None)); v,f=sphere((0,.384,.262),.0135,14,8,(1,1,.25)); P.append(('Bell',v,f,one(len(v),QB,'neck'),None)); build('dog',bones(J),P)
def bunny():
    J={'hips':(0,.125,-.085),'spine':(0,.14,-.02),'chest':(0,.12,.06),'neck':(0,.142,.098),'head':(0,.178,.125),'jaw':(0,.166,.152),'ear':(.016,.212,.108),'tail':[(0,.105,-.155),(0,.112,-.172),(0,.118,-.185),(0,.122,-.195),(0,.125,-.2)],
     'f':[(.03,.105,.085),(.033,.062,.065),(.028,.025,.085),(.028,.014,.098)],'h':[(.04,.115,-.075),(.06,.072,-.005),(.056,.022,-.105),(.056,.014,-.03)]}
    s=S(); s.ell('hips',(0,.112,-.075),(.064,.075,.075),k=.03); s.ell('spine',(0,.125,-.01),(.058,.066,.075),k=.04); s.ell('chest',(0,.105,.055),(.048,.056,.05),k=.04); s.cap('neck',(0,.125,.075),(0,.165,.112),.038,.03,k=.03)
    s.both('cap','fA',J['f'][0],J['f'][1],.022,.014,k=.02); s.both('cap','fB',J['f'][1],J['f'][2],.0135,.0105,k=.01); s.both('ell','fC',(.028,.011,.1),(.0115,.0105,.02),k=.008); s.both('ell','hA',(.05,.085,-.045),(.028,.05,.052),k=.025); s.both('cap','hB',J['h'][1],J['h'][2],.022,.0135,k=.02); s.both('cap','hC',J['h'][2],(.056,.014,-.03),.0145,.0135,k=.012); s.both('ell','hD',(.056,.012,-.015),(.0145,.0115,.026),k=.01)
    s.ell('tail1',(0,.108,-.158),(.0225,.0235,.02),k=.01); s.ell('head',(0,.18,.133),(.031,.032,.04),k=.02); s.ell('head',(0,.169,.163),(.0195,.0195,.02),k=.015); s.both('ell','head',(.008,.1645,.177),(.0098,.0085,.0095),k=.006); s.ell('jaw',(0,.1555,.166),(.0085,.006,.0105),k=.007)
    for t,x in(('L',1),('R',-1)):
        def er(P,x=x):
            q=(P-A([x*.0125,.203,.112]))@(rz(-x*.17)@rx(-.3)); h=.105; t_=clip(q[:,1]/h,0,1); wd=.0165*np.sin(np.pi*clip(.12+t_*.86,0,1))**.7; z=q[:,2]+13*q[:,0]**2; dx=np.maximum(abs(q[:,0])-wd,0); dy=np.maximum(np.maximum(-q[:,1]-.01,q[:,1]-h),0); return (np.sqrt(dx**2+dy**2+z**2)-.0034)*.9
        s.fn('ear'+t,er,(x*.03-.05,.19,.05),(x*.03+.05,.325,.15),k=.008)
    s.sub=[(lambda P,x=x:_ell(P-A([x*.0275,.186,.1475]),A([.0075,.0085,.0085])),.005) for x in(1,-1)]
    V,F=mesh(s,.0027,7000); W=s.weights(V,QB,.009); y=V[:,1]; z=V[:,2]; c=A([lin('#EDE7DC')]*len(V)); ei=W[:,QB.index('earL')]+W[:,QB.index('earR')]; q=ss(.45,.62,noise(V,16,4)+(-z)*1.2)*(z<.04); c=c*(1-q[:,None])+lin('#A98B6A')*q[:,None]; n=(ei>.6); g=n&(z> .112-(y-.203)*.31+.001); c[n]=lin('#B89A7A'); c[g]=lin('#E0A79B'); c*=(.88+.22*noise(V,70,3))[:,None]; L=np.full(len(V),1.); L=np.where(ei>.5,.22,L); L=np.where((z>.15)&(y>.14),.35,L); L=np.where(y<.03,.45,L); L=np.where(z<-.14,1.3,L); P=[('Fur',V,F,W,np.c_[c,L/1.3])]
    for x_ in(1,-1): v,f=sphere((x_*.0245,.1858,.1475),.0082); P.append(('PetEye',v,f,one(len(v),QB,'head'),None))
    v,f=sphere((0,.172,.1822),.0038,10,8,(1.2,.8,.7)); P.append(('Nose',v,f,one(len(v),QB,'head'),np.tile([*lin('#D99A92'),0],(len(v),1)))); w=[((x_*.009,.164+j*.002,.182),(x_*(.045+j*.003),.158+j*.01,.176),.0003) for x_ in(1,-1) for j in range(4)]; v,f=whisk(w); P.append(('Whisker',v,f,one(len(v),QB,'head'),None)); build('bunny',bones(J),P)
def turtle():
    J={'hips':(0,.075,-.06),'spine':(0,.08,0),'chest':(0,.075,.06),'neck':(0,.062,.105),'head':(0,.082,.165),'jaw':(0,.074,.185),'ear':(.01,.09,.16),'tail':[(0,.045,-.125),(0,.038,-.145),(0,.032,-.16),(0,.028,-.172),(0,.026,-.18)],
     'f':[(.065,.055,.075),(.1,.045,.095),(.112,.022,.11),(.115,.012,.12)],'h':[(.06,.05,-.075),(.09,.042,-.1),(.1,.022,-.112),(.102,.012,-.1)]}
    s=S(); s.both('cap','fA',J['f'][0],J['f'][1],.026,.022,k=.012); s.both('cap','fB',J['f'][1],J['f'][2],.022,.0195,k=.01); s.both('ell','fC',(.116,.0125,.118),(.0205,.0125,.021),k=.01); s.both('cap','hA',J['h'][0],J['h'][1],.027,.022,k=.012); s.both('cap','hB',J['h'][1],J['h'][2],.021,.0185,k=.01); s.both('ell','hD',(.104,.012,-.103),(.0195,.012,.02),k=.01)
    for b,z in(('fC',.139),('hD',-.084)): [s.both('ell',b,(.104+i*.012 if b=='fC' else .093+i*.0105,.0075,z-abs(i-1)*.004),(.0036,.005,.0075),k=.003) for i in range(3)]
    s.cap('neck',(0,.058,.07),(0,.072,.145),.025,.018,k=.015); s.ell('head',(0,.082,.165),(.0225,.02,.03),k=.012); s.ell('head',(0,.083,.188),(.0125,.0125,.0135),k=.009); s.ell('jaw',(0,.071,.18),(.0125,.0055,.0165),k=.004); tailp(s,J['tail'],.013,.004,k=.008); s.ell('spine',(0,.055,0),(.09,.03,.115),k=.01)
    V,F=mesh(s,.0033,5200); W=s.weights(V,QB,.012); c=A([lin('#6E7A48')]*len(V)); st=ss(.55,.7,np.sin(V[:,0]*330+V[:,1]*90)*.5+.5)*(V[:,2]>.09); c=c*(1-st[:,None]*.7)+lin('#D8B848')*st[:,None]*.7; c[V[:,1]<.04]*=.8; c*=(.8+.4*noise(V,60,2))[:,None]; P=[('Scale',V,F,W,np.c_[c,np.zeros(len(V))])]
    th=S(); up=lambda P:np.maximum(_ell(P-A([0,.05,0]),A([.112,.092,.142])),.05-P[:,1]); rim=lambda P:_ell(P-A([0,.052,0]),A([.127,.0125,.158])); pl=lambda P:np.maximum(_ell(P-A([0,.05,0]),A([.105,.026,.132])),P[:,1]-.05); th.fn('spine',up,(-.13,.04,-.16),(.13,.15,.16),k=.01); th.fn('spine',rim,(-.13,.03,-.17),(.13,.07,.17),k=.014); th.fn('spine',pl,(-.11,.02,-.14),(.11,.06,.14),k=.006)
    v,f=mesh(th,.0036,9000,2)                             # scutes: raised plates with growth rings, grooves between
    ctr=[(0,z) for z in(-.105,-.052,0,.052,.105)]+[(x*.066,z) for x in(1,-1) for z in(-.078,-.026,.028,.078)]+[(np.sin(a)*.121,np.cos(a)*.15) for a in np.arange(22)/22*2*np.pi+.14]; ctr=A(ctr); up_=v[:,1]>.048; d=np.linalg.norm(v[:,None,[0,2]]-ctr[None],axis=2); o=np.sort(d,1); i=np.argmin(d,1); gap=o[:,1]-o[:,0]; g=ss(0,.0075,gap); nm=np.stack([v[:,0]/.112**2,(v[:,1]-.05)/.092**2,v[:,2]/.142**2],1); nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9; bump=np.where(up_,-.0042*(1-g)+.0035*ss(.03,0,o[:,0])+.0007*np.sin(o[:,0]*900)*g,0); v=v+nm*bump[:,None]
    c=lin('#5A4526')*(1-g[:,None])*.45+g[:,None]*(lin('#4F4A24')*(1-ss(.028,.004,o[:,0]))[:,None]+lin('#B58A3C')*ss(.028,.004,o[:,0])[:,None]); c=np.where(up_[:,None],c,lin('#C9AE6B')); c=c*(.75+.5*noise(v,45,6))[:,None]; P.append(('Shell',v,f,one(len(v),QB,'spine'),np.c_[c,np.zeros(len(v))]))
    for x_ in(1,-1): q,f=sphere((x_*.0172,.0865,.1795),.0048); P.append(('PetEye',q,f,one(len(q),QB,'head'),None))
    build('turtle',bones(J),P)
BB=[('hips',None,(0,.1,0)),('chest','hips',(0,.13,.005)),('head','chest',(0,.185,.012)),('jaw','head',(0,.187,.04)),('wingL','chest',(.032,.155,0)),('wingR','chest',(-.032,.155,0)),('tail','hips',(0,.075,-.02)),('footL','hips',(.013,.05,.012)),('footR','hips',(-.013,.05,.012))]
def feathers(rows,mat,bone,col):
    """overlapping feather blades: (root, tip direction, face normal, length, width)"""
    V=[];F=[];C=[];U=[]
    for r,d,n,l,w,c in rows:
        r,d,n=A(r,float),A(d,float),A(n,float); d/=np.linalg.norm(d); x=np.cross(d,n); x/=np.linalg.norm(x); n=np.cross(x,d); b=len(V)
        for i,t in enumerate((0,.25,.55,.82,1)):
            ww=w*(.45+.55*ss(0,.3,t))*(1-ss(.72,1.02,t)*.93)
            for k in(-1,0,1): V.append(r+d*l*t+x*k*ww+n*(.0009*(1-abs(k))*6*w/.01*.2-.05*l*t*t)); C.append([*(A(c)*(.72+.28*(k!=0))*(.85+.3*t)),0])
        for i in range(4):
            for k in(0,1): a=b+i*3+k; F+=[[a,a+1,a+4],[a,a+4,a+3]]
    return V,F,C
def parrot():
    s=S(); s.cap('hips',(0,.08,-.005),(0,.125,.004),.026,.031,k=.02); s.cap('chest',(0,.12,.006),(0,.155,.008),.031,.024,k=.02); s.cap('chest',(0,.15,.008),(0,.18,.012),.022,.02,k=.015); s.ell('head',(0,.192,.014),(.0215,.021,.0245),k=.012); s.both('cap','foot',(.013,.068,.004),(.013,.04,.012),.009,.0045,k=.008)
    BN=[b[0] for b in BB]; V,F=mesh(s,.0024,3600); W=s.weights(V,BN,.008); y=V[:,1]; z=V[:,2]; red=lin('#C21F2B'); c=A([red]*len(V)); fc=ss(.024,.03,z)*ss(.18,.186,y)*(abs(V[:,0])>.006); c=c*(1-fc[:,None])+lin('#EFE6DC')*fc[:,None]; c[y<.05]=lin('#4A4340'); c*=(.8+.4*noise(V,120,2))[:,None]; P=[('Feather',V,F,W,np.c_[c,np.zeros(len(V))])]
    bk=S(); bk.cap('head',(0,.196,.034),(0,.188,.052),.0095,.0052,k=.004); bk.cap('head',(0,.188,.052),(0,.176,.0535),.0052,.0012,k=.006); v,f=mesh(bk,.0011,900); P.append(('Beak',v,f,one(len(v),BN,'head'),np.tile([*lin('#D9CDB4'),0],(len(v),1)))); j=S(); j.cap('jaw',(0,.183,.034),(0,.178,.046),.0062,.003,k=.004); v,f=mesh(j,.0011,400); P.append(('Beak',v,f,one(len(v),BN,'jaw'),np.tile([*lin('#2B2624'),0],(len(v),1))))
    blue,yel,grn=lin('#1E4FB0'),lin('#E9B21E'),lin('#2E8A4A')
    for t,x in(('wingL',1),('wingR',-1)):
        R=[]; 
        for r,(n,l,w,y0,c) in enumerate(((7,.105,.0085,.112,blue),(8,.07,.008,.128,blue*.9+grn*.2),(8,.045,.0075,.142,yel),(7,.032,.007,.154,red))):
            for i in range(n): u=i/(n-1); R.append(((x*(.0315+.0025*(3-r)*0+.0012*(4-r)-.004*abs(u-.5)),y0-.004*u,.026-.05*u),(x*-.04,-1,-.22-.34*u),(x*1,.05,.12-.3*u),l*(1-.18*abs(u-.7)),w,c))
        v,f,c=feathers(R,'',t,0); P.append(('Feather',A(v),A(f),one(len(v),BN,t),A(c)))
    R=[((x*.006*i,.078,-.024-.002*i),(x*.05*i,-1,-.42),(0,.3,-1),.15-.018*i,.0075,(red if i<2 else blue)) for x in(1,-1) for i in(0,1,2,3)]; v,f,c=feathers(R,'','tail',0); P.append(('Feather',A(v),A(f),one(len(v),BN,'tail'),A(c)))
    R=[]; g=np.random.default_rng(2)
    for i in range(210): a=g.uniform(0,2*np.pi); h=g.uniform(.085,.178); r=np.interp(h,[.08,.1,.13,.155,.18],[.026,.029,.032,.027,.0215]); R.append(((np.sin(a)*r*.99,h,np.cos(a)*r+.004),(np.sin(a)*.25,-1,np.cos(a)*.25),(np.sin(a),.2,np.cos(a)),.017,.0055,red*g.uniform(.8,1.15)))
    v,f,c=feathers(R,'','chest',0); v=A(v); P.append(('Feather',v,A(f),s.weights(v,BN,.02),A(c)))
    for x_ in(1,-1): q,f=sphere((x_*.0178,.197,.0225),.0043); P.append(('PetEye',q,f,one(len(q),BN,'head'),None))
    build('parrot',BB,P)
def fish(name,body,fin,stripe,deep):
    B=[('hips',None,(0,0,0)),('head','hips',(0,0,.015)),('t1','hips',(0,0,-.012)),('t2','t1',(0,0,-.03)),('finL','hips',(.008,-.004,.012)),('finR','hips',(-.008,-.004,.012))]; BN=[b[0] for b in B]; s=S(); s.fn('hips',lambda P:_ell(P-A([0,0,.004]),A([.0105,.0165*deep,.034])),(-.02,-.03,-.04),(.02,.03,.045),k=.006); s.cap('t1',(0,0,-.018),(0,0,-.036),.0085,.0036,k=.012,sc=(.6,1.2,1)); V,F=mesh(s,.0013,2200); w=np.zeros((len(V),6)); z=V[:,2]; a=ss(.0,-.018,z); b=ss(-.02,-.036,z); w[:,0]=1-a; w[:,2]=a*(1-b); w[:,3]=a*b; h=ss(.008,.02,z); w[:,1]=w[:,0]*h; w[:,0]*=1-h
    c=A([lin(body)]*len(V)); c=c*(1-ss(.004,-.012,V[:,1])[:,None]*.6)+lin('#F4EBDD')*ss(.004,-.012,V[:,1])[:,None]*.6
    if stripe: st=np.maximum.reduce([ss(.0045,.003,abs(z-q)) for q in(.017,-.002,-.022)]); c=c*(1-st[:,None])+lin(stripe)*st[:,None]
    P=[('FishScale',V,F,w,np.c_[c,np.zeros(len(V))])]
    def fan(o,a0,a1,l,bone,plane,n=9,wv=.0012):
        V=[];F=[];C=[]
        for i in range(n):
            t=i/(n-1); a=a0+(a1-a0)*t; L=l*(1-.35*np.sin(t*np.pi)*(bone=='t2'))
            for q in(0,.5,1): d=A([0,np.sin(a),np.cos(a)]) if plane=='v' else A([np.cos(a)*np.sign(o[0]),np.sin(a)*.5-.25,-abs(np.cos(a))*.6]); p=A(o,float)+d*L*q; p[0]+=wv*q*np.sin(i*2.2)*(plane=='v'); V.append(p); C.append([*(lin(fin)*(1.1-.35*q)),0])
        for i in range(n-1):
            for q in(0,1): a=i*3+q; F+=[[a,a+1,a+4],[a,a+4,a+3]]
        P.append(('Fin',A(V),A(F),one(len(V),BN,bone),A(C)))
    fan((0,0,-.034),np.pi-1.05,np.pi+1.05,.024,'t2','v',13); fan((0,.012*deep,.006),np.pi-1.45,np.pi-.35,.017,'hips','v'); fan((0,-.011*deep,-.006),np.pi+.35,np.pi+1.35,.012,'t1','v'); fan((.0095,-.004,.014),-.9,.6,.013,'finL','h'); fan((-.0095,-.004,.014),-.9,.6,.013,'finR','h')
    for x_ in(1,-1): q,f=sphere((x_*.0074,.0035,.0265),.0028,12,8); P.append(('PetEye',q,f,one(len(q),BN,'head'),None))
    build(name,B,P)
A_={'cat':cat,'dog':dog,'bunny':bunny,'turtle':turtle,'parrot':parrot,'fish1':lambda:fish('fish1','#E8711C','#F08A3C',None,1.05),'fish2':lambda:fish('fish2','#F07A1E','#E8782A','#F6F0E6',.95),'fish3':lambda:fish('fish3','#2A6FD0','#F2C230',None,1.25)}
for n in sys.argv[1:] or A_: A_[n]()
