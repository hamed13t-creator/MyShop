from kw import *
P={}
def piece(f): P[f.__name__]=f; return f
def tr(a,b,n): return np.linspace(a,b,n)
# ---------------------------------------------------------------- body (never whole: under the clothes there is nothing)
@piece
def body():
    K=Kit('body'); el,az=headgrid(); R,C=len(el),len(az)
    K.grid('Skin',R,C,lambda k:flat3(hp(k,az[None,:],el[:,None])),W(R*C,('head',1)),cap0=True,cap1=True)
    for S,g in(('L',1),('R',-1)):                       # ears
        def ear(k,g=g):
            s=SH[k]; q=s['hh']/.19; a=np.arange(14)/14*2*PI; o=[]
            for r,d in((0.02,.004),(.55,.002),(.8,.012),(1,.010),(.98,.0),(.7,-.012)): o.append(np.stack([np.full(14,g*(s['hw']*.965+d*q)),s['cy']-.20*s['hh']+np.cos(a)*r*.036*q,-.006+np.sin(a)*r*.022*q-d*.8],1))
            return np.concatenate(o)
        K.grid("Skin",6,14,ear,W(84,("head",1)),part=8,flip=(g<0))
    t=tr(.62,1.0,9); n=tr(0,1,6)
    def neck(k,t=t,n=n):
        a=trunkpt(k,t,28,-.0015); y0=a[-1].mean(0); s=SH[k]; q=.036*(.9 if s['kid'] else 1)*s['li']**.5; sx,cx=ringxz(28); b=np.stack([np.stack([sx*q,np.full(28,mix(y0[1],s['B']+.05,u)),cx*q+mix(y0[2],-.012,u)],1) for u in n[1:]]); return flat3(np.concatenate([a,b]))
    w=np.concatenate([trunkw(t,28),W(28*5,('neck',np.repeat(1-ss(.1,.9,n[1:]),28)),('head',np.repeat(ss(.1,.9,n[1:]),28)))]); K.grid('Skin',14,28,neck,w,part=7)
    for S,g in(('L',1),('R',-1)):
        for a,b,p,m in((-.1,1.02,1,10),(.98,2.04,2,10)):
            t=tr(a,b,m); K.grid('Skin',m,16,lambda k,S=S,t=t:flat3(limb(k,armpath(k,S,t),armrad(k,t),t,16)),armw(S,t,16),part=p)
        for a,b,p,m in((.42,.74,4,5),(.72,1.02,5,5),(.98,2.1,5,12)):
            t=tr(a,b,m); K.grid('Skin',m,18,lambda k,S=S,t=t:flat3(limb(k,legpath(k,S,t),legrad(k,t)*A([1,1.06])[None] if False else legrad(k,t),t,18)),legw(S,t,18),part=p)
        def palm(k,S=S,g=g):
            J=JT[k]; q=(.92 if SH[k]['kid'] else 1)*(SH[k]['li']**.4); d=armv(g); z=A([0,0,1.]); n_=np.cross(d,z); u=[(-.012,.0165,.0165),(.004,.018,.017),(.02,.0165,.0235),(.038,.0145,.0265),(.052,.0125,.0245),(.060,.008,.017)]; a=np.arange(16)/16*2*PI
            return np.concatenate([J['hand'+S]+d*x*q+(np.cos(a)[:,None]*n_*ry+np.sin(a)[:,None]*z*rz)*q for x,ry,rz in u])
        K.grid('Skin',6,16,palm,W(96,('hand'+S,1)),part=3,cap0=True,cap1=True)
        for fz,L,b in((.0175,.040,'ix'),(.006,.044,'ix'),(-.006,.042,'fg'),(-.0170,.034,'fg')):
            u=tr(0,1,7)
            def fin(k,S=S,g=g,fz=fz,L=L):
                J=JT[k]; q=(.92 if SH[k]['kid'] else 1)*(SH[k]['li']**.4); d=armv(g); z=A([0,0,1.]); n_=np.cross(d,z); r=np.sqrt(np.clip(1-np.clip((u-.72)/.29,0,1)**2,.02,1))*.0082; a=np.arange(10)/10*2*PI
                return np.concatenate([J['hand'+S]+(d*(.046+L*v)+z*fz*(1+v*.12))*q+(np.cos(a)[:,None]*n_+np.sin(a)[:,None]*z)*r_*q for v,r_ in zip(u,r)])
            w=np.repeat(ss(.42,.62,u),10); K.grid('Skin',7,10,fin,W(70,(b+'A'+S,1-w),(b+'B'+S,w)),part=3,cap1=True)
        def thumb(k,S=S,g=g):
            J=JT[k]; q=(.92 if SH[k]['kid'] else 1)*(SH[k]['li']**.4); d=armv(g); z=A([0,0,1.]); n_=np.cross(d,z); u=tr(0,1,8); r=np.sqrt(np.clip(1-np.clip((u-.72)/.29,0,1)**2,.02,1))*mix(.0115,.0088,u); a=np.arange(10)/10*2*PI; c=curve([J['hand'+S]+(d*.008+z*.012)*q,J['hand'+S]+(d*.026+z*.030)*q,J['hand'+S]+(d*.050+z*.036)*q],8); m=(d*.8-z*.5)
            return np.concatenate([c[i]+(np.cos(a)[:,None]*n_+np.sin(a)[:,None]*(z*.75-d*.6))*r[i]*q for i in range(8)])
        w=np.repeat(ss(.45,.7,tr(0,1,8)),10); K.grid('Skin',8,10,thumb,W(80,('thA'+S,1-w),('thB'+S,w)),part=3,cap0=True,cap1=True)
        shoe(K,'Skin',S,g,(('foot',-.004),),part=6)
    K.export()
# ---------------------------------------------------------------- shoes: rings across the foot from heel to toe
def shoe(K,mat,S,g,what,part=0,sole=None):
    def make(k,off,lo=0.,hi=1.):
        J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); x0=J['foot'+S][0]; u=tr(0,1,14); H=rows([(0,.030),(.12,.050),(.30,.070),(.48,.060),(.70,.046),(.88,.040),(1,.022)],u)[...,0]; w=rows([(0,.018),(.10,.030),(.35,.034),(.68,.043),(.88,.037),(1,.016)],u)[...,0]; z=mix(-.052,.112,u)
        a=np.arange(20)/20*2*PI; o=[]
        for i in range(14):
            sx=np.sign(np.sin(a))*np.abs(np.sin(a))**.8; cy=np.sign(np.cos(a))*np.abs(np.cos(a))**.8; h=H[i]+off; y=.5*h+cy*.5*h+.004; o.append(np.stack([x0+g*.004*u[i]+(sx*(w[i]+off))*q,np.maximum(y,.003)*q,np.full(20,(z[i]+(u[i]-.5)*2*off)*q)],1))
        return np.concatenate(o)
    u=tr(0,1,14)
    for nm,off in what: t=np.repeat(ss(.52,.72,u),20); K.grid(mat,14,20,lambda k,off=off:make(k,off),W(280,('foot'+S,1-t),('toe'+S,t)),part=part,cap0=True,cap1=True)
    if sole:
        m,off,h=sole
        def so(k):
            P=make(k,off).reshape(14,20,3); q=(.82 if SH[k]['kid'] else 1)*(SH[k]['li']**.35); P[...,1]=np.where(P[...,1]>h*q*.5,h*q,.005); return flat3(P)
        t=np.repeat(ss(.52,.72,u),20); K.grid(m,14,20,so,W(280,('foot'+S,1-t),('toe'+S,t)),cap0=True,cap1=True)
def cuff(K,mat,S,a,b,r0,r1,n=4,C=20):
    t=tr(a,b,n); K.grid(mat,n,C,lambda k:flat3(limb(k,legpath(k,S,t),legrad(k,t)+mix(r0,r1,tr(0,1,n)),t,C)),legw(S,t,C))
@piece
def shoe_sneakers():
    K=Kit('shoe_sneakers')
    for S,g in(('L',1),('R',-1)):
        shoe(K,'Shoe',S,g,(('up',.006),),sole=('Sole',.0105,.020)); cuff(K,'Sock',S,1.72,2.0,.004,.006); cuff(K,'Shoe',S,1.90,2.04,.0085,.012,4)
        for j in range(3):
            u=.36+j*.11
            def lace(k,S=S,g=g,u=u): J=JT[k]; q=(.82 if SH[k]['kid'] else 1)*(SH[k]['li']**.35); H=float(rows([(0,.030),(.12,.050),(.30,.070),(.48,.060),(.70,.046),(.88,.040),(1,.022)],A([u]))[0,0]); x=tr(-1,1,8); c=np.stack([J['foot'+S][0]+x*.020*q,(H+.0125-.012*x*x)*q,np.full(8,mix(-.052,.112,u)*q)],1); a=np.arange(6)/6*2*PI; return np.concatenate([p+np.stack([0*a,np.cos(a)*.0036*q,np.sin(a)*.0045*q],1) for p in c])
            K.grid('Sole',8,6,lace,W(48,('foot'+S,1)))
    K.export()
@piece
def shoe_boots():
    K=Kit('shoe_boots')
    for S,g in(('L',1),('R',-1)): shoe(K,'Shoe',S,g,(('up',.0075),),sole=('Sole',.0115,.022)); cuff(K,'Shoe',S,1.42,2.04,.0125,.012,8); cuff(K,'Trim',S,1.40,1.50,.0165,.0165,3)
    K.export()
# ---------------------------------------------------------------- tops
def shell(K,mat,t0,t1,off,n=16,C=44,top=None,flare=0.,fold=0.,wt=None):
    t=tr(t0,t1,n)
    def gen(k):
        P=trunkpt(k,t,C,off); u=ss(.45,0,(t-t0)/(t1-t0)); sx,cx=ringxz(C); a=np.arange(C)/C*2*PI; f=(flare*u)[:,None]+fold*u[:,None]*np.cos(a*7+.6)[None]; P[...,0]+=sx*f; P[...,2]+=cx*f; return flat3(P)
    K.grid(mat,n,C,gen,trunkw(t,C) if wt is None else wt)
def rim(K,mat,t,off,r,C=44,n=8,drop=0.):               # a rounded edge round the trunk (collar, hem)
    def gen(k): c=trunkpt(k,A([t]),C,off)[0]; o=c-c.mean(0); o[:,1]=0; o/=np.linalg.norm(o,axis=1,keepdims=True); a=np.arange(n)/n*2*PI; Q=c[None]+(np.cos(a)[:,None,None]*o[None]+np.sin(a)[:,None,None]*A([0,1.,0]))*r; Q[...,1]-=drop*np.clip(ringxz(C)[1],0,1)[None]**2; return flat3(np.concatenate([Q,Q[:1]]))
    w=np.tile(trunkw(A([t]),C),(n+1,1)); K.grid(mat,n+1,C,gen,w)
def sleeve(K,mat,b,o0,o1,puff=0.,n=None,C=22,cuffm=None,cuffr=.003,a0=-.26):
    n=n or int(8+b*8); t=tr(a0,b,n)
    for S in 'LR':
        def gen(k,S=S): u=(t-a0)/(b-a0); r=armrad(k,t)+mix(o0,o1,u)+puff*np.sin(PI*np.clip(u,0,1))**.8+.004*ss(.3,-.1,t); return flat3(limb(k,armpath(k,S,t),r,t,C))
        K.grid(mat,n,C,gen,armw(S,t,C))
        e=A([b-.055,b-.045,b-.01,b,b,b-.02]); d=A([0,cuffr,cuffr,cuffr*.8,-.004,-.006])
        def ge(k,S=S): return flat3(limb(k,armpath(k,S,e),armrad(k,e)+o1+d,e,C))
        K.grid(cuffm or mat,6,C,ge,armw(S,e,C))
def btn(K,mat,t,off,r=.0065,x=0.,z=1):                 # a small round thing on the chest
    def gen(k): c=trunkpt(k,A([t]),4,off)[0][0]; a=np.arange(10)/10*2*PI; return np.concatenate([c+A([x,0,0])+np.stack([np.cos(a)*r*q,np.sin(a)*r*q,np.full(10,d)],1) for q,d in((1,0),(1,.003),(.6,.0045))])
    K.grid(mat,3,10,gen,np.tile(trunkw(A([t]),1),(30,1)),cap1=True)
