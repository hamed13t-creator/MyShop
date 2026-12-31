"""MyShop v51 kawaii animals: plush shapes: a big round head, short fat legs, large shiny eyes, a small mouth, pink cheeks."""
import re,os,sys
# ---- sculpting tools
import sys,os,json,numpy as np,bpy
from skimage import measure
OUTD='/tmp/work/glb_wa/'; os.makedirs(OUTD,exist_ok=True)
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
# ---- the animals
_build=build
def build(name,bones,parts):
    _build(name,bones,parts); os.makedirs('/tmp/work/npz',exist_ok=True); mats=list(dict.fromkeys(p[0] for p in parts)); n=0; F=[]
    for p in parts: F.append(np.asarray(p[2])+n); n+=len(p[1])
    np.savez('/tmp/work/npz/pet_%s.npz'%name,V=np.concatenate([p[1] for p in parts])[None],F=np.concatenate(F),W=np.concatenate([p[3] for p in parts]),C=np.concatenate([np.asarray(p[4])[:,:3] for p in parts]),mi=np.concatenate([[mats.index(p[0])]*len(p[1]) for p in parts]),mats=mats,bones=json.dumps([[b,[x[0] for x in bones].index(q) if q else -1,[round(float(v),5) for v in o]] for b,q,o in bones]))
def tube(pts,r,n=7,m=8):
    P=[A(p,float) for p in pts]; k=len(P); V=[];F=[]
    for i,p in enumerate(P):
        T=P[min(i+1,k-1)]-P[max(i-1,0)]; T=T/np.linalg.norm(T); u=np.cross(T,[0,0,1.]); u/=np.linalg.norm(u)+1e-9; w=np.cross(T,u); q=r*(.35 if i in(0,k-1) else 1)
        V+=[p+q*(np.cos(a)*u+np.sin(a)*w) for a in np.arange(m)/m*2*np.pi]
    for i in range(k-1):
        for j in range(m): a=i*m+j; b=i*m+(j+1)%m; F+=[[a,b,b+m],[a,b+m,a+m]]
    return A(V),A(F)
def pet(name,k,hd,ears,tail,col,coll,bell,mz=(.030,.022,.018),body=1.,feet=.026,eye=(.44,-.10,.021,.027),tr=(.02,.016),nose='#5A2F35',step=.0036,chk='#FF9AA0'):
    """k: size, hd: half width, height, depth of the head; ears(s,c,hd): adds them; col(V,x,y,z,ei,h): colours, h = position in the head (-1..1)"""
    m=lambda *v:tuple(A(v)*k); hy=.300; HC=A([0,hy,.085])*k; hd=A(hd)*k; b=body
    J={'hips':m(0,.140,-.075),'spine':m(0,.145,-.01),'chest':m(0,.145,.045),'neck':m(0,.185,.062),'head':m(0,.215,.075),'jaw':tuple(HC+A([0,-.45*hd[1],.7*hd[2]])),'ear':tuple(HC+A([.5*hd[0],.75*hd[1],0])),'tail':[tuple(A(t)*k) for t in tail],
     'f':[m(.040,.125,.055),m(.043,.082,.046),m(.042,.036,.060),m(.042,.016,.066)],'h':[m(.043,.125,-.072),m(.050,.088,-.045),m(.046,.042,-.082),m(.046,.016,-.070)]}
    s=S(); s.ell('hips',m(0,.135,-.055),m(.066*b,.066*b,.072),k=.03*k); s.ell('chest',m(0,.142,.035),m(.058*b,.066*b,.056),k=.04*k); s.cap('neck',m(0,.165,.045),m(0,.225,.07),.05*k,.05*k,k=.03*k)
    s.both('cap','fA',J['f'][0],J['f'][1],feet*1.05*k,feet*.95*k,k=.02*k); s.both('cap','fB',J['f'][1],J['f'][2],feet*.95*k,feet*.92*k,k=.012*k); s.both('ell','fC',m(.042,.020,.070),(feet*1.05*k,.020*k,feet*1.22*k),k=.012*k)
    s.both('cap','hA',J['h'][0],J['h'][1],.040*k,.032*k,k=.025*k); s.both('cap','hB',J['h'][1],J['h'][2],.028*k,feet*.95*k,k=.015*k); s.both('ell','hD',m(.046,.020,-.062),(feet*1.05*k,.020*k,feet*1.3*k),k=.012*k); s.both('ell','hC',J['h'][2],(feet*.9*k,)*3,k=.01*k)
    s.ell('head',tuple(HC),tuple(hd),k=.018*k); s.both('ell','head',tuple(HC+hd*[.42,-.38,.30]),tuple(hd*[.55,.52,.62]),k=.03*k)                       # round cheeks
    mc=HC+A([0,-.36*hd[1],hd[2]*.90]); s.ell('head',tuple(mc),tuple(A(mz)*k),k=.012*k); T=J['tail']; tailp(s,T,tr[0]*k,tr[1]*k,k=.014*k); ears(s,HC,hd,k)
    V,F=mesh(s,step*k,9000); W=s.weights(V,QB,.012*k); ei=W[:,QB.index('earL')]+W[:,QB.index('earR')]; h=(V-HC)/hd; q=V/k; c=col(q,abs(q[:,0]),q[:,1],q[:,2],ei,h); ck=np.exp(-(((abs(h[:,0])-.66)/.17)**2+((h[:,1]+.36)/.11)**2)*1.1)*(h[:,2]>.2)*.75; c=c*(1-ck[:,None])+lin(chk)*ck[:,None]
    P=[('Fur',V,F,W,np.c_[c,np.ones(len(V))])]; hs=lambda x,y:_hit(s,HC+A([x*hd[0],y*hd[1],0]),k)
    for x_ in(1,-1):
        p=hs(x_*eye[0],eye[1]); n=A([x_*eye[0]*.75,.05,1.]); n/=np.linalg.norm(n); v,f=sphere((0,0,0),1.,20,28); R=np.stack([np.cross([0,1,0],n),A([0,1,0]),n],1); R[:,0]/=np.linalg.norm(R[:,0]); R[:,1]=np.cross(R[:,2],R[:,0]); u=v.copy(); v=(v*A([eye[2],eye[3],.0075])*k)@R.T+p+n*.0005*k
        P.append(('PetEye',v,f,one(len(v),QB,'head'),np.c_[u[:,0]*.5*x_*x_+.5,u[:,1]*.5+.5,u[:,2]*.5+.5,np.ones(len(v))]))
    np_=hs(0,-.22); v,f=sphere(tuple(np_+A([0,0,.001])*k),.0085*k,14,18,(1.25,.8,.75)); P.append(('Nose',v,f,one(len(v),QB,'head'),np.tile([*lin(nose),1],(len(v),1))))
    L=[]; 
    for x_ in(1,-1): v,f=tube([hs(x_*a,-.33-d)+A([0,0,.0008])*k for a,d in((0.0,.02),(.05,.095),(.13,.125),(.21,.10),(.26,.04))],.0021*k); P.append(('Line',v,f,one(len(v),QB,'head'),np.tile([*lin('#4A2A2E'),1],(len(v),1))))
    v,f=ring(m(0,.200,.062),.060*k,.058*k,.0075*k,rx(.30),flat=1.3); P.append(('Collar',v,f,one(len(v),QB,'neck'),np.tile([*lin(coll),1],(len(v),1)))); v,f=sphere(m(0,.182,.125),.0125*k,14,18); P.append(('Bell',v,f,one(len(v),QB,'neck'),np.tile([*lin(bell),1],(len(v),1))))
    build(name,bones(J),P)
def _hit(s,p,k):                                     # straight forward from inside the head to its surface
    z=np.linspace(0,.2*k,400); P=np.c_[np.full(400,p[0]),np.full(400,p[1]),p[2]+z]; d=s.field(P); i=int(np.argmax(d>0)); return P[i]
def cone(h,w,th,tilt,back,at,curve=.25,rnd=1.35):
    def f(s,HC,hd,k):
        for t,x in(('L',1),('R',-1)): c=HC+hd*A([x*at[0],at[1],at[2]]); s.fn('ear'+t,ear(c,h*k,w*k,th*k,ry(x*.25)@rz(-x*tilt)@rx(-back),curve),c-.14*k,c+.14*k,k=.012*k)
    return f