def pocket(K,mat,t0,t1,az,off,n=6,m=8,round_=.25):    # a flat patch lying on the trunk
    t=tr(t0,t1,n); a=np.radians(tr(-az,az,m))
    def gen(k):
        y,rx,rz,cz=trunk(k,t,off); o=[]
        for i in range(n): q=1-round_*max(0,(.35-i/(n-1))/.35)**2; o.append(np.stack([np.sin(a*q)*rx[i],np.full(m,y[i]),cz[i]+np.cos(a*q)*rz[i]],1))
        P=np.stack(o); I=P-A([0,0,.006]); ring=np.concatenate([P[0],P[1:-1,-1],P[-1][::-1],P[1:-1,0][::-1]]); return flat3(P)
    K.grid(mat,n,m,gen,trunkw(t,m),closed=False)
@piece
def top_tee():
    K=Kit('top_tee'); shell(K,'Cloth',.10,.965,.010,flare=.014,fold=.002); rim(K,'Trim',.955,.0105,.0052); sleeve(K,'Cloth',.62,.011,.017); K.export()
@piece
def top_hoodie():
    K=Kit('top_hoodie'); shell(K,'Cloth',.13,.965,.018,flare=.004,fold=.001); rim(K,'Trim',.13,.0185,.010); sleeve(K,'Cloth',1.86,.018,.013,puff=.003,cuffm='Trim',cuffr=.002); pocket(K,'Pocket',.17,.42,40,.029,round_=.3)
    def hood(k):                                      # the hood lies on the back
        s=SH[k]; q=s['hh']/.19; o=[]; a=np.arange(30)/30*2*PI; B=s['B']
        for u in tr(0,1,9): r=math.sin(PI*min(1,u*.93+.07))**.6; z=-.012-.045*math.sin(PI*u*.5)*1; o.append(np.stack([np.sin(a)*(.062+.026*r)*q,B-.075+.060*u*q+.012*np.cos(a)*-1*q-ss(.2,1,np.cos(a))*.028*q,z*q+np.cos(a)*(.052+.018*r)*q-.018*q],1))
        return np.concatenate(o)
    K.grid('Cloth',9,30,hood,W(270,('chest',.75),('neck',.25)))
    for g in(1,-1):
        def cord(k,g=g): c=trunkpt(k,A([.90,.84,.76]),36,.022); p=curve([c[i][(g*3)%36]+A([0,0,.003]) for i in range(3)],8); a=np.arange(6)/6*2*PI; return np.concatenate([v+np.stack([np.cos(a)*.003,0*a,np.sin(a)*.003],1) for v in p])
        K.grid('White',8,6,cord,W(48,('chest',1)),cap1=True)
    K.export()
def collar(K,mat='White',h=.022):
    def gen(k): c=trunkpt(k,A([.955]),40,.010)[0]; a=np.arange(40)/40*2*PI; o=c-c.mean(0); o[:,1]=0; o/=np.linalg.norm(o,axis=1,keepdims=True); f=ss(.80,1,np.cos(a)); up=A([0,1.,0]); return np.concatenate([c+o*x+up*y-up*((j>2)*f*.012)[:,None] for j,(x,y) in enumerate(((-.004,-.004),(-.006,h*.7),(-.004,h),(.002,h),(.010,h*.35),(.013,-.006),(.009,-.007)))])
    K.grid(mat,7,40,gen,np.tile(trunkw(A([.955]),40),(7,1)))
@piece
def top_shirt():
    K=Kit('top_shirt'); shell(K,'Cloth',.06,.965,.011,flare=.014,fold=.002); sleeve(K,'Cloth',1.90,.011,.009,puff=.003); collar(K,'Trim'); pocket(K,'Trim',.09,.94,7,.0135,n=14,m=3,round_=0)
    for t in(.18,.32,.46,.60,.74,.86): btn(K,'White',t,.0145,.0048)
    K.export()
@piece
def top_suit():
    K=Kit('top_suit'); shell(K,'White',.40,.962,.008); collar(K,'White',.024)
    t=tr(.04,.955,18); C=44
    def jac(k): P=trunkpt(k,t,C,.017); a=np.arange(C)/C*2*PI; a=np.where(a>PI,a-2*PI,a); op=mix(.02,.62,ss(.40,.97,t)); u=np.linspace(0,1,C); o=[]; y,rx,rz,cz=trunk(k,t,.017); th=np.stack([mix(p,2*PI-p,u) for p in op]); X=np.sign(np.sin(th))*np.abs(np.sin(th))**.86*rx[:,None]; Z=cz[:,None]+np.sign(np.cos(th))*np.abs(np.cos(th))**.86*rz[:,None]; Y=y[:,None]-np.abs(X)*ss(.86,.97,t)[:,None]*.16; return flat3(np.stack([X,Y,Z],2))
    K.grid('Cloth',18,C,jac,trunkw(t,C),closed=False,flip=True)
    for g in(1,-1):                                   # lapels
        def lap(k,g=g): tt=tr(.42,.94,9); y,rx,rz,cz=trunk(k,tt,.0205); op=mix(.02,.62,ss(.40,.97,tt)); o=[]; wd=np.interp(tt,[.42,.74,.80,.94],[.02,.52,.40,.40]); return np.concatenate([np.stack([g*np.sin(op[i]+wd[i]*v)*rx[i],np.full(4,y[i])-abs(np.sin(op[i]+wd[i]*v)*rx[i])*float(ss(.86,.97,tt[i]))*.16,cz[i]+np.cos(op[i]+wd[i]*v)*rz[i]+.001],1) for i in range(9) for v in [tr(0,1,4)]])
        K.grid('Lapel',9,4,lap,trunkw(tr(.42,.94,9),4),closed=False,flip=g>0)
    def tie(k): tt=tr(.90,.36,10); y,rx,rz,cz=trunk(k,tt,.0125); w=np.interp(tr(0,1,10),[0,.10,.12,.85,1],[.017,.014,.012,.026,.003]); return np.concatenate([np.stack([tr(-1,1,5)*w[i],np.full(5,y[i]),cz[i]+rz[i]+.004*(1-tr(-1,1,5)**2)],1) for i in range(10)])
    K.grid('Tie',10,5,tie,trunkw(tr(.90,.36,10),5),closed=False); sleeve(K,'Cloth',1.86,.016,.012); btn(K,'Btn',.36,.021,.0065); btn(K,'Btn',.24,.021,.0065); K.export()
def skirtw(R,C,yf):                                    # skirts hang from the hips and follow the legs through four little bone chains
    u=np.repeat(yf,C); a=np.tile(np.arange(C)/C*2*PI,R); d=ss(.0,.30,u); e=ss(.45,.85,u); f=np.clip(np.cos(a),0,1)**1.3; b=np.clip(-np.cos(a),0,1)**1.3; l=np.clip(np.sin(a),0,1)**1.3; r=np.clip(-np.sin(a),0,1)**1.3; s=f+b+l+r
    return W(len(u),('hips',1-d),*[(n,d*(1-e)*v/s) for n,v in(('skF',f),('skB',b),('skL',l),('skR',r))],*[(n+'2',d*e*v/s) for n,v in(('skF',f),('skB',b),('skL',l),('skR',r))])
def skirt(K,mat,t0,hem,wide,off=.012,R=16,C=64,fold=.10,nf=9,ruf=0.,trim=None,puff=0.):
    """from the trunk at t0 down to hem (0 floor, 1 = hip height); wide: how much it opens"""
    u=tr(0,1,R)
    def gen(k,u=u):
        s=SH[k]; q=s['B']/1.24; c=trunkpt(k,A([t0]),C,off)[0]; y1=hem*.548*s['B']+.012; a=np.arange(C)/C*2*PI; o=[]
        for v in u:
            g=wide*q*(v**.75)+puff*q*math.sin(PI*min(1,v*1.02))**.7; fl=1+fold*v**.8*np.cos(a*nf+.4)*(.7+.3*np.cos(2*a)); d=np.stack([np.sin(a),0*a,np.cos(a)],1); p=c+d*(g*fl)[:,None]; p[:,1]=mix(c[:,1],y1,v)+ruf*np.cos(a*nf+.4)*v; o.append(p)
        return np.concatenate(o)
    K.grid(mat,R,C,gen,skirtw(R,C,u))
    if trim: v=tr(.93,1.,4); K.grid(trim,4,C,lambda k:gen(k,v)+np.tile(np.stack([np.sin(np.arange(C)/C*2*PI),np.zeros(C),np.cos(np.arange(C)/C*2*PI)],1)*.003,(4,1)),skirtw(4,C,v))
@piece
def top_dress():
    K=Kit('top_dress'); shell(K,'Cloth',.38,.955,.010); sleeve(K,'Cloth',.42,.013,.006,puff=.017,cuffm='Trim'); skirt(K,'Cloth',.40,.62,.115,puff=.02,trim='Trim',nf=10,fold=.14); rim(K,'Trim',.40,.014,.0085); collar(K,'White',.016)
    bow(K,'Trim',lambda k:trunkpt(k,A([.40]),4,.016)[0][2],.030,trunkw(A([.40]),1),back=True); K.export()
def bow(K,mat,at,r,w,back=False,sc=None):
    z=-1 if back else 1
    for g in(1,-1):
        def loop(k,g=g): q=(sc(k) if sc else 1); c=at(k); a=np.arange(12)/12*2*PI; o=[]
        def loop(k,g=g):
            q=(sc(k) if sc else 1); c=at(k); a=np.arange(12)/12*2*PI; o=[]
            for u in tr(0,1,8): h=r*(.28+.62*math.sin(PI*min(1,.12+u*.80))**.8)*(1-ss(.86,1,u)*.35); o.append(c+np.stack([np.full(12,g*(u*r*1.45)),np.sin(a)*h+u*r*.18,z*(r*.22+np.cos(a)*r*(.30*math.sin(PI*min(1,.1+u*.85))+.05))],1)*q)
            return np.concatenate(o)
        K.grid(mat,8,12,loop,np.tile(w,(96,1)),cap0=True,cap1=True)
    def knot(k): q=(sc(k) if sc else 1); c=at(k); a=np.arange(12)/12*2*PI; return np.concatenate([c+np.stack([np.full(12,x*r),np.sin(a)*rr*r,z*(r*.25+np.cos(a)*rr*r*.8)],1)*q for x,rr in((-.24,.05),(-.22,.24),(0,.32),(.22,.24),(.24,.05))])
    K.grid(mat,5,12,knot,np.tile(w,(60,1)))
@piece
def top_gandoura():
    K=Kit('top_gandoura'); shell(K,'Cloth',.28,.96,.016); sleeve(K,'Cloth',1.62,.018,.030,cuffm='Gold',cuffr=.002); skirt(K,'Cloth',.30,.10,.062,off=.016,fold=.06,nf=7,R=20,trim='Gold'); rim(K,'Gold',.955,.0125,.0045); pocket(K,'Gold',.68,.94,7,.0185,n=8,m=4,round_=.8); K.export()
@piece
def top_overalls():
    K=Kit('top_overalls'); shell(K,'Cloth',.30,.965,.010); sleeve(K,'Cloth',.62,.011,.016); rim(K,'Cloth',.955,.0105,.005); shell(K,'Denim',.02,.46,.016,n=8); rim(K,'Trim',.46,.0165,.006); pocket(K,'Denim',.44,.76,44,.0165,n=8,m=12,round_=0); pocket(K,'Trim',.54,.68,20,.0185,n=5,m=6)
    for S in 'LR': leg(K,'Denim',S,1.86,.014,.016,'Trim')
    for g in(1,-1):
        def strap(k,g=g):
            y=[]; 
            for t,s,o in((.75,1,.019),(.86,1,.019),(.93,1,.017),(.965,0,.020),(.92,-1,.018),(.80,-1,.018),(.62,-1,.018),(.46,-1,.018)): yy,rx,rz,cz=[float(np.squeeze(v)) for v in trunk(k,A([t]),o)]; x=g*(.052 if s>=0 else .040)*SH[k]['ch']; y.append((x,yy-x*g*float(ss(.86,.97,t))*.16,cz+s*rz*math.sqrt(max(0,1-min(1,abs(x)/rx)**2.2))))
            c=curve(y,18); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); X=A([1.,0,0]); N=np.cross(T,X)*-1; return np.concatenate([np.stack([c[i]+X*a*.0115+N[i]*b*.003 for a,b in((-1,0),(-1,1),(1,1),(1,0))]) for i in range(18)])
        K.grid('Denim',18,4,strap,W(72,('chest',1)))
        btn(K,'Metal',.745,.021,.0085,x=g*.047)
    K.export()