def mixc(c,k,h): return c*(1-k[:,None])+lin(h)*k[:,None]
def catc(q,x,y,z,ei,h):
    c=np.tile(lin('#F2A65A'),(len(x),1)); st=ss(.35,.75,np.sin(z*95+.6)*.5+.5)*ss(.15,.19,y)*(z<.02)*(y<.24); f=ss(.4,.8,np.cos(h[:,0]*17)*.5+.5)*ss(.42,.55,h[:,1])*(h[:,2]>-.1)*(abs(h[:,0])<.42)*(ei<.4); t=ss(.4,.7,np.sin(y*120)*.5+.5)*(z<-.135); c=mixc(c,np.maximum.reduce([st,f,t])*.85,'#D9782E')
    w=np.maximum.reduce([ss(.115,.095,y)*(x<.03),ss(.045,.036,y),ss(1.0,.86,((h[:,0])/.55)**2+((h[:,1]+.52)/.42)**2)*(h[:,2]>.3),ss(.19,.17,y)*ss(.05,.07,z)*(x<.035)]); c=mixc(c,w,'#FFF6EA'); return mixc(c,((ei>.55)&(q[:,2]>.085)).astype(float),'#FFB3B0')
def dogc(q,x,y,z,ei,h):
    c=np.tile(lin('#F7DDB4'),(len(x),1)); p=np.maximum(ss(.35,.55,ei),ss(1.1,.9,((abs(h[:,0])-.50)/.40)**2+((h[:,1]+.02)/.50)**2)*(h[:,0]>0)*(h[:,2]>.0)); sd=ss(1.1,.9,((z+.05)/.055)**2+((y-.19)/.045)**2); c=mixc(c,np.maximum(p,sd),'#A9683C'); w=np.maximum.reduce([ss(.045,.036,y),ss(1.05,.88,(h[:,0]/.40)**2+((h[:,1]+.45)/.36)**2)*(h[:,2]>.3),ss(.115,.095,y)*(x<.03)]); return mixc(c,w,'#FFFAF0')
def bunc(q,x,y,z,ei,h):
    c=np.tile(lin('#FFF3EE'),(len(x),1)); w=np.maximum(ss(1.15,.85,(z+.07)**2/.045**2+(y-.19)**2/.04**2),ss(.3,.6,ei)*0); c=mixc(c,w,'#E8C6B4'); return mixc(c,((ei>.6)&(z>.078-(y-.38)*.10)&(x>.0)).astype(float)*ss(.36,.39,y),'#FFB9BE')
def flop(s,HC,hd,k):
    for t,x in(('L',1),('R',-1)):
        a=HC+hd*A([x*.70,.62,-.05]); b=HC+hd*A([x*1.08,.20,.0]); e=HC+hd*A([x*1.06,-.45,.10])
        def f(P,a=a,b=b,e=e):
            def seg(a,b,r0,r1): q=P-a; d=b-a; u=clip(q@d/(d@d),0,1); v=q-u[:,None]*d; return np.sqrt((v[:,0]*2.2)**2+v[:,1]**2+v[:,2]**2)-(r0+(r1-r0)*u)
            p,g=seg(a,b,.026*k,.036*k),seg(b,e,.036*k,.026*k); h=clip(.5+.5*(p-g)/(.02*k),0,1); return (p*(1-h)+g*h-.02*k*h*(1-h))*.5
        s.fn('ear'+t,f,np.minimum(b,e)-.06*k,np.maximum(a,b)+.06*k,k=.008*k)
def bune(s,HC,hd,k):
    for t,x in(('L',1),('R',-1)):
        c=HC+hd*A([x*.34,.74,-.12]); M=rz(-x*.16)@rx(-.16)
        def f(P,c=c,M=M): q=(P-c)@M; h=.150*k; u=clip(q[:,1]/h,0,1); w=.027*k*np.sin(np.pi*clip(.20+u*.74,0,1))**.6; dy=np.maximum(np.maximum(-q[:,1]-.01*k,q[:,1]-h),0); dx=np.maximum(abs(q[:,0])-w,0); return (np.sqrt(dx**2+dy**2+(q[:,2]+5/k*q[:,0]**2)**2)-.0065*k)*.85
        s.fn('ear'+t,f,c+A([-.09,-.03,-.09])*k,c+A([.09,.19,.09])*k,k=.012*k)
def eyes(P,s,at,n,rw,rh,B,bone='head',th=.35,dn=None):  # two big shiny eyes lying on the head
    for x_ in(1,-1):
        p=A(at,float)*A([x_,1,1]); m=A(n,float)*A([x_,1,1]); m/=np.linalg.norm(m); z=np.linspace(-.05,.05,400); Q=p+m*z[:,None]; d=s.field(Q); i=np.nonzero(d<0)[0]; p=Q[i[-1]] if len(i) else p
        v,f=sphere((0,0,0),1.,18,16); X=np.cross([0,1,0],m); X/=np.linalg.norm(X); R=np.stack([X,np.cross(m,X),m],1); u=v.copy(); v=(v*A([rw,rh,rw*th]))@R.T+p; P.append(('PetEye',v,f,one(len(v),B,bone),np.c_[u[:,0]*.5+.5,u[:,1]*.5+.5,u[:,2]*.5+.5,np.ones(len(v))]))
def line(P,s,pts,r,B,bone,col,push=.0006):
    v,f=tube(pts,r); P.append(('Line',v,f,one(len(v),B,bone),np.tile([*lin(col),1],(len(v),1))))
def onto(s,x,y,z0=0.,l=.2):
    z=np.linspace(z0,z0+l,500); d=s.field(np.c_[np.full(500,x),np.full(500,y),z]); i=np.nonzero(d<0)[0]; return A([x,y,z[i[-1]] if len(i) else z0])
def blob(col,n): return np.tile([*lin(col),1],(n,1))
def turtle():
    J={'hips':(0,.075,-.06),'spine':(0,.08,0),'chest':(0,.075,.06),'neck':(0,.070,.095),'head':(0,.100,.140),'jaw':(0,.090,.185),'ear':(.01,.13,.15),'tail':[(0,.045,-.125),(0,.040,-.145),(0,.036,-.16),(0,.034,-.172),(0,.032,-.18)],
     'f':[(.065,.055,.070),(.090,.042,.085),(.096,.024,.095),(.098,.014,.10)],'h':[(.06,.05,-.075),(.085,.040,-.092),(.090,.022,-.098),(.092,.014,-.092)]}
    s=S(); s.both('cap','fA',J['f'][0],J['f'][1],.030,.028,k=.012); s.both('cap','fB',J['f'][1],J['f'][2],.028,.026,k=.01); s.both('ell','fC',(.098,.0165,.100),(.028,.0165,.030),k=.01); s.both('cap','hA',J['h'][0],J['h'][1],.030,.027,k=.012); s.both('cap','hB',J['h'][1],J['h'][2],.026,.024,k=.01); s.both('ell','hD',(.092,.0155,-.092),(.026,.0155,.027),k=.01)
    s.cap('neck',(0,.062,.07),(0,.085,.125),.030,.028,k=.02); s.ell('head',(0,.118,.150),(.062,.056,.056),k=.02); s.both('ell','head',(.030,.100,.166),(.034,.028,.034),k=.02); s.ell('jaw',(0,.090,.175),(.02,.008,.02),k=.01); tailp(s,J['tail'],.015,.006,k=.008); s.ell('spine',(0,.055,0),(.09,.03,.115),k=.01)
    V,F=mesh(s,.0042,4200); W=s.weights(V,QB,.012); c=A([lin('#8FD19A')]*len(V)); ck=np.exp(-(((abs(V[:,0])-.046)/.012)**2+((V[:,1]-.093)/.008)**2)*1.1)*(V[:,2]>.15)*.75; c=c*(1-ck[:,None])+lin('#FF9AA0')*ck[:,None]; c=mixc(c,ss(.05,.036,V[:,1])*.0+ss(.8,1.,np.sin(V[:,0]*140+1)*np.sin(V[:,2]*150))*(V[:,2]<.12)*.5,'#6DB87C'); P=[('Fur',V,F,W,np.c_[c,np.ones(len(V))])]
    th=S(); up=lambda P:np.maximum(_ell(P-A([0,.05,0]),A([.108,.100,.128])),.05-P[:,1]); rim=lambda P:_ell(P-A([0,.054,0]),A([.122,.017,.142])); pl=lambda P:np.maximum(_ell(P-A([0,.05,0]),A([.100,.028,.120])),P[:,1]-.05); th.fn('spine',up,(-.13,.04,-.16),(.13,.16,.16),k=.012); th.fn('spine',rim,(-.13,.03,-.17),(.13,.08,.17),k=.016); th.fn('spine',pl,(-.11,.02,-.14),(.11,.06,.14),k=.006)
    v,f=mesh(th,.0045,5600,3); ctr=A([(0,0)]+[(np.sin(a)*.062,np.cos(a)*.072) for a in np.arange(6)/6*2*np.pi]+[(np.sin(a)*.118,np.cos(a)*.138) for a in np.arange(12)/12*2*np.pi+.26]); u_=v[:,1]>.066; d=np.linalg.norm(v[:,None,[0,2]]-ctr[None],axis=2); o=np.sort(d,1); i=np.argmin(d,1); g=ss(.001,.010,o[:,1]-o[:,0]); v[:,1]+=np.where(u_,-.004*(1-g),0); c=np.where((i==0)[:,None]|((i%2==1)&(i<7))[:,None],lin('#E8955A'),lin('#D67A48')); c=c*g[:,None]+lin('#8A4A2C')*(1-g[:,None]); c=np.where(u_[:,None],c,np.where((v[:,1]>.040)[:,None],lin('#F6D9A2'),lin('#FFEFCB'))); P.append(('Collar',v,f,one(len(v),QB,'spine'),np.c_[c,np.ones(len(v))]))
    eyes(P,s,(.030,.118,.19),(.38,.06,1.),.0155,.0190,QB); [line(P,s,[onto(s,x_*a,.092-b,.12)+A([0,0,.0005]) for a,b in((0,.004),(.005,.0075),(.011,.008),(.017,.003))],.0016,QB,'head','#3F5A44') for x_ in(1,-1)]; build('turtle',bones(J),P)