# ---------------------------------------------------------------- trousers and skirts
def leg(K,mat,S,b,o0,o1,cuffm=None,C=26,a0=-.12,flare=0.):
    t=tr(a0,b,int(8+8*b)); g=1 if S=='L' else -1
    def gen(k,t=t):
        u=(t-a0)/(b-a0); r=legrad(k,t)+mix(o0,o1,u)+flare*ss(.6,1,u); P=limb(k,legpath(k,S,t),r,t,C); P[...,0]=np.where(g*P[...,0]<.0015,g*.0015,P[...,0]); return flat3(P)
    K.grid(mat,len(t),C,gen,legw(S,t,C)); e=A([b-.10,b-.09,b-.01,b,b-.01]); 
    def ge(k): return flat3(limb(k,legpath(k,S,e),legrad(k,e)+o1+flare+A([0,.0035,.0035,.002,-.006]),e,C))
    K.grid(cuffm or mat,5,C,ge,legw(S,e,C))
def seat(K,mat,off,t1=.30): shell(K,mat,0.0,t1,off,n=8); 
@piece
def bot_pants():
    K=Kit('bot_pants'); seat(K,'Cloth',.0085); [leg(K,'Cloth',S,1.88,.010,.016) for S in 'LR']; K.export()
@piece
def bot_jeans():
    K=Kit('bot_jeans'); seat(K,'Denim',.0085); [leg(K,'Denim',S,1.84,.010,.015,'Turn') for S in 'LR']; K.export()
@piece
def bot_shorts():
    K=Kit('bot_shorts'); seat(K,'Cloth',.0085); [leg(K,'Cloth',S,.80,.012,.024) for S in 'LR']; K.export()
@piece
def bot_skirt():
    K=Kit('bot_skirt'); skirt(K,'Cloth',.27,.60,.075,off=.009,nf=12,fold=.16,R=12); seat(K,'Cloth',.004,.22); [leg(K,'Cloth',S,.35,.004,.008) for S in 'LR']; K.export()
@piece
def x_apron():
    K=Kit('x_apron'); pocket(K,'Cloth',.40,.80,38,.021,n=8,m=12,round_=0)
    t=tr(0,1,12); a=np.radians(tr(-78,78,20))
    def low(k):
        s=SH[k]; y,rx,rz,cz=trunk(k,A([.42]),.022); y1=.30*s['B']; return np.concatenate([np.stack([np.sin(a)*(rx[0]+.018*u),np.full(20,mix(y[0],y1,u))+.02*ss(.8,1,np.abs(a)/1.36)*u,cz[0]+np.cos(a)*(rz[0]+.030*u)],1) for u in t])
    w=skirtw(12,64,t*.9).reshape(12,64,-1)[:,[int(round(x/(2*PI)*64))%64 for x in a]].reshape(240,-1); K.grid('Cloth',12,20,low,w,closed=False,flip=True); shell(K,'Trim',.405,.435,.0235,n=3); pocket(K,'Pocket',.12,.28,24,.045,n=6,m=8,round_=.3)
    for g in(1,-1):
        def strap(k,g=g):
            y=[]
            for tt,s,o in((.79,1,.022),(.90,1,.021),(.965,0,.020),(.93,-1,.02)): yy,rx,rz,cz=[float(np.squeeze(v)) for v in trunk(k,A([tt]),o)]; x=g*(.046 if s>0 else .034)*SH[k]['ch']; y.append((x,yy-abs(x)*float(ss(.86,.97,tt))*.16,cz+s*rz*math.sqrt(max(0,1-min(1,abs(x)/rx)**2.2))))
            c=curve(y,12); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); X=A([1.,0,0]); N=np.cross(T,X)*-1; return np.concatenate([np.stack([c[i]+X*a*.0085+N[i]*b*.003 for a,b in((-1,0),(-1,1),(1,1),(1,0))]) for i in range(12)])
        K.grid('Trim',12,4,strap,W(48,('chest',1)))
    K.export()
# ---------------------------------------------------------------- hair
def on(k,az,el,off=.02): return tuple(hp(k,az,el,off*SH[k]['hh']/.19))
def bangs(K,L,**kw):                                   # L: (az0,el0, az1,el1, width, lift)
    for a0,e0,a1,e1,w,l in L: lock(K,lambda k,a0=a0,e0=e0,a1=a1,e1=e1,l=l:[on(k,a0,e0,.008),on(k,mix(a0,a1,.35),mix(e0,e1,.42),.020+l),on(k,mix(a0,a1,.75),mix(e0,e1,.78),.022+l),on(k,a1,e1,.016+l*.5)],w,.013,**kw)
SOFT=[(4,76,-3,13,.040,.006),(16,74,20,11,.042,.004),(-10,74,-25,12,.042,.004),(30,70,41,4,.040,.003),(-24,70,-45,5,.040,.003),(48,62,60,-12,.034,.002),(-42,62,-62,-12,.034,.002)]
def sides(K,y=-30,w=.022,both_=(66,78),e0=48,**kw): [bangs(K,[(g*(a-6),e0,g*a,y+(6 if i else 0),w,.004)],**kw) for i,a in enumerate(both_) for g in(1,-1)]
def back(K,n=11,e1=-44,w=.034,rows_=((58,0),(28,.5)),l=.006,**kw):
    for j,(e0,sh) in enumerate(rows_):
        for i in range(n): a=84+(192/(n-1))*(i+sh*(1 if i<n-1 else 0)); bangs(K,[(a,e0,a+(3 if i%2 else -3),e1+(j==0)*16+((i*7)%3)*3,w,l*(1.4 if j==0 else 1))],**kw)
HL=line(47,-6,-40)
@piece
def hair_short():
    K=Kit('hair_short'); cap(K,HL,.012); back(K,11,-44,.034); sides(K,-14,.020,(68,84)); bangs(K,[(-24,80,26,17,.044,.008),(-22,80,4,13,.044,.009),(-26,78,-20,14,.040,.007),(-34,72,-42,4,.036,.004),(-8,80,46,8,.042,.005),(20,72,61,-6,.034,.003),(-40,64,-60,-8,.030,.002)]); lock(K,lambda k:[on(k,170,80,.01),on(k,150,88,.045),on(k,60,80,.062)],.012,.008); K.export()
@piece
def hair_bob():
    K=Kit('hair_bob'); cap(K,HL,.014); bangs(K,SOFT)
    for j,(e0,n) in enumerate(((62,13),(34,13))):
        for i in range(n): a=62+236*(i/(n-1)); s_=1 if a<180 else -1; lock(K,lambda k,a=a,e0=e0,j=j,s_=s_:[on(k,a,e0,.008),on(k,a,22,.032-j*.006),on(k,a,-22,.040-j*.008),tuple(A(on(k,a,-50,.052))*A([.90,1,.90])+A([0,-.006,0])),tuple(A(on(k,a,-58,.03))*A([.80,1,.80])+A([0,-.012+j*.006,0]))],.035,.016,n=14,blunt=.35)
    K.export()
def curtain(K,d,mat='Hair',az0=78,R=16,C=40):            # the solid back of long hair, under the clumps
    a=tr(az0,360-az0,C); u=tr(0,1,R)
    def gen(k):
        s=SH[k]; q=s['hh']/.19; b=hp(k,a,np.full(C,-10.),.016*q); o=[]
        for v in u:
            if v<.3: o.append(hp(k,a,np.full(C,mix(30.,-10.,v/.3)),.014*q))
            else: w=(v-.3)/.7; e=b.copy(); e[:,0]*=1-.12*w; e[:,2]=e[:,2]*(1-.15*w)-.010*w*q; e[:,1]-=w*(d*.95+.45)*s['hh']+.012*q*np.cos(np.radians(a)*9)*w; o.append(e)
        return np.concatenate(o)
    K.grid(mat,R,C,gen,tailw(.30,.58,.85)(R,C),closed=False)
def longtail(K,L,w=.036,th=.017,n=16,wave=.012,mat='Hair',**kw):   # L: (az, e0, depth below the chin in half heads, lift)
    for i,(a,e0,d,l) in enumerate(L):
        def pt(k,a=a,e0=e0,d=d,l=l,i=i):
            s=SH[k]; q=s['hh']/.19; r=np.radians(a); b=A(on(k,a,-12,.030+l)); X=[on(k,a,e0,.008),on(k,a,26,.026+l),tuple(b)]; m=max(1,int(d*2+.5)); 
            for j in range(1,m+3): u=j/(m+2); X.append((b[0]*(1-.10*u)+math.sin(i*2.1+u*5)*wave*q,b[1]-u*(d*.95+.6)*s['hh'],b[2]*(1-.12*u)-(.012*u)*q+math.cos(i*1.7+u*5)*wave*.6*q))
            return X
        lock(K,pt,w,th,n=n,wt=tailw(.30,.58,.85),**kw)
@piece
def hair_long():
    K=Kit('hair_long'); cap(K,HL,.014); bangs(K,SOFT); curtain(K,1.9); longtail(K,[(98+164*i/8,62 if i%2 else 40,2.0+.25*(i%3),.004+.006*(i%2)) for i in range(9)],w=.050); longtail(K,[(74,52,1.1,.0),(-74,52,1.1,.0)],w=.034,th=.014); K.export()
@piece
def hair_pony():
    K=Kit('hair_pony'); cap(K,line(47,2,-34),.013); bangs(K,SOFT); sides(K,-34,.014,(70,)); back(K,11,20,.036,((-36,0),(-10,.5)),l=.002)
    c=lambda k:A(on(k,180,38,.022)); 
    def band(k): p=c(k); q=SH[k]['hh']/.19; a=np.arange(14)/14*2*PI; b=np.arange(8)/8*2*PI; d=A([0,.62,-.78]); u=A([1.,0,0]); v=np.cross(d,u); return np.concatenate([p+d*.012*q+(np.cos(a)[:,None]*u+np.sin(a)[:,None]*v)*(.026+.009*math.cos(y))*q+d*.009*math.sin(y)*q for y in list(b)+[0]])
    K.grid('Tie',9,14,band,W(126,('head',1)))
    for i,(x,dz,L) in enumerate(((0,0,1.),(.045,.012,.92),(-.045,.012,.92),(.022,-.034,.86),(-.022,-.034,.86),(0,.03,.8))):
        lock(K,lambda k,x=x,dz=dz,L=L:[tuple(c(k)),tuple(c(k)+A([x*.5,.050,-.060+dz*.4])*SH[k]['hh']/.19),tuple(c(k)+A([x,-.02,-.120+dz])*SH[k]['hh']/.19),tuple(c(k)+A([x*1.2,-.18*L,-.118+dz])*SH[k]['hh']/.19),tuple(c(k)+A([x*.6,-.36*L,-.075+dz])*SH[k]['hh']/.19)],.040,.026,n=16,wt=tailw(.12,.45,.8),root=.4)
    K.export()
@piece
def hair_buns():
    K=Kit('hair_buns'); cap(K,line(47,0,-36),.013); bangs(K,SOFT); sides(K,-40,.013,(70,)); 
    for g in(1,-1):
        back(K,1,0,.01) if False else None
        def bun(k,g=g): c=A(on(k,g*118,50,.052)); q=SH[k]['hh']/.19; el=np.radians(np.linspace(88,-88,14)); a=np.arange(20)/20*2*PI; r=.060*(1+.05*np.cos(a[None]*3+el[:,None]*5)); return flat3(np.stack([c[0]+r*np.cos(el)[:,None]*np.sin(a)*q,c[1]+r*np.sin(el)[:,None]*q,c[2]+r*np.cos(el)[:,None]*np.cos(a)*q],2))
        K.grid('Hair',14,20,bun,W(280,('head',1)))
    back(K,11,14,.036,((-38,0),(-12,.5)),l=.002); K.export()
@piece
def hair_curly():
    K=Kit('hair_curly'); cap(K,HL,.030,vol=lambda az,el:.012*np.sin(np.radians(az)*7)*np.sin(np.radians(el)*6))
    rg=np.random.default_rng(3); L=[]
    for e in(84,60,36,12,-12,-34):
        n=max(1,int(17*math.cos(math.radians(e)))); 
        for i in range(n):
            a=(i+.5*(e//24%2))/n*360; a=a-360 if a>180 else a
            if e<float(HL(A([a]))[0])-(-2 if abs(a)<70 else 6): continue
            L.append((a+rg.uniform(-4,4),e+rg.uniform(-4,4),rg.uniform(.041,.052),rg.uniform(0,6.28)))
    for a,e,r,p in L:
        def puff(k,a=a,e=e,r=r,p=p): c=A(on(k,a,e,.026)); q=SH[k]['hh']/.19; el=np.radians(np.linspace(86,-86,8)); t=np.arange(12)/12*2*PI; rr=r*(1+.10*np.cos(t[None]*2+el[:,None]*4+p)); return flat3(np.stack([c[0]+rr*np.cos(el)[:,None]*np.sin(t)*q,c[1]+rr*np.sin(el)[:,None]*q,c[2]+rr*np.cos(el)[:,None]*np.cos(t)*q],2))
        K.grid('Hair',8,12,puff,W(96,('head',1)))
    K.export()
@piece
def beard_full():
    K=Kit('beard_full'); a=tr(-86,86,34); u=tr(0,1,12)
    def gen(k):
        o=[]
        for v in u: top=np.interp(np.abs(a),[0,16,24,45,70,86],[-56,-54,-45,-34,-24,-4]); el=mix(top,-80,v); o.append(hp(k,a,el,(.004+.017*np.sin(PI*min(1,v*.75+.10)))*SH[k]['hh']/.19*np.interp(np.abs(a),[0,60,86],[1,.75,.35])))
        return np.concatenate(o)
    K.grid('Hair',12,34,gen,W(12*34,('head',1)),closed=False)
    for g in(1,-1): bangs(K,[(g*1,-28,g*20,-34,.0095,-.010)],root=.8)
    K.export()
@piece
def hat_cap():
    K=Kit('hat_cap'); cap(K,line(26,17,4),.034,mat='Cloth',vol=lambda az,el:.008*ss(20,80,el))
    a=tr(-62,62,22); u=tr(0,1,8)
    def brim(k): q=SH[k]['hh']/.19; o=[]; 
    def brim(k):
        q=SH[k]['hh']/.19; o=[]
        for d in(0,-.007):
            for v in(u if d==0 else u[::-1]): p=hp(k,a,np.full(22,25.),.036*q); d2=np.stack([np.sin(np.radians(a))*.35,0*a,np.cos(np.radians(a))],1); L=np.sqrt(np.clip(1-(a/66)**2,0,1))*.105; p=p+d2*(v*L*q)[:,None]; p[:,1]+=-.016*q*v-.010*q*(a/62)**2*v+d*q; o.append(p)
        return np.concatenate(o)
    K.grid('Trim',16,22,brim,W(352,('head',1)),closed=False,flip=False)
    def knob(k): c=A(on(k,0,89,.046)); a=np.arange(12)/12*2*PI; return np.concatenate([c+np.stack([np.sin(a)*r,np.full(12,y),np.cos(a)*r],1) for r,y in((.012,0),(.012,.005),(.006,.009))])
    K.grid('Trim',3,12,knob,W(36,('head',1)),cap1=True); K.export()
@piece
def hat_hijab(Kit_name='hat_hijab'):
    K=Kit(Kit_name); C=56; az=np.arange(C)/C*360; ab=np.where(az>180,360-az,az); L=np.interp(ab,[0,30,55,72,90,120,180],[44,38,16,-14,-40,-56,-60]); u=tr(0,1,18)
    def dome(k): q=SH[k]['hh']/.19; EL=89-(89-L)[None]*u[:,None]; return flat3(hp(k,np.broadcast_to(az,EL.shape),EL,(.022+.010*np.sin(PI*u)[:,None]+.004*np.cos(np.radians(az)*2+u[:,None]*9))*q*np.clip((1-u[:,None])*12,.35,1)))
    K.grid('Cloth',18,C,dome,W(18*C,('head',1)))
    n=16; v=tr(0,1,n)
    def drape(k):                                     # round the face, under the chin, over the shoulders
        s=SH[k]; q=s['hh']/.19; p0=hp(k,az,np.interp(ab,[0,20,40,60,75,90,120,180],[-76,-72,-62,-40,-8,-14,-40,-50]),.014*q); a=np.radians(az); o=[]; y,rx,rz,cz=trunk(k,A([.74]),.044)
        for t in v:
            e=ss(0,1,t); r1=np.stack([np.sin(a)*mix(.070*q,rx[0]*1.34,ss(.08,.62,t)),np.full(C,mix(s['B']+.012,y[0]-.03*q,ss(.25,1,t)))-.045*q*np.clip(np.cos(a),0,1)*t,cz[0]+np.cos(a)*mix(.066*q,rz[0]*1.42,ss(.08,.62,t))],1); m=ss(.0,.40,t); p=p0*(1-m)+r1*m; f=.0035*q*np.cos(a*9+t*4)*ss(.2,1,t); p[:,0]+=np.sin(a)*f; p[:,2]+=np.cos(a)*f; o.append(p)
        return np.concatenate(o)
    tt=np.repeat(v,C); h=1-ss(.05,.55,tt); K.grid('Cloth',n,C,drape,W(n*C,('head',h),('neck',(1-h)*.35),('chest',(1-h)*.65))); K.export()
@piece
def hat_bow():
    K=Kit('hat_bow'); bow(K,'Cloth',lambda k:A(on(k,38,62,.030)),.046,W(1,('head',1)),sc=lambda k:SH[k]['hh']/.19); K.export()
@piece
def glasses_round():
    K=Kit('glasses_round')
    for g in(1,-1):
        def rm(k,g=g): s=SH[k]; q=s['hh']/.19; c=A([g*.40*s['hw'],s['cy']-.19*s['hh'],s['hd']*.93+.012]); a=np.arange(28)/28*2*PI; b=np.arange(9)/8*2*PI; r=.049*q; o=[]
        def rm(k,g=g):
            s=SH[k]; q=s['hh']/.19; c=A([g*.40*s['hw'],s['cy']-.19*s['hh'],s['hd']*.88+.014]); a=np.arange(28)/28*2*PI; o=[]
            for y in np.arange(9)/8*2*PI: x=np.cos(a)*(.049+.0032*math.cos(y))*q; o.append(np.stack([c[0]+x,c[1]+np.sin(a)*(.049+.0032*math.cos(y))*q,c[2]+.0032*math.sin(y)*q-np.abs(c[0]+x)**2*2.2],1))
            return np.concatenate(o)
        K.grid('Frame',9,28,rm,W(252,('head',1)))
        def arm(k,g=g): s=SH[k]; q=s['hh']/.19; p=curve([(g*(.40*s['hw']+.048*q),s['cy']-.16*s['hh'],s['hd']*.88-.030),(g*s['hw']*1.0,s['cy']-.14*s['hh'],s['hd']*.35),(g*s['hw']*1.03,s['cy']-.14*s['hh'],-.01)],8); a=np.arange(6)/6*2*PI; return np.concatenate([v+np.stack([np.cos(a)*.0028,np.sin(a)*.0036,0*a],1) for v in p])
        K.grid('Frame',8,6,arm,W(48,('head',1)))
    def br(k): s=SH[k]; q=s['hh']/.19; x0=.40*s['hw']-.048*q; z=s['hd']*.88+.014; p=curve([(-x0,s['cy']-.17*s['hh'],z),(0,s['cy']-.14*s['hh'],z+.002),(x0,s['cy']-.17*s['hh'],z)],7); a=np.arange(6)/6*2*PI; return np.concatenate([v+np.stack([0*a,np.cos(a)*.003,np.sin(a)*.003],1) for v in p])
    K.grid('Frame',7,6,br,W(42,('head',1))); K.export()
# ---------------------------------------------------------------- v51 build: the rest of the wardrobe
def ball(K,mat,at,r,w,R=8,C=12,sq=(1,1,1),bump=0.,p=0.):   # a soft round thing at(shape), radius in head units
    def gen(k): c=A(at(k)); q=SH[k]['hh']/.19; el=np.radians(np.linspace(86,-86,R)); t=np.arange(C)/C*2*PI; rr=r*(1+bump*np.cos(t[None]*3+el[:,None]*4+p)); return flat3(np.stack([c[0]+rr*np.cos(el)[:,None]*np.sin(t)*q*sq[0],c[1]+rr*np.sin(el)[:,None]*q*sq[1],c[2]+rr*np.cos(el)[:,None]*np.cos(t)*q*sq[2]],2))
    K.grid(mat,R,C,gen,np.tile(w,(R*C,1)))
def rope(K,mat,ptf,r,n=16,C=8,w=None,closed=False,front=A([0,0,1.]),flat=1.):   # an even tube along points; r a number or f(u)
    def gen(k):
        P=A(ptf(k),float); c=curve(np.concatenate([P,P[:1]]) if closed else P,n); u=np.linspace(0,1,n); rr=np.broadcast_to(r(u) if callable(r) else r,(n,)); T=np.gradient(c,axis=0)
        if closed: T[0]=T[-1]=c[1]-c[-2]
        T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; f=np.broadcast_to(front,T.shape); s_=np.cross(T,f); s_/=np.linalg.norm(s_,axis=1,keepdims=True)+1e-9; g=np.cross(s_,T); a=np.arange(C)/C*2*PI; return flat3(c[:,None]+s_[:,None]*(np.sin(a)[None,:,None]*rr[:,None,None])+g[:,None]*(np.cos(a)[None,:,None]*rr[:,None,None]*flat))
    K.grid(mat,n,C,gen,w(n,C) if callable(w) else np.tile(w if w is not None else W(1,('head',1)),(n*C,1)),cap0=not closed,cap1=not closed)
rnd=lambda f,b:(lambda x:mix(f,b,(1-np.cos(np.radians(x)))/2)); HD=W(1,('head',1)); CH=W(1,('chest',1)); Qh=lambda k:SH[k]['hh']/.19
def parting(K,side=-24,**kw): bangs(K,[(side,80,26,17,.044,.008),(side+2,80,4,13,.044,.009),(side-2,78,-20,14,.040,.007),(side-10,72,-42,4,.036,.004),(-8,80,46,8,.042,.005),(20,72,61,-6,.034,.003),(-40,64,-60,-8,.030,.002)],**kw)
@piece
def hair_buzz(): K=Kit('hair_buzz'); cap(K,line(40,4,-36),.007,R=14); K.export()
@piece
def hair_fade():                                       # short soft clumps on top, close at the sides
    K=Kit('hair_fade'); cap(K,line(44,0,-36),.007,vol=lambda az,el:.020*ss(24,60,el)); bangs(K,[(a-10,82,a*1.2,26,.040,.010) for a in(-38,-20,-2,16,34)]); bangs(K,[(a,84,a,36,.040,.004) for a in(75,120,165,210,255,285)]); K.export()
@piece
def hair_spiky():
    K=Kit('hair_spiky'); cap(K,HL,.014); back(K,11,-40,.032); sides(K,-12,.020,(68,84)); bangs(K,[(-10,76,-26,18,.036,.006),(6,78,0,14,.036,.008),(18,74,28,20,.036,.006),(-30,70,-48,4,.032,.003),(34,70,52,2,.032,.003)])
    for a,e,L in((0,62,.075),(40,60,.070),(-40,60,.070),(80,56,.066),(-80,56,.066),(125,58,.070),(-125,58,.070),(180,56,.072),(20,82,.085),(-160,80,.080),(150,36,.060),(-150,36,.060),(100,34,.052),(-100,34,.052)):
        def pt(k,a=a,e=e,L=L): b=A(on(k,a,e,.004)); d=b-A([0,SH[k]['cy']-.03,-.01]); d/=np.linalg.norm(d); return [tuple(b),tuple(b+d*L*.5*Qh(k)),tuple(b+(d*L+A([0,.018,-.010]))*Qh(k))]
        lock(K,pt,.036,.030,n=8,C=8,root=.9,tip=.9)
    K.export()
@piece
def hair_side():                                       # swept to one side
    K=Kit('hair_side'); cap(K,HL,.014); back(K,11,-44,.034); sides(K,-14,.020,(68,84)); bangs(K,[(30,78,-34,16,.048,.016),(34,74,-14,20,.044,.014),(28,82,-52,4,.044,.010),(38,70,14,22,.038,.010),(40,66,60,-6,.034,.003),(-20,82,-66,-6,.036,.005)]); K.export()
@piece
def hair_mohawk():
    K=Kit('hair_mohawk'); cap(K,line(44,2,-36),.006)
    for i,e in enumerate((40,56,72,88,106,124,144)):
        def pt(k,e=e,i=i): a,el=(0,e) if e<=90 else (180,180-e); b=A(on(k,a,el,.002)); d=b-A([0,SH[k]['cy']-.02,-.02]); d/=np.linalg.norm(d); return [tuple(b),tuple(b+d*.050*Qh(k)),tuple(b+(d*.094+A([0,.010,-.012]))*Qh(k))]
        lock(K,pt,.034,.040,n=8,C=10,root=.95,tip=.9)
    K.export()
def knot(K,az,el,off,r,mat='Hair'):                    # a bun made of a wound lock
    ball(K,mat,lambda k:on(k,az,el,off),r,HD,14,20,bump=.05); 
    for j in range(2): rope(K,mat,lambda k,j=j:[A(on(k,az,el,off))+A([math.sin(t*2*PI)*r*.98*math.cos(.5-j),math.sin(t*2*PI+j)*r*.45*(1 if j else -1),math.cos(t*2*PI)*r*.98])*Qh(k) for t in tr(0,.94,9)],r*.22,n=20,C=7,front=A([0,1.,0]),closed=True)
@piece
def hair_topknot():
    K=Kit('hair_topknot'); cap(K,line(47,2,-34),.013); back(K,11,30,.036,((-36,0),(-8,.5)),l=.002); bangs(K,[(a,22 if abs(a)<50 else 0,a*.4,84,.034,.004) for a in(-60,-36,-12,12,36,60)]); knot(K,180,84,.052,.052); K.export()
@piece
def hair_chignon():
    K=Kit('hair_chignon'); cap(K,line(47,0,-36),.013); parting(K); sides(K,-30,.014,(70,)); back(K,11,-20,.034,((40,0),(20,.5)),l=.002); knot(K,180,-14,.050,.060); K.export()
@piece
def hair_wavy():
    K=Kit('hair_wavy'); cap(K,HL,.014); parting(K); curtain(K,1.1); longtail(K,[(88+184*i/10,62 if i%2 else 40,1.15+.2*(i%3),.006+.008*(i%2)) for i in range(11)],w=.046,wave=.026,th=.019); longtail(K,[(72,52,.75,.002),(-72,52,.75,.002)],w=.036,th=.015,wave=.020); K.export()
def plaitrope(K,c,n=9,r=.030,tie=True):                # a plait: fat beads, each turned against the last; c(shape) -> path
    w=tailw(.0,.40,.85)
    for i in range(n):
        for g in(1,-1):
            def bead(k,i=i,g=g): P=curve(c(k),n*2+2); q=Qh(k); a_,b_=P[i*2],P[min(i*2+3,len(P)-1)]; r_=r*(1-.35*i/n)*q; m=A([g*r_*.55,0,0]); return [tuple(a_+m*1.1+A([0,r_*.4,0])),tuple(mix(a_,b_,.5)+m+A([0,0,r_*.25*g])),tuple(b_-m*.5)]
            ww=w(n,1)[i]; lock(K,bead,r*(1-.3*i/n),r*.95*(1-.3*i/n),n=7,C=8,root=.75,tip=1.2,blunt=.35,wt=lambda n_,C_,ww=ww:np.tile(ww,(n_*C_,1)))
    if tie: ball(K,'Tie',lambda k:A(c(k)[-1])+A([0,.006,0]),r*.62,w(n,1)[-1],8,10); lock(K,lambda k:[tuple(A(c(k)[-1])),tuple(A(c(k)[-1])+A([0,-.03,.004])*Qh(k)),tuple(A(c(k)[-1])+A([0,-.062,0])*Qh(k))],.022,.018,n=8,C=8,wt=lambda n_,C_:np.tile(w(n,1)[-1],(n_*C_,1)),root=.6)
@piece
def hair_braids():
    K=Kit('hair_braids'); cap(K,line(47,0,-38),.013); bangs(K,SOFT); back(K,11,-34,.034)
    for g in(1,-1): plaitrope(K,lambda k,g=g:[on(k,g*104,-22,.020),tuple(A(on(k,g*98,-52,.050))*A([1.12,1,1])),tuple(A(on(k,g*84,-60,.05))*A([1.42,1,1])+A([0,-.06,.02])*Qh(k)),tuple(A(on(k,g*76,-62,.05))*A([1.55,1,1])+A([0,-.17,.035])*Qh(k))],8,.027)
    K.export()
@piece
def hair_plait():
    K=Kit('hair_plait'); cap(K,HL,.013); parting(K); sides(K,-34,.014,(70,)); back(K,11,-30,.036,((50,0),(24,.5)),l=.003); plaitrope(K,lambda k:[on(k,180,0,.020),on(k,180,-34,.040),tuple(A(on(k,180,-50,.06))+A([0,-.07,-.022])*Qh(k)),tuple(A(on(k,180,-50,.06))+A([0,-.24,-.016])*Qh(k))],10,.034); K.export()
def puffs(K,ring,r0,r1,off,seed=3,vol=.030,line_=HL,R=8,C=12,cnt=12):
    cap(K,line_,vol); rg=np.random.default_rng(seed)
    for e in ring:
        n=max(1,int(cnt*math.cos(math.radians(e))))
        for i in range(n):
            a=(i+.5*(int(e)//24%2))/n*360; a=a-360 if a>180 else a
            if e<float(line_(A([a]))[0])-(-2 if abs(a)<70 else 6): continue
            a_,e_,r_,p_=a+rg.uniform(-4,4),e+rg.uniform(-4,4),rg.uniform(r0,r1),rg.uniform(0,6.28); ball(K,'Hair',lambda k,a_=a_,e_=e_:on(k,a_,e_,off),r_,HD,R,C,bump=.09,p=p_)
@piece
def hair_afro():
    K=Kit('hair_afro'); n=0; puffs(K,(86,62,38,14,-10,-32),.074,.086,.050,seed=5,vol=.060,R=9,C=14,cnt=15); K.export()
@piece
def hair_locs():
    K=Kit('hair_locs'); cap(K,HL,.014); rg=np.random.default_rng(4)
    for i in range(24):
        a=62+236*i/23; d=.42+.30*(i%3)/2; e=58 if i%2 else 40
        rope(K,'Hair',lambda k,a=a,d=d,e=e,i=i:[on(k,a*.7+54 if e==58 else a,e,.006),on(k,a,24,.026),on(k,a,-10,.030),tuple(A(on(k,a,-44,.036))+A([0,-.004,0])),tuple(A(on(k,a,-44,.036))+A([math.sin(i)*.008,-d*.17,-.004])*Qh(k))],lambda u:.0135*np.clip(1-(u-.92)*8*(u>.92),.4,1)*(1+.10*np.cos(u*60)),n=22,C=7,w=tailw(.5,.8,1.4))
    for a0,a1,e in((-14,-30,16),(4,2,20),(20,34,14),(36,52,4),(-34,-50,2)): rope(K,'Hair',lambda k,a0=a0,a1=a1,e=e:[on(k,a0*.8,78,.010),on(k,mix(a0,a1,.5),46,.028),on(k,a1,e,.022)],lambda u:.0135*np.clip(1-(u-.92)*8*(u>.92),.4,1)*(1+.10*np.cos(u*40)),n=14,C=7)
    K.export()
@piece
def hair_quiff():
    K=Kit('hair_quiff'); cap(K,line(46,-2,-38),.009,vol=lambda az,el:.014*ss(20,60,el)); back(K,9,-30,.030,((52,0),(24,.5)),l=.001); sides(K,-8,.016,(74,))
    for a,w,l in((-34,.036,.040),(-12,.044,.060),(12,.044,.064),(34,.036,.044)): lock(K,lambda k,a=a,l=l:[on(k,a,40,.004),on(k,a*1.02,54,l),on(k,a*1.1,76,l*.95),on(k,a*1.4,88,l*.45)],w,.030,n=12,root=.7)
    K.export()
@piece
def hair_slick():
    K=Kit('hair_slick'); cap(K,line(50,2,-40),.011); [lock(K,lambda k,a=a:[on(k,a,48-abs(a)*.42,.004),on(k,a*1.02,72-abs(a)*.25,.022),on(k,180-(a*.9),70-abs(a)*.3,.020),on(k,180-a*.75,6,.018),on(k,180-a*.7,-34,.012)],.034,.012,n=18,root=.35) for a in(-66,-48,-30,-10,10,30,48,66)]; back(K,9,-42,.030,((20,.5),)); K.export()
@piece
def hair_pixie():
    K=Kit('hair_pixie'); cap(K,HL,.014); back(K,11,-42,.030); sides(K,-26,.018,(66,80)); bangs(K,[(-26,80,34,14,.046,.010),(-24,80,14,10,.044,.010),(-28,78,-12,14,.040,.008),(-34,72,-40,2,.034,.004),(-6,80,54,-2,.040,.005),(-40,64,-60,-20,.028,.002),(26,70,64,-24,.028,.003)]); K.export()
@piece
def hair_halfup():
    K=Kit('hair_halfup'); cap(K,HL,.014); bangs(K,SOFT); curtain(K,1.3); longtail(K,[(100+160*i/8,40,1.4+.2*(i%3),.004+.006*(i%2)) for i in range(9)],w=.048); longtail(K,[(74,52,.9,.0),(-74,52,.9,.0)],w=.032,th=.014); back(K,7,34,.036,((4,0),),l=.012); knot(K,180,50,.044,.042); ball(K,'Tie',lambda k:on(k,180,40,.026),.034,HD,8,14,sq=(1.1,.5,.8)); K.export()
@piece
def hair_fringe():                                     # a straight fringe, straight long hair
    K=Kit('hair_fringe'); cap(K,HL,.015); bangs(K,[(a*.55,78,a,13-abs(a)*.10,.034,.006) for a in(-48,-34,-20,-7,7,20,34,48)],blunt=.75,tip=2.); curtain(K,1.5); longtail(K,[(92+176*i/10,60 if i%2 else 40,1.55,.006) for i in range(11)],w=.046,wave=.003,blunt=.6); longtail(K,[(70,56,.9,.004),(-70,56,.9,.004)],w=.036,th=.014,wave=.0,blunt=.7); K.export()
# ---------------------------------------------------------------- more tops
def placket(K,t0,t1,off,ts=(),mat='Trim',w=7): pocket(K,mat,t0,t1,w,off,n=8,m=3,round_=0); [btn(K,'White',t,off+.0012,.0046) for t in ts]
def flatcollar(K,mat,off=.015,d=.040,w=.95):            # a soft flat collar that lies on the shoulders, open at the front
    C=48; a=np.arange(C)/C*2*PI
    def gen(k): c=trunkpt(k,A([.955]),C,.009)[0]; o=c-c.mean(0); o[:,1]=0; o/=np.linalg.norm(o,axis=1,keepdims=True); f=1-.75*np.clip((np.cos(a)-.93)/.07,0,1); q=SH[k]['B']/1.24; return np.concatenate([c+o*(x*d*q*f)[:,None]+A([0,1.,0])*(y*q) for x,y in((-.10,.006),(.0,.011),(.35,.004),(.75,-.012),(1,-.026),(.95,-.031),(.6,-.016))])
    K.grid(mat,7,C,gen,np.tile(W(1,('chest',.85),('neck',.15)),(7*C,1)))
@piece
def top_polo(): K=Kit('top_polo'); shell(K,'Cloth',.10,.965,.011,flare=.014,fold=.002); sleeve(K,'Cloth',.60,.012,.015,cuffm='Trim'); collar(K,'Trim',.020); placket(K,.70,.94,.0140,(.86,.78)); K.export()
@piece
def top_sweater(): K=Kit('top_sweater'); shell(K,'Cloth',.12,.965,.017,flare=.003,fold=.001); rim(K,'Trim',.12,.0175,.011); rim(K,'Trim',.955,.0150,.0085); sleeve(K,'Cloth',1.86,.018,.014,puff=.003,cuffm='Trim',cuffr=.004); K.export()
@piece
def top_jacket():
    K=Kit('top_jacket'); shell(K,'White',.20,.962,.008); t=tr(.10,.955,18); C=44
    def jac(k): op=mix(.16,.50,ss(.55,.97,t)); u=np.linspace(0,1,C); y,rx,rz,cz=trunk(k,t,.019); th=np.stack([mix(p,2*PI-p,u) for p in op]); X=np.sign(np.sin(th))*np.abs(np.sin(th))**.86*rx[:,None]; Z=cz[:,None]+np.sign(np.cos(th))*np.abs(np.cos(th))**.86*rz[:,None]; Y=y[:,None]-np.abs(X)*ss(.86,.97,t)[:,None]*.16; return flat3(np.stack([X,Y,Z],2))
    K.grid('Cloth',18,C,jac,trunkw(t,C),closed=False,flip=True)
    for g in(1,-1):
        def edge(k,g=g): tt=tr(.10,.95,14); y,rx,rz,cz=trunk(k,tt,.0205); op=mix(.16,.50,ss(.55,.97,tt)); return [(g*np.sin(op[i])**.86*rx[i],y[i]-np.sin(op[i])*rx[i]*float(ss(.86,.97,tt[i]))*.16,cz[i]+np.cos(op[i])**.86*rz[i]) for i in range(14)]
        rope(K,'Metal',edge,.0042,n=20,C=6,w=trunkw(tr(.10,.95,20),6) if False else (lambda n,C_:trunkw(tr(.10,.95,n),C_)))
    rim(K,'Trim',.10,.0195,.0105,n=8) if False else None
    collar(K,'Trim',.030); sleeve(K,'Cloth',1.86,.018,.014,puff=.003,cuffm='Trim',cuffr=.003); [pocket(K,'Trim',.20,.40,0,.02) for _ in ()]; K.export()
@piece
def top_abaya():
    K=Kit('top_abaya'); shell(K,'Cloth',.28,.96,.015); sleeve(K,'Cloth',1.74,.016,.040,cuffm='Trim',cuffr=.002); skirt(K,'Cloth',.30,.055,.075,off=.015,fold=.09,nf=8,R=20,trim='Trim'); rim(K,'Trim',.955,.0120,.0050); pocket(K,'Trim',.30,.94,3.5,.0178,n=10,m=3,round_=0); K.export()
@piece
def top_burnous():                                     # a long robe with a cape and a hood on the back
    K=Kit('top_burnous'); shell(K,'Cloth',.28,.96,.015); sleeve(K,'Cloth',1.70,.017,.026,cuffm='Gold',cuffr=.002); skirt(K,'Cloth',.30,.10,.055,off=.015,fold=.05,nf=7,R=18,trim='Gold'); n=14; C=44; v=tr(0,1,n)
    def cape(k):
        s=SH[k]; B=s['B']; o=[]; u=np.linspace(0,1,C); ang=mix(.30,2*PI-.30,u); y0,rx,rz,cz=trunk(k,A([.90]),.026)
        for t in v: r=mix(.062,rx[0]*1.60,ss(0,.42,t))+.030*t; rzz=mix(.060,rz[0]*1.62,ss(0,.42,t))+.050*t; o.append(np.stack([np.sin(ang)*r*(1+.03*np.cos(ang*10)*t),np.full(C,mix(B-.045,.34*B,t**1.15)),cz[0]+np.cos(ang)*rzz*(1+.03*np.cos(ang*10)*t)],1))
        return np.concatenate(o)
    t=np.repeat(v,C); K.grid('Cape',n,C,cape,W(n*C,('chest',1-ss(.45,1,t)*.65),('skB',ss(.45,1,t)*.65)),closed=False,flip=True)
    for g in(1,-1): rope(K,'Gold',lambda k,g=g:[cape(k).reshape(n,C,3)[i,0 if g>0 else -1] for i in range(n)],.0050,n=18,C=6,w=lambda n_,C_:W(n_*C_,('chest',1-ss(.45,1,np.repeat(tr(0,1,n_),C_))*.65),('skB',ss(.45,1,np.repeat(tr(0,1,n_),C_))*.65)))
    def hood(k):
        s=SH[k]; q=Qh(k); o=[]; a=np.arange(30)/30*2*PI; B=s['B']
        for u in tr(0,1,9): r=math.sin(PI*min(1,u*.93+.07))**.6; z=-.018-.050*math.sin(PI*u*.5); o.append(np.stack([np.sin(a)*(.066+.028*r)*q,B-.075+.060*u*q-.012*np.cos(a)*q-ss(.2,1,np.cos(a))*.028*q,z*q+np.cos(a)*(.056+.020*r)*q-.018*q],1))
        return np.concatenate(o)
    K.grid('Cape',9,30,hood,W(270,('chest',.75),('neck',.25))); ball(K,'Gold',lambda k:trunkpt(k,A([.86]),4,.030)[0][0],.014,CH,8,10); K.export()
@piece
def top_blouse():
    K=Kit('top_blouse'); shell(K,'Cloth',.20,.96,.013,fold=.002); shell(K,'Cloth',.06,.24,.012,n=6,flare=.020,fold=.005); rim(K,'Trim',.225,.0135,.0055); sleeve(K,'Cloth',.78,.013,.006,puff=.022,cuffm='Trim'); flatcollar(K,'White'); [btn(K,'White',t,.0150,.0048) for t in(.70,.58,.46,.34)]; K.export()
@piece
def top_summer():                                      # a light dress with little flounce sleeves
    K=Kit('top_summer'); shell(K,'Cloth',.38,.955,.010); sleeve(K,'Trim',.22,.014,.030,cuffm='Trim',cuffr=.001); skirt(K,'Cloth',.40,.66,.145,puff=.012,trim='Trim',nf=12,fold=.16); skirt(K,'Trim',.40,.84,.150,off=.016,nf=12,fold=.16,R=8); rim(K,'Trim',.40,.014,.0070); rim(K,'Trim',.945,.0110,.0062)
    bow(K,'Trim',lambda k:trunkpt(k,A([.43]),4,.012)[0][0],.022,trunkw(A([.43]),1)); K.export()
@piece
def top_kaftan():
    K=Kit('top_kaftan'); shell(K,'Cloth',.28,.96,.015); sleeve(K,'Cloth',1.56,.016,.052,cuffm='Gold',cuffr=.002); skirt(K,'Cloth',.30,.055,.085,off=.015,fold=.08,nf=8,R=20,trim='Gold'); rim(K,'Gold',.40,.0185,.0110); rim(K,'Gold',.955,.0125,.0048); pocket(K,'Gold',.44,.94,5,.0182,n=10,m=3,round_=0); [btn(K,'Metal',t,.0195,.0052) for t in(.88,.79,.70,.61,.52)]; btn(K,'Metal',.40,.0275,.0125); K.export()
@piece
def bot_maxi(): K=Kit('bot_maxi'); skirt(K,'Cloth',.27,.10,.085,off=.009,nf=10,fold=.11,R=18); K.export()
# ---------------------------------------------------------------- shoes
@piece
def shoe_sandals():
    K=Kit('shoe_sandals')
    for S,g in(('L',1),('R',-1)):
        def so(k,S=S,g=g): J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); u=tr(0,1,12); w=rows([(0,.018),(.10,.032),(.35,.036),(.68,.046),(.88,.040),(1,.018)],u)[...,0]; a=np.arange(16)/16*2*PI; return np.concatenate([np.stack([J['foot'+S][0]+g*.004*u[i]+np.sin(a)*w[i]*q,np.where(np.cos(a)>0,.0115,.002)*q,np.full(16,mix(-.058,.118,u[i])*q)],1) for i in range(12)])
        t=np.repeat(ss(.52,.72,tr(0,1,12)),16); K.grid('Sole',12,16,so,W(192,('foot'+S,1-t),('toe'+S,t)),cap0=True,cap1=True)
        for u,dz in((.64,.020),(.80,.0)):
            def st(k,S=S,g=g,u=u): J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); H=float(rows([(0,.030),(.12,.050),(.30,.070),(.48,.060),(.70,.046),(.88,.040),(1,.022)],A([u]))[0,0]); w=float(rows([(0,.018),(.10,.030),(.35,.034),(.68,.043),(.88,.037),(1,.016)],A([u]))[0,0]); a=tr(-1.75,1.75,12); z=mix(-.052,.112,u); return np.concatenate([np.stack([J['foot'+S][0]+g*.004*u+np.sin(a)*(w+o)*q,np.maximum((.5*H+np.cos(a)*(.5*H+o)+.004)*q,.008),np.full(12,(z+zz)*q)],1) for zz,o in((-.013,.001),(-.012,.0045),(.012,.0045),(.013,.001))])
            K.grid('Shoe',4,12,st,W(48,('foot'+S,1-float(ss(.52,.72,u))),('toe'+S,float(ss(.52,.72,u)))),closed=False,flip=True)
        cuff(K,'Shoe',S,1.93,2.02,.0030,.0050,4,20)
    K.export()
@piece
def shoe_heels():                                      # low party shoes: a small block heel, open top
    K=Kit('shoe_heels')
    for S,g in(('L',1),('R',-1)):
        def up(k,S=S,g=g):
            J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); u=tr(0,1,14); w=rows([(0,.018),(.10,.030),(.35,.034),(.68,.043),(.88,.037),(1,.014)],u)[...,0]+.005; top=np.interp(u,[0,.12,.35,.55,.66,.80,.92,1],[.052,.056,.034,.034,.050,.048,.036,.018])+.005; z=mix(-.057,.120,u); a=tr(-1,1,16); o=[]
            for i in range(14): x=np.sin(a*PI*.5)*w[i]*np.where(np.abs(a)>.95,1,1); closed_=float(ss(.60,.72,u[i]))+float(ss(.10,.03,u[i])); yy=mix(np.abs(a)**.6*top[i],top[i]*np.sqrt(np.clip(1-(np.abs(a)*.9)**4,0,1)),min(1,closed_)); o.append(np.stack([J['foot'+S][0]+g*.004*u[i]+x*q,np.maximum(.003,(yy if closed_>.5 else np.interp(np.abs(a),[0,.55,1],[.006,.010,top[i]])))*q,np.full(16,z[i]*q)],1))
            return np.concatenate(o)
        shoe(K,'Shoe',S,g,(('up',.0045),),part=0) if False else None
        def sh(k,S=S,g=g): J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); u=tr(0,1,16); w=rows([(0,.018),(.10,.030),(.35,.034),(.68,.043),(.88,.037),(1,.016)],u)[...,0]+.0048; top=np.interp(u,[0,.12,.32,.52,.62,.78,.92,1],[.050,.054,.036,.034,.046,.047,.040,.022]); z=mix(-.052,.112,u)+(u-.5)*.0096; a=tr(-PI*.98,PI*.98,20)[::-1]; o=[]
        def side(k,S=S,g=g):
            J=JT[k]; s=SH[k]; q=(.82 if s['kid'] else 1)*(s['li']**.35); u=tr(0,1,16); w=rows([(0,.018),(.10,.030),(.35,.034),(.68,.043),(.88,.037),(1,.016)],u)[...,0]+.0050; H=rows([(0,.030),(.12,.050),(.30,.070),(.48,.060),(.70,.046),(.88,.040),(1,.022)],u)[...,0]+.005; lim=np.interp(u,[0,.10,.18,.30,.56,.64,1],[PI,PI*.60,PI*.50,PI*.44,PI*.46,PI*.98,PI]); z=mix(-.057,.117,u); o=[]
            for i in range(16): a=tr(PI-lim[i],PI+lim[i],20); o.append(np.stack([J['foot'+S][0]+g*.004*u[i]+np.sign(np.sin(a))*np.abs(np.sin(a))**.8*w[i]*q,np.maximum(.5*H[i]+np.sign(np.cos(a))*np.abs(np.cos(a))**.8*.5*H[i]+.003,.003)*q,np.full(20,z[i]*q)],1))
            return np.concatenate(o)
        t=np.repeat(ss(.52,.72,tr(0,1,16)),20); K.grid('Shoe',16,20,side,W(320,('foot'+S,1-t),('toe'+S,t)),closed=False)
        ball(K,'Metal',lambda k,S=S:(JT[k]['foot'+S][0],.050*(.82 if SH[k]['kid'] else 1),.064*(.82 if SH[k]['kid'] else 1)),.0085,W(1,('toe'+S,1)),6,8)
    K.export()