BB=[('hips',None,(0,.1,0)),('chest','hips',(0,.13,.005)),('head','chest',(0,.160,.010)),('jaw','head',(0,.172,.046)),('wingL','chest',(.040,.145,-.002)),('wingR','chest',(-.040,.145,-.002)),('tail','hips',(0,.082,-.026)),('footL','hips',(.015,.05,.012)),('footR','hips',(-.015,.05,.012))]
def parrot():                                        # a round little bird with a big head
    BN=[b[0] for b in BB]; s=S(); s.ell('hips',(0,.095,.0),(.036,.038,.036),k=.02); s.ell('chest',(0,.128,.008),(.040,.040,.038),k=.02); s.ell('head',(0,.186,.012),(.046,.043,.043),k=.016); s.both('cap','foot',(.015,.066,.006),(.015,.042,.014),.010,.007,k=.008)
    for i,(z,h) in enumerate(((.022,.030),(.010,.036),(-.004,.030))): s.cap('head',(0,.222,z),(0,.222+h,z-.014),.0085,.004,k=.006)
    V,F=mesh(s,.0030,4200); W=s.weights(V,BN,.008); x,y,z=V.T; c=A([lin('#F05A5F')]*len(V)); w=ss(1.1,.9,((abs(x)-.020)/.021)**2+((y-.184)/.026)**2)*(z>.02); c=mixc(c,w,'#FFF4E8'); c=mixc(c,ss(1.1,.9,(x/.030)**2+((y-.115)/.034)**2)*(z>.01),'#FFC24D'); c=mixc(c,ss(.224,.236,y),'#FFC93C'); c=mixc(c,ss(.060,.054,y),'#7A6A66'); ck=np.exp(-(((abs(x)-.032)/.009)**2+((y-.168)/.006)**2)*1.1)*(z>.02)*.8; c=mixc(c,ck,'#FF9AA0'); P=[('Fur',V,F,W,np.c_[c,np.ones(len(V))])]
    bk=S(); bk.cap('head',(0,.182,.046),(0,.176,.066),.0125,.0075,k=.004); bk.cap('head',(0,.176,.066),(0,.166,.066),.0075,.003,k=.006); v,f=mesh(bk,.0016,700); P.append(('Nose',v,f,one(len(v),BN,'head'),blob('#FFB23E',len(v)))); j=S(); j.cap('jaw',(0,.171,.044),(0,.166,.056),.0082,.004,k=.004); v,f=mesh(j,.0016,300); P.append(('Nose',v,f,one(len(v),BN,'jaw'),blob('#E08A2A',len(v))))
    for t,q in(('wingL',1),('wingR',-1)):
        g=S(); g.ell('hips',(q*.043,.118,-.006),(.010,.040,.030),k=.01,rot=rz(q*.14)@rx(.25)); [g.cap('hips',(q*.045,.100,-.012-i*.010),(q*.041,.070-i*.004,-.026-i*.012),.0085,.005,k=.006) for i in range(3)]; v,f=mesh(g,.0026,1200); c=np.where((v[:,1]>.128)[:,None],lin('#F05A5F'),np.where((v[:,1]>.104)[:,None],lin('#FFC93C'),lin('#3F8CFF'))); P.append(('Fur',v,f,one(len(v),BN,t),np.c_[c,np.ones(len(v))]))
    g=S(); [g.cap('hips',(i*.006,.080,-.026),(i*.014,.002+abs(i)*.018,-.060),.009,.007,k=.005) for i in(-1,0,1)]; v,f=mesh(g,.0028,900); c=np.where((abs(v[:,0])<.008)[:,None],lin('#F05A5F'),lin('#3F8CFF')); P.append(('Fur',v,f,one(len(v),BN,'tail'),np.c_[c,np.ones(len(v))])); eyes(P,s,(.0225,.186,.05),(.42,.03,1.),.0125,.0155,BN); build('parrot',BB,P)