# ---------------------------------------------------------------- hats
def ringband(K,mat,el,off,h,az=lambda a:0*a,r=.004):    # a band round the head at height el(az)
    C=56; a=np.arange(C)/C*360; ab=np.where(a>180,360-a,a)
    K.grid(mat,6,C,lambda k:np.concatenate([hp(k,a,el(ab)+d*h,(off+o)*Qh(k)) for d,o in((-1,-.004),(-1,r),(-.5,r*1.5),(.5,r*1.5),(1,r),(1,-.004))]),W(6*C,('head',1)))
@piece
def hat_beanie():
    K=Kit('hat_beanie'); cap(K,rnd(26,2),.036,mat='Cloth',vol=lambda az,el:.012*ss(40,88,el)+.0022*np.cos(np.radians(az)*20)); ringband(K,'Trim',rnd(26,2),.040,7,r=.010); ball(K,'White',lambda k:on(k,0,89,.066),.036,HD,8,14,bump=.10); K.export()
@piece
def hat_band(): K=Kit('hat_band'); ringband(K,'Cloth',rnd(58,-30),.030,6,r=.006); bow(K,'Cloth',lambda k:A(on(k,34,56,.040)),.026,HD,sc=Qh); K.export()
@piece
def hat_headphones():
    K=Kit('hat_headphones'); rope(K,'Cloth',lambda k:[on(k,90 if e<=90 else -90,e if e<=90 else 180-e,.040) for e in(-2,20,42,64,89,116,138,160,182)],.0125,n=26,C=10,front=A([0,0,1.]))
    for g in(1,-1):
        for m,x0,r in(('Trim',.030,.052),('Cloth',.050,.044)):
            def cup(k,g=g,x0=x0,r=r): c=A(on(k,g*90,-8,x0)); q=Qh(k); a=np.arange(18)/18*2*PI; return np.concatenate([c+np.stack([np.full(18,g*x*q),np.cos(a)*rr*r*q,np.sin(a)*rr*r*q],1) for x,rr in((-.026,.80),(-.018,1),(.006,1),(.014,.86),(.017,.5))])
            K.grid(m,5,18,cup,W(90,('head',1)),cap0=True,cap1=True)
    K.export()
def crownhat(K,mat,prof,el=rnd(31,6),C=44,fold=0.,nf=12,squash=1.,cap_=True,tilt=0.):   # a hat standing on the head: prof = [(out, up)] from the rim
    a=np.arange(C)/C*360; ab=np.where(a>180,360-a,a)
    def gen(k):
        q=Qh(k); b=hp(k,a,el(ab),.034*q); top=b[:,1].mean(); o=[]; ra=np.radians(a)
        for i,(x,y) in enumerate(prof): m=min(1,y/.05); d=np.stack([np.sin(ra),0*ra,np.cos(ra)],1); p=b.copy(); p[:,1]=mix(b[:,1],top+0*b[:,1],m)+y*q; f=x+fold*np.cos(ra*nf)*(i/(len(prof)-1)); p[:,0]=b[:,0]*(1+f); p[:,2]=(b[:,2]+.01)*(1+f)-.01+tilt*y*q; o.append(p)
        return np.concatenate(o)
    K.grid(mat,len(prof),C,gen,W(len(prof)*C,('head',1)),cap1=cap_)
@piece
def hat_chef():
    K=Kit('hat_chef'); crownhat(K,'White',[(0,0),(.0,.035),(-.02,.075)],cap_=False); crownhat(K,'White',[(-.04,.07),(.12,.090),(.22,.125),(.24,.165),(.16,.200),(-.10,.222),(-.55,.230)],fold=.035,nf=9); K.export()