def fish(name,body,fin,stripe,deep):
    B=[('hips',None,(0,0,0)),('head','hips',(0,0,.012)),('t1','hips',(0,0,-.016)),('t2','t1',(0,0,-.032)),('finL','hips',(.016,-.006,.010)),('finR','hips',(-.016,-.006,.010))]; BN=[b[0] for b in B]; s=S(); s.fn('hips',lambda P:_ell(P-A([0,0,.006]),A([.0185,.0215*deep,.030])),(-.03,-.04,-.04),(.03,.04,.045),k=.006); s.cap('t1',(0,0,-.018),(0,0,-.034),.010,.0055,k=.012,sc=(.7,1.1,1))
    V,F=mesh(s,.0019,1800); w=np.zeros((len(V),6)); x,y,z=V.T; a=ss(.0,-.018,z); b=ss(-.02,-.036,z); w[:,0]=1-a; w[:,2]=a*(1-b); w[:,3]=a*b; h=ss(.008,.02,z); w[:,1]=w[:,0]*h; w[:,0]*=1-h; c=A([lin(body)]*len(V)); c=mixc(c,ss(-.004,-.014,y)*.8,'#FFF6E8')
    if stripe: st=np.maximum.reduce([ss(.0055,.0040,abs(z-q)) for q in(.012,-.012)]); c=mixc(c,st,stripe)
    ck=np.exp(-(((z-.022)/.0045)**2+((y+.006)/.0032)**2))*(abs(x)>.004)*.8; c=mixc(c,ck,'#FF8F9A'); P=[('Fur',V,F,w,np.c_[c,np.ones(len(V))])]
    def fan(bone,pts,r,q=1.): g=S(); [g.cap('hips',p0,p1,r,r*.7,k=r*.8) for p0,p1 in pts]; v,f=mesh(g,.0016,420); c=np.tile(lin(fin),(len(v),1)); P.append(('Fur',v,f,one(len(v),BN,bone),np.c_[c,np.ones(len(v))]))
    fan('t2',[((0,0,-.034),(0,.020-i*.010 if i!=2 else .0,-.056+abs(i-2)*-.002)) for i in range(5)],.0042); fan('hips',[((0,.017*deep,.010-i*.007),(0,.034*deep-i*.003,.001-i*.009)) for i in range(3)],.0042); fan('hips',[((0,-.017*deep,-.002),(0,-.029*deep,-.012))],.0040); [fan('fin'+t,[((g*.015,-.006,.012),(g*.029,-.012+i*.005,.002-i*.002)) for i in range(2)],.0034) for t,g in(('L',1),('R',-1))]
    eyes(P,s,(.0135,.0045,.024),(1.,.12,.72),.0068,.0082,BN); build(name,B,P)
if __name__=='__main__':
    w=sys.argv[1:] or['cat','dog','bunny','turtle','parrot','fish1','fish2','fish3']
    if 'cat' in w: pet('cat',1.,(.105,.088,.088),cone(.062,.036,.0085,.38,.05,(.56,.66,-.02)),[(0,.150,-.125),(0,.165,-.165),(0,.215,-.185),(0,.265,-.170),(0,.295,-.155)],catc,'#E5484D','#FFC93C',nose='#E8808A')
    if 'dog' in w: pet('dog',1.45,(.100,.088,.086),flop,[(0,.165,-.120),(0,.195,-.140),(0,.225,-.140),(0,.245,-.120),(0,.250,-.100)],dogc,'#3F8CFF','#FFC93C',mz=(.036,.026,.026),nose='#3A2A2C')
    if 'bunny' in w: pet('bunny',.80,(.104,.095,.090),bune,[(0,.140,-.120),(0,.142,-.132),(0,.144,-.142),(0,.145,-.15),(0,.146,-.158)],bunc,'#A98BFF','#FFC93C',mz=(.026,.020,.014),tr=(.030,.028),nose='#F07F8F')
    if 'turtle' in w: turtle()
    if 'parrot' in w: parrot()
    for n,a in{'fish1':('#FF9A4D','#FFC86B',None,1.05),'fish2':('#FFD54A','#FF9F43','#FFFFFF',1.),'fish3':('#5AA8FF','#8FD0FF',None,1.12)}.items():
        if n in w: fish(n,*a)