@piece
def hat_beret():
    K=Kit('hat_beret'); a=np.arange(44)/44*2*PI
    def gen(k): q=Qh(k); c=A(on(k,-24,74,.0)); d=c-A([0,SH[k]['cy'],0]); d/=np.linalg.norm(d); u=np.cross(d,A([0,0,1.])); u/=np.linalg.norm(u); v=np.cross(d,u); return np.concatenate([c+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*r*q+d*h*q for r,h in((.168,-.066),(.176,-.054),(.212,-.032),(.222,-.004),(.194,.026),(.13,.046),(.05,.054))])
    K.grid('Cloth',7,44,gen,W(7*44,('head',1)),cap1=True); rope(K,'Cloth',lambda k:[on(k,-24,74,.040),on(k,-22,76,.058),on(k,-16,78,.072)],.0055,n=6,C=8); K.export()
def brimhat(K,mat,el,wide,drop,off=.034,C=56,wav=0.):   # a brim all round
    a=np.arange(C)/C*360; ab=np.where(a>180,360-a,a)
    def gen(k): q=Qh(k); b=hp(k,a,el(ab),off*q); ra=np.radians(a); d=np.stack([np.sin(ra),0*ra,np.cos(ra)],1); o=[]; 
    def gen(k):
        q=Qh(k); b=hp(k,a,el(ab),off*q); ra=np.radians(a); d=np.stack([np.sin(ra),0*ra,np.cos(ra)],1); o=[]
        for u,z in((0,0),(.3,0),(.65,0),(1,0),(1.02,-.5),(1,-1),(.6,-1),(0,-1)): p=b+d*(u*wide*q)+0; p[:,1]+=(-drop*u*u+wav*np.cos(ra*2)*u+z*.007)*q; o.append(p)
        return np.concatenate(o)
    K.grid(mat,8,C,gen,W(8*C,('head',1)))
FL=rnd(31,8)
@piece
def hat_sunhat(): K=Kit('hat_sunhat'); cap(K,FL,.038,mat='Straw',vol=lambda az,el:.012*ss(30,80,el)); brimhat(K,'Straw',FL,.120,.030); ringband(K,'Cloth',lambda b:FL(b)+7,.046,6,r=.005); bow(K,'Cloth',lambda k:A(on(k,120,28,.046)),.030,HD,sc=Qh); K.export()
@piece
def hat_fedora():
    K=Kit('hat_fedora'); crownhat(K,'Cloth',[(0,0),(-.02,.040),(-.08,.110),(-.15,.150),(-.27,.170),(-.50,.162),(-.75,.156)],el=FL,squash=1); brimhat(K,'Cloth',FL,.070,-.004,wav=-.012); crownhat(K,'Trim',[(.012,.004),(.020,.006),(.006,.040),(-.006,.042)],el=FL,cap_=False); K.export()
@piece
def hat_chechia():
    K=Kit('hat_chechia'); crownhat(K,'Cloth',[(0,0),(.0,.02),(-.05,.110),(-.10,.160),(-.18,.172),(-.5,.176)]); rope(K,'Tie',lambda k:[(lambda c:(c[0]*0,c[1]+y*Qh(k),z*Qh(k)))(hp(k,0,30.,0.)) for y,z in((.176,-.01),(.186,-.06),(.165,-.160),(.09,-.205))],.0055,n=12,C=6); rope(K,'Tie',lambda k:[(0,hp(k,0,30.,0.)[1]+y*Qh(k),z*Qh(k)) for y,z in((.095,-.204),(.062,-.212),(.03,-.214))],lambda u:.008+.008*u,n=6,C=8); K.export()
@piece
def hat_kufi(): K=Kit('hat_kufi'); crownhat(K,'Cloth',[(0,0),(.004,.012),(-.06,.085),(-.15,.125),(-.30,.146),(-.6,.155)]); crownhat(K,'Trim',[(.010,.008),(.018,.010),(.012,.024),(.0,.026)],cap_=False); K.export()
@piece
def hat_shayla():                                      # a soft scarf over the hair with one end over the shoulder
    P['hat_hijab'](Kit_name='hat_shayla')
@piece
def hat_flowers():
    K=Kit('hat_flowers'); rg=np.random.default_rng(2); el=lambda a:float(np.interp(abs(a),[0,60,90,180],[52,46,34,6])); C=48; a=np.arange(C)/C*360; ab=np.where(a>180,360-a,a); rope(K,'Leaf',lambda k:[on(k,x,el(x if x<180 else 360-x),.028) for x in range(0,345,15)],.0075,n=50,C=7,closed=True,front=A([0,1.,0]))
    for i in range(15):
        z=-180+i*24+12; m=('Cloth','White','Trim')[i%3]; r=.026 if i%2 else .032
        for j in range(5):
            def pt(k,z=z,j=j,r=r): c=A(on(k,z,el(z),.040)); n=c-A([0,SH[k]['cy'],-.01]); n/=np.linalg.norm(n); u=np.cross(n,A([0,1.,0])); u/=np.linalg.norm(u); v=np.cross(n,u); t=j/5*2*PI; return c+(u*math.cos(t)+v*math.sin(t))*r*.55*Qh(k)
            ball(K,m,pt,r*.44,HD,5,8)
        ball(K,'Gold',lambda k,z=z:on(k,z,el(z),.050),r*.36,HD,5,8)
    K.export()
@piece
def hat_crown():
    K=Kit('hat_crown'); C=60; a=np.arange(C)/C*360; ra=np.radians(a)
    def gen(k): q=Qh(k); c=A(on(k,0,89,-.030)); z=.040+.030*np.abs(((a/360*6)%1)-.5)*2; return np.concatenate([c+np.stack([np.sin(ra)*r*q,(y+z*t)*q,np.cos(ra)*r*q],1) for r,y,t in((.104,0,0),(.110,0,0),(.118,.0,1),(.112,.0,1),(.104,0,0))])
    K.grid('Metal',5,C,gen,W(5*C,('head',1)))
    for i in range(6): t=i/6*2*PI; ball(K,'Gem',lambda k,t=t:A(on(k,0,89,-.030))+A([math.sin(t)*.118,.074,math.cos(t)*.118])*Qh(k),.011,HD,6,8); ball(K,'Gem',lambda k,t=t:A(on(k,0,89,-.030))+A([math.sin(t+.52)*.112,.022,math.cos(t+.52)*.112])*Qh(k),.009,HD,6,8)
    K.export()
# ---------------------------------------------------------------- glasses: any rim shape
def specs(name,shape,lens=False,thick=.0032,wing=False):
    K=Kit(name); ZF=lambda k,x:SH[k]['hd']*.88+.014-np.abs(x)**2*2.2
    for g in(1,-1):
        def rm(k,g=g,e=0.):
            s=SH[k]; q=Qh(k); a=np.arange(32)/32*2*PI; sx,sy=shape(a); o=[]
            for y in np.arange(9)/8*2*PI: f=1+thick/.049*math.cos(y); x=g*.40*s['hw']+g*sx*f*q; o.append(np.stack([x,s['cy']-.19*s['hh']+sy*f*q,ZF(k,x)+thick*math.sin(y)*q],1))
            return np.concatenate(o)
        K.grid('Frame',9,32,rm,W(288,('head',1)))
        if lens:
            def ln(k,g=g): s=SH[k]; q=Qh(k); a=np.arange(32)/32*2*PI; sx,sy=shape(a); return np.concatenate([np.stack([g*.40*s['hw']+g*sx*f*q,s['cy']-.19*s['hh']+sy*f*q,ZF(k,g*.40*s['hw']+g*sx*f*q)+.001],1) for f in(1,.66,.33)])
            K.grid('Lens',3,32,ln,W(96,('head',1)),cap1=True)
        rope(K,'Frame',lambda k,g=g:[(g*(.40*SH[k]['hw']+.048*Qh(k)),SH[k]['cy']-.13*SH[k]['hh'],SH[k]['hd']*.88-.030),(g*SH[k]['hw'],SH[k]['cy']-.13*SH[k]['hh'],SH[k]['hd']*.35),(g*SH[k]['hw']*1.03,SH[k]['cy']-.14*SH[k]['hh'],-.01)],.0033,n=8,C=6,front=A([0,1.,0]))
    rope(K,'Frame',lambda k:[(-(.40*SH[k]['hw']-.046*Qh(k)),SH[k]['cy']-.15*SH[k]['hh'],SH[k]['hd']*.88+.013),(0,SH[k]['cy']-.12*SH[k]['hh'],SH[k]['hd']*.88+.016),(.40*SH[k]['hw']-.046*Qh(k),SH[k]['cy']-.15*SH[k]['hh'],SH[k]['hd']*.88+.013)],.0032,n=7,C=6,front=A([0,1.,0])); K.export()
sq=lambda e,w,h:lambda a:(np.sign(np.cos(a))*np.abs(np.cos(a))**e*w,np.sign(np.sin(a))*np.abs(np.sin(a))**e*h)
@piece
def glasses_square(): specs('glasses_square',sq(.42,.051,.042),thick=.0040)
@piece
def glasses_sun(): specs('glasses_sun',lambda a:(np.cos(a)*.055,np.sin(a)*.045*(1-.12*(np.sin(a)<0))+.004*np.cos(a)),lens=True,thick=.0036)
@piece
def glasses_cat(): specs('glasses_cat',lambda a:(np.cos(a)*.050*(1+.16*np.exp(-((a-.62)/.30)**2)),np.sin(a)*.040*(1+.55*np.exp(-((a-.62)/.34)**2))),thick=.0040)
# ---------------------------------------------------------------- extras
def chain(k,t,off,C=36,drop=0.,p=4): f=np.clip(ringxz(C)[1],0,1)**p; return np.stack([trunkpt(k,A([t-drop*f[i]]),C,off+.004*(1-f[i]))[0][i] for i in range(C)])
def onfront(k,x,t,off): y,rx,rz,cz=[float(np.squeeze(v)) for v in trunk(k,A([t]),off)]; return A([x,y-abs(x)*float(ss(.86,.97,t))*.16,cz+rz*(max(0,1-min(1,abs(x)/rx)**2.3))**.45])
@piece
def x_scarf():
    K=Kit('x_scarf'); C=40; a=np.arange(C)/C*2*PI; n=10; b=np.arange(n)/n*2*PI
    for j in range(2):
        def ring(k,j=j): B=SH[k]['B']; q=Qh(k); return np.concatenate([np.stack([np.sin(a)*((.070 if j else .066)+math.cos(t)*.022)*q,B-.050+(j*.026+math.sin(t)*.019-.010*np.cos(a)+.003*np.cos(a*7+j))*q,-.010*q+np.cos(a)*((.066 if j else .064)+math.cos(t)*.022)*q],1) for t in list(b)+[0]])
        K.grid('Cloth',n+1,C,ring,W((n+1)*C,('chest',.55),('neck',.45)))
    def tail(k): return [onfront(k,.030,.93,.030),onfront(k,.034,.84,.030),onfront(k,.036,.70,.028),onfront(k,.036,.58,.028)]
    def ribbon(k): c=curve(tail(k),12); w=.024*Qh(k); return np.concatenate([np.stack([c[i]+A([w*u,0,z*.010]) for u,z in((-1,0),(-.9,1),(.9,1),(1,0),(.9,-.4),(-.9,-.4))]) for i in range(12)])
    K.grid('Cloth',12,6,ribbon,W(72,('chest',1)),cap0=True,cap1=True)
    for u in(-.8,-.4,0,.4,.8): rope(K,'Fringe',lambda k,u=u:[tuple(onfront(k,.036,.58,.028)+A([u*.024,.002,.003])),tuple(onfront(k,.036,.58,.028)+A([u*.026,-.022,.004]))],.0032,n=3,C=5,w=CH)
    K.export()
def box(K,mat,at,w,h,d,wt,e=.55,R=10,C=24,rot=None):     # a soft box
    def gen(k):
        c=A(at(k)); q=Qh(k); v=np.linspace(-PI/2+.05,PI/2-.05,R); a=np.arange(C)/C*2*PI; f=lambda x,p:np.sign(x)*np.abs(x)**p; X=np.stack([f(np.cos(v),e)[:,None]*f(np.sin(a),e)*w,np.repeat(f(np.sin(v),e)[:,None]*h,C,1),f(np.cos(v),e)[:,None]*f(np.cos(a),e)*d],2)*q
        if rot is not None: X=X@rot.T
        return flat3(X)+c
    K.grid(mat,R,C,gen,np.tile(wt,(R*C,1)),cap0=True,cap1=True)
@piece
def x_backpack():
    K=Kit('x_backpack'); bk=lambda k,t,o:A([0,float(np.squeeze(trunk(k,A([t]),0.)[0])),float(np.squeeze(trunk(k,A([t]),o)[3]-trunk(k,A([t]),o)[2]))]); q_=lambda f:f
    box(K,'Cloth',lambda k:bk(k,.60,.062),.088,.115,.052,CH); box(K,'Trim',lambda k:bk(k,.48,.118),.064,.050,.022,CH); box(K,'Trim',lambda k:bk(k,.80,.070)+A([0,.012,0]),.080,.030,.050,CH); rope(K,'Trim',lambda k:[tuple(bk(k,.90,.050)+A([x,y,0])*Qh(k)) for x,y in((-.022,0),(-.018,.028),(.018,.028),(.022,0))],.0050,n=10,C=6,w=CH); ball(K,'Metal',lambda k:bk(k,.48,.145)+A([0,.020,0]),.009,CH,6,8)
    for g in(1,-1):
        def strap(k,g=g):
            y=[]
            for t,s,o in((.50,-.4,.024),(.62,.45,.024),(.76,1,.024),(.88,1,.024),(.955,0,.026),(.90,-1,.026)): yy,rx,rz,cz=[float(np.squeeze(v)) for v in trunk(k,A([t]),o)]; x=g*(.058 if abs(s)>.5 else (.050 if s==0 else 0))*SH[k]['ch']; x=g*rx*.97 if abs(s) in(.4,.45) else x; y.append((x,yy-abs(x)*float(ss(.86,.97,t))*.16,cz+(s*rz*(max(0,1-min(1,abs(x)/rx)**2.3))**.45 if abs(s)>.5 else (0 if s==0 else s*rz*.5))))
            return y
        rope(K,'Trim',strap,.0095,n=20,C=8,w=CH,front=A([1.,0,0]),flat=1.)
    K.export()
@piece
def x_necklace():
    K=Kit('x_necklace'); rope(K,'Metal',lambda k:chain(k,.955,.0165,24,.115),.0042,n=60,C=6,closed=True,w=CH,front=A([0,1.,0])); ball(K,'Cloth',lambda k:chain(k,.955,.020,24,.115)[0]+A([0,-.010,.002]),.014,CH,8,12,sq=(1,1.15,.7)); K.export()
@piece
def x_earrings():
    K=Kit('x_earrings')
    for g in(1,-1): e=lambda k,y,g=g:A([g*(SH[k]['hw']*.965+.012),SH[k]['cy']-.20*SH[k]['hh']-(.034+y)*Qh(k),-.002]); ball(K,'Metal',lambda k,e=e:e(k,0),.0075,HD,6,8); ball(K,'Cloth',lambda k,e=e:e(k,.022),.0125,HD,8,10,sq=(1,1.25,1))
    K.export()
@piece
def x_watch():
    K=Kit('x_watch'); e=tr(1.80,1.93,5)
    K.grid('Strap',5,20,lambda k:flat3(limb(k,armpath(k,'R',e),armrad(k,e)+A([.001,.0050,.0055,.0050,.001])+.0125,e,20)),armw('R',e,20))
    def dial(k): p=armpath(k,'R',A([1.865]))[0]; d=armv(-1); o=np.cross(d,A([0,0,1.])); o=-o if o[0]>0 else o; r=float(armrad(k,A([1.865]))[0])+.016; z=A([0,0,1.]); a=np.arange(16)/16*2*PI; return np.concatenate([p+o*(r+h)+(d*np.cos(a)[:,None]+z*np.sin(a)[:,None])*q_*.017 for h,q_ in((-.004,1),(.005,1),(.006,.8))])
    K.grid('Cloth',3,16,dial,np.tile(W(1,('farmR',1)),(48,1)),cap1=True); K.export()
@piece
def x_bag():                                           # a shopping bag in the left hand
    K=Kit('x_bag'); h=lambda k:JT[k]['handL']+armv(1)*.052; hw=W(1,('handL',1)); d=armv(1); X=A([d[1]*-1,d[0],0]); R=np.stack([A([0,0,1.]),-d,np.cross(A([0,0,1.]),-d)],1)
    box(K,'Cloth',lambda k:h(k)+d*.135*Qh(k),.070,.082,.032,hw,e=.30,rot=R); rope(K,'Trim',lambda k:[tuple(h(k)+(d*y+A([0,0,z]))*Qh(k)) for y,z in((.058,-.034),(.012,-.028),(-.004,0),(.012,.028),(.058,.034))],.0045,n=14,C=6,w=hw,front=X); box(K,'White',lambda k:h(k)+d*.135*Qh(k)+(X*.0325 if X[0]>0 else -X*.0325)*Qh(k),.026,.026,.003,hw,rot=R); K.export()
@piece
def x_purse():
    K=Kit('x_purse'); at=lambda k:A([(.118*SH[k]['hi']+.052),.50*SH[k]['B'],.030]); hw=W(1,('hips',.8),('skL',.2)); box(K,'Cloth',at,.034,.050,.062,hw,e=.42); box(K,'Trim',lambda k:at(k)+A([.004,.022,0])*Qh(k),.035,.026,.064,hw,e=.42); ball(K,'Metal',lambda k:at(k)+A([.038,.002,0])*Qh(k),.009,hw,6,8)
    def st(k): p=at(k); f=lambda t,x,o:onfront(k,x*SH[k]['ch'],t,o); b=lambda t,x,o:(lambda v:A([v[0],v[1],2*float(np.squeeze(trunk(k,A([t]),o)[3]))-v[2]]))(onfront(k,x*SH[k]['ch'],t,o)); return [tuple(p+A([-.004,.040,.040])*Qh(k)),tuple(f(.34,.080,.026)),tuple(f(.55,.034,.028)),tuple(f(.76,-.022,.028)),tuple(f(.90,-.060,.028)),tuple((f(.95,-.072,.028)+b(.95,-.072,.028))/2+A([0,.008,0])),tuple(b(.88,-.056,.028)),tuple(b(.66,.004,.028)),tuple(b(.42,.056,.026)),tuple(p+A([-.004,.040,-.040])*Qh(k))]
    rope(K,'Trim',st,.0055,n=40,C=6,w=lambda n,C:(lambda t:W(n*C,('hips',1-t),('chest',t)))(np.repeat(np.interp(np.linspace(0,1,n),[0,.12,.35,.7,.88,1],[0,.1,1,1,.1,0]),C)),front=A([1.,0,0])); K.export()
@piece
def x_tie():
    K=Kit('x_tie'); T=tr(.915,.36,12)
    def tie(k): w=np.interp(tr(0,1,12),[0,.06,.12,.80,1],[.016,.015,.011,.024,.003])*Qh(k)*1.1; return np.concatenate([np.stack([onfront(k,u*w[i],T[i],.0225)+A([0,0,.004*(1-u*u)]) for u in(-1,-.5,0,.5,1)]) for i in range(12)])
    K.grid('Cloth',12,5,tie,trunkw(T,5),closed=False,flip=True); ball(K,'Cloth',lambda k:onfront(k,0,.92,.024),.017,CH,8,10,sq=(1.1,.85,.6)); K.export()
@piece
def x_bowtie(): K=Kit('x_bowtie'); bow(K,'Cloth',lambda k:onfront(k,0,.925,.020),.030,W(1,('chest',.8),('neck',.2)),sc=Qh); K.export()
def rigfile():
    r=lambda v:[round(float(x),4) for x in v]
    json.dump({'v':2,'bones':[[n,BI[p] if p else -1] for n,p in BONES],'joints':{k:[r(JT[k][n]) for n in BN] for k in SHN},'face':{k:r([SH[k]['hw'],SH[k]['hh'],SH[k]['hd'],SH[k]['cy']]) for k in SHN},'h':{k:SH[k]['H'] for k in SHN}},open(OUT+'rig.json','w'),separators=(',',':'))
if __name__=='__main__':
    rigfile(); L=sys.argv[1:] or list(P)
    for n in L: P[n]()
