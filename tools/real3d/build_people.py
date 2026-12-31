from mods import *
MODS={}
def reg(f): MODS[f.__name__]=f; return f
def O(n): return f'proxies/outfit_{n}.pack'
def H(n): return f'proxies/hair_{n}.pack'
MF=lambda P:(P[FV])                                     # corners of every face
CEN=MF(PM).mean(1); FW=W[FV].mean(1); TOP=lambda *n:FW[:,[RI[x+s] for x in n for s in 'LR']].sum(1)
@reg
def body():
    arm=TOP('uarm','farm','hand','thA','thB','ixA','ixB','fgA','fgB'); leg=TOP('thigh','shin','foot','toe'); D=JS['man']; y=CEN[:,1]; part=np.full(len(FV),-1)
    hd=(FW[:,[RI['head'],RI['jaw'],RI['neck'],RI['eyeL'],RI['eyeR']]].sum(1)>.35)|((y>13.75)&(abs(CEN[:,0])<1.25)&(arm<.1)); part[hd]=0; part[(part<0)&(y>13.45)&(abs(CEN[:,0])<.7)&(CEN[:,2]>.3)&(arm<.1)]=7
    for s,k in(('L',1),('R',-1)):
        A,Eb,Hd=D['uarm'+s],D['farm'+s],D['hand'+s]; t=((CEN-A)@(Eb-A))/((Eb-A)@(Eb-A)); u=((CEN-Eb)@(Hd-Eb))/((Hd-Eb)@(Hd-Eb)); m=(arm>.5)&(CEN[:,0]*k>0); part[m&(t>.3)&(u<.0)]=1; part[m&(u>=0)&(u<.86)]=2; part[m&(u>=.86)]=3
    m=(leg>.5); part[m&(y<7.2)&(y>=5.0)]=4; part[m&(y<5.0)&(y>=1.0)]=5; part[m&(y<1.0)]=6; ok=part>=0; F=FV[ok]
    b=Mod('body',lambda k:PS[k],[('Skin',(quads(ok.sum()),F.ravel(),FU[ok].ravel()))],W,UV,{k:(lambda k=k:PM+DX[k]) for k in EX}); b.part=part[ok]; return b
def eyes():                                         # the clear dome over the iris is a piece of its own (its texture corner is the white disc)
    dome=lambda fl,n,of,fv,fu,uv:np.array([uv[fu[a:b],0].mean()>.84 and uv[fu[a:b],1].mean()<.16 for a,b in zip(of[:-1],of[1:])])
    return from_proxy('eyes','proxies/eyes_high-poly.pack',[('Eye',lambda *a:~dome(*a)),('Cornea',dome)],True)
reg(eyes)
@reg
def teeth(): return from_proxy('teeth','proxies/teeth_teeth_base.pack',[('Teeth',None)],True)
for i,n in(('1','eyebrow001'),('2','eyebrow006'),('3','eyebrow010')): MODS['brows'+i]=lambda i=i,n=n:from_proxy('brows'+i,f'proxies/eyebrows_{n}.pack',[('Brows',None)],True)
for i,n in(('1','eyelashes01'),('2','eyelashes03')): MODS['lashes'+i]=lambda i=i,n=n:from_proxy('lashes'+i,f'proxies/eyelashes_{n}.pack',[('Lashes',None)],True)
# ---------- clothes that hug the body: MakeHuman pieces, split and put together again ----------
def px(kit,f,groups,off=0):
    m=from_proxy('x',f,groups); 
    n=len(m.w); q=m.pos('man'); mat=m.parts
    for mn,(sz,fv,fu) in mat:
        o=np.concatenate([[0],np.cumsum(sz)]).astype(int); F=np.array([fv[a:a+4] if b-a==4 else np.append(fv[a:b],fv[b-1]) for a,b in zip(o[:-1],o[1:])]); G=np.array([fu[a:a+4] if b-a==4 else np.append(fu[a:b],fu[b-1]) for a,b in zip(o[:-1],o[1:])]); kit.f.setdefault(mn,[]).append((F+kit.nv,G+kit.nu))
    kit.uv.append(m.uv); kit.nu+=len(m.uv); kit.nv+=n; kit.gen.append(m.pos); kit.w.append(m.w); return m
@reg
def top_tee(): k=Kit(); px(k,O('male_casualsuit06'),[('Cloth',[0])]); return k.mod('top_tee')
@reg
def top_polo(): k=Kit(); px(k,O('male_casualsuit06'),[('Cloth',[0])]); collar(k,'Trim',.42,.74,.32,.35,y0=-.32); onbody(k,'Trim',np.linspace(-.16,.16,4),np.linspace(14.0,12.7,8),.17); return k.mod('top_polo')
@reg
def top_sweater(): k=Kit(); px(k,O('male_casualsuit02'),[('Knit',[1])]); return k.mod('top_sweater')
@reg
def top_hoodie():
    k=Kit(); px(k,O('male_casualsuit02'),[('Cloth',[1])]); R,C=9,34; a=np.linspace(.75,2*np.pi-.75,C); D=JS['man']['neck']; Q=[]
    for i in range(R):                                 # the hood lies folded behind the neck
        t=i/(R-1)*np.pi*1.25; back=np.clip(-np.cos(a),0,1); rr=.82+.62*(1-np.cos(t))/2*(.35+.65*back)+.1; Q.append(np.stack([np.sin(a)*rr*1.06,D[1]-.28+np.sin(t)*(.34+.5*back)-np.cos(a)*.3-.32*(t/np.pi)*back,D[2]+np.cos(a)*rr-.05],1))
    Q=np.concatenate(Q); k.add('Cloth',R,C,lambda s:(Q-D)*((.88 if s in('boy','girl') else .94 if s in('lady','glady') else 1))+JS[s]['neck'],rigid(len(Q),'chest'),False)
    onbody(k,'Cloth',np.linspace(-1.25,1.25,14),np.linspace(11.0,9.6,7),.32)
    for s in(-1,1): q,r,c=tube([[s*.32,13.9-.17*i+ (0 if i else .1),0] for i in range(9)],.035,6); q=q.reshape(-1,3); z=np.array([(BVH.ray_cast(Vector((x,y,8)),Vector((0,0,-1)))[0] or Vector((0,0,1.2)))[2] for x,y,_ in q]); q[:,2]+=z+.24; patch(k,'White',q,r,c,True)
    return k.mod('top_hoodie')
@reg
def top_jacket(): k=Kit(); px(k,O('male_casualsuit05'),[('Jacket',[1,0]),('Under',[2])]); return k.mod('top_jacket')
@reg
def top_shirt(): k=Kit(); px(k,O('male_casualsuit03'),[('Shirt',[0])]); return k.mod('top_shirt')
@reg
def top_blouse(): k=Kit(); px(k,O('female_elegantsuit01'),[('Shirt',[1])]); return k.mod('top_blouse')
def suitgroups(kind):
    from PIL import Image
    im=np.asarray(Image.open(TX+'outfit_male_elegantsuit01.jpg').convert('RGB').resize((1024,1024)),float).mean(2)
    def f(fl,n,of,fv,fu,uv):
        t=np.zeros(len(n),int); X=mh.fit(O('male_elegantsuit01'),PM)
        for i,(a,b) in enumerate(zip(of[:-1],of[1:])):
            q=uv[fu[a:b]]*1023; x0,x1=int(q[:,0].min()),int(q[:,0].max())+2; y0,y1=int(1023-q[:,1].max()),int(1023-q[:,1].min())+2; l=im[y0:y1,x0:x1].mean(); neck=.33<q[:,0].mean()/1023<.5 and q[:,1].mean()/1023>.84; t[i]=(1 if l>185 or abs(X[fv[a:b],0]).min()>.6 else 2 if l>45 else 0) if neck else 1 if l>120 else 0
        return (fl==1)&(t==kind)
    return f
@reg
def top_suit(): k=Kit(); px(k,O('male_elegantsuit01'),[('Suit',suitgroups(0)),('White',suitgroups(1)),('Tie',suitgroups(2))]); return k.mod('top_suit')
@reg
def top_overalls(): k=Kit(); px(k,O('male_worksuit01'),[('Overall',[2,1]),('Cloth',[0]),('Metal',[3,4,5])]); return k.mod('top_overalls')
@reg
def top_dress():
    k=Kit(); X=mh.fit(O('aethelraed_flapper_dress'),PM); m=px(k,O('aethelraed_flapper_dress'),[('Dress',lambda fl,n,of,fv,fu,uv:np.array([not(abs(X[fv[a:b],0]).max()>2.15 and X[fv[a:b],1].mean()<11.2) for a,b in zip(of[:-1],of[1:])]))]); q=m.pos('man'); w=k.w[0]; f=np.clip((12.4-q[:,1])/1.,0,1); a=w[:,ARM].sum(1)*f; w[:,ARM]*=(1-f)[:,None]; w[:,RI['hips']]+=a; return k.mod('top_dress')
@reg
def top_summer(): k=Kit(); px(k,O('wdg_mycenaean_tunic'),[('Tunic',None)]); return k.mod('top_summer')
SWF=O('male_casualsuit02')
def robes(name,hem,wide,mat='Robe',trim=None,loose=.16,flare=.9,seed=1):
    """shoulders and sleeves of a real garment (sleeves opened towards the wrist); the long skirt grows out of it under the arms"""
    k=Kit(); Q=mh.fit(SWF,PM); mat='RobeTop'
    def open_(q,sh):
        q=q.copy(); D=JS[sh]
        for s in 'LR':
            E,H_=D['farm'+s],D['hand'+s]; ax=H_-E; L=np.linalg.norm(ax); ax=ax/L; m=(q[:,0]*(1 if s=='L' else -1)>D['uarmL'][0]*1.5); v=q-E; t=v@ax/L; r=v-(t*L)[:,None]*ax; f=np.clip((t+.15)/1.15,0,1.2)**1.4*wide*.75*m; n=np.linalg.norm(r,axis=1,keepdims=True)+1e-6; q=q+r/n*f[:,None]*.75+np.array([0,-1,0])*f[:,None]*.45
        return q
    m=px_cut(k,SWF,[('RobeTop',[1])],lambda n,of,fv:np.array([Q[fv[a:b],1].mean()>12.12 or abs(Q[fv[a:b],0]).min()>2.6 for a,b in zip(of[:-1],of[1:])]),open_)
    li=edgeloop(m,12.3); print(name,'edge',len(li)); robe(k,mat,hem,loose=loose,flare=flare,seed=seed,loop=(m.pos,li,m.w[li]))
    collar(k,trim or mat,.3,.76,0,.05,y0=-.32,tilt=.42,thick=.07); return k
def px_cut(kit,f,groups,cut,deform=None):
    m=from_proxy('x',f,groups,cut=cut,deform=deform)
    for mn,(sz,fv,fu) in m.parts: assert (sz==4).all(); kit.f.setdefault(mn,[]).append((fv.reshape(-1,4)+kit.nv,fu.reshape(-1,4)+kit.nu))
    kit.uv.append(m.uv); kit.nu+=len(m.uv); kit.nv+=len(m.w); kit.gen.append(m.pos); kit.w.append(m.w); return m
@reg
def top_abaya(): return robes('abaya',.022,.55,flare=.62,seed=4).mod('top_abaya')
@reg
def top_gandoura():
    k=robes('gandoura',.06,.5,trim='Gold',seed=2,loose=.22,flare=.42); trimline(k,.62); return k.mod('top_gandoura')
def ringtrim(k,mat,g,row,off,w):                # a braid round the hem: follows the robe's own rows
    R=k.rb[1]
    def gen(s): q=g(s).reshape(-1,R,3); a=q[row]; b=q[row+1] if row+1<len(q) else a+(a-q[row-1]); c=np.array([0,0,0]); d=a*[1,0,1]; d/=np.linalg.norm(d,axis=1,keepdims=True); return np.concatenate([a+d*off,a+(b-a)*w*.5+d*off*1.5,a+(b-a)*w+d*off])
    k.add(mat,3,R,gen,np.concatenate([k.rb[2][row]]*3))
def trimline(k,y1):
    g=k.rb[0]; ringtrim(k,'Gold',g,28,.05,.55)
    def gen(s): q=g(s).reshape(-1,k.rb[1],3); d=np.array([0,0,1.]); return np.concatenate([q[0:14,j]+d*(.05 if j else .09) for j in(-1,0,1)]).reshape(-1,3)*np.array([.55,1,1])
    w=k.rb[2]; k.add('Gold',3,14,gen,np.concatenate([w[0:14,j] for j in(-1,0,1)]),False,flip=True)
@reg
def top_kaftan():
    k=robes('kaftan',.022,.75,trim='Gold',seed=6,flare=.7,loose=.1); trimline(k,.5); g=k.rb[0]
    def belt(s): q=g(s).reshape(-1,k.rb[1],3); y=JS[s]['spine'][1]+.55; i=int(np.argmin(abs(q[:,0,1]-y))); a=q[i]; d=a*[1,0,1]; d/=np.linalg.norm(d,axis=1,keepdims=True); return np.concatenate([a+d*o+[0,h,0] for h,o in((.42,.02),(.36,.13),(-.36,.13),(-.42,.02))])
    k.add('Gold',4,k.rb[1],belt,rigid(4*k.rb[1],'spine')); return k.mod('top_kaftan')
@reg
def top_burnous():
    k=robes('burnous',.06,.4,seed=9,loose=.14,flare=.4); R,C=24,60; op=.42; th=np.linspace(op,2*np.pi-op,C); g0=k.rb[0]
    def cape(s):
        q=g0(s).reshape(30,k.rb[1],3); D=JS[s]; o=np.zeros((R,C,3)); tt=th/(2*np.pi)*k.rb[1]
        for i in range(R):
            y=i/(R-1)*27+0.; j=int(y); f=y-j; row=q[j]*(1-f)+q[j+1]*f; a=tt.astype(int)%k.rb[1]; b=(a+1)%k.rb[1]; u=(tt%1)[:,None]; p=row[a]*(1-u)+row[b]*u; d=p*[1,0,1]; n=np.linalg.norm(d,axis=1,keepdims=True); w=.16+.95*np.sin(min(1,i/9)*np.pi/2)*abs(np.sin(th))[:,None]**1.2+.12*np.cos(11*th+1)[:,None]*min(1,i/9); o[i]=p+d/n*w
        return o.reshape(-1,3)
    M=cape('man'); w=np.zeros((R*C,len(RIG)),np.float32); w[:]=k.rb[2][np.clip((np.repeat(np.arange(R),C)/(R-1)*27).astype(int),0,29),np.tile((th/(2*np.pi)*k.rb[1]).astype(int)%k.rb[1],R)]
    k.add('Cape',R,C,cape,w,False); R2,C2=8,30; a=np.linspace(1.1,2*np.pi-1.1,C2); D=JS['man']['neck']; Q=np.concatenate([np.stack([np.sin(a)*(.95+.75*(1-np.cos(t))/2),D[1]-.3+np.sin(t)*.75-np.cos(a)*.3-t*.18,D[2]+np.cos(a)*(.95+.95*(1-np.cos(t))/2)-.1],1) for t in np.linspace(0,np.pi*1.2,R2)]); k.add('Cape',R2,C2,lambda s:(Q-D)*(.88 if s in('boy','girl') else 1)+JS[s]['neck'],rigid(len(Q),'chest'),False); return k.mod('top_burnous')
# ---------- below the belt ----------
@reg
def bot_pants(): k=Kit(); px(k,O('male_elegantsuit01'),[('Pants',[0])]); return k.mod('bot_pants')
@reg
def bot_jeans(): k=Kit(); px(k,O('male_casualsuit04'),[('Jeans',[1])]); return k.mod('bot_jeans')
@reg
def bot_shorts():
    f=O('male_casualsuit04'); Q=mh.fit(f,PM); m=from_proxy('bot_shorts',f,[('Jeans',[1])],cut=lambda n,of,fv:np.array([Q[fv[a:b],1].mean()>4.9 for a,b in zip(of[:-1],of[1:])])); return m
@reg
def bot_skirt(): k=Kit(); px(k,O('female_elegantsuit01'),[('Pants',[0])]); return k.mod('bot_skirt')
@reg
def bot_maxi():
    k=Kit(); robe(k,'Robe',.06,loose=.05,flare=.5,seed=11,top=11.6); m=k.mod('x'); D=JS['man']; q=m.pos('man'); keep=lambda F:q[F].mean(1)[:,1]<D['spine'][1]+.7
    mn,(sz,fv,fu)=m.parts[0]; F=fv.reshape(-1,4); G=fu.reshape(-1,4); ok=keep(F); return Mod('bot_maxi',m.pos,[(mn,(quads(ok.sum()),F[ok].ravel(),G[ok].ravel()))],m.w,m.uv)
# ---------- shoes ----------
for n,p,mt in(('sneakers','shoes05',[0,1]),('boots','shoes02',[0,1]),('heels','shoes03',[5,11]),('leather','shoes04',None)): MODS['shoe_'+n]=lambda n=n,p=p,mt=mt:from_proxy('shoe_'+n,f'proxies/shoes_{p}.pack',[('Shoe',mt)]+([('Sock',[2,3])] if n in('sneakers','boots') else []))
@reg
def shoe_sandals():
    k=Kit(); 
    for s in(1,-1):
        ft=BODY[(PM[BODY][:,1]<1.0)&(PM[BODY][:,0]*s>0)]; P=PM[ft]; zs=np.linspace(P[:,2].min()+.02,P[:,2].max()-.02,16); L=[];Rr=[]
        for z in zs: q=P[abs(P[:,2]-z)<.22]; L.append(q[:,0].min()-.03); Rr.append(q[:,0].max()+.03)
        L=smooth(np.array(L),2,0,False); Rr=smooth(np.array(Rr),2,0,False); rows=[]
        for x0,x1,z in zip(L,Rr,zs): u=np.linspace(0,1,7); rows.append(np.concatenate([np.stack([x0+(x1-x0)*u,np.full(7,.03),np.full(7,z)],1),np.stack([x1+(x0-x1)*u,np.full(7,-.16),np.full(7,z)],1)]))
        Q=np.concatenate(rows); w=rigid(len(Q),'foot'+('L' if s>0 else 'R')); fr=Q[:,2]>P[:,2].max()-.75; w[fr]=rigid(fr.sum(),'toe'+('L' if s>0 else 'R')); b=bind(Q); k.add('Leather',16,14,lambda sh,Q=Q,b=b:carry(Q,PS[sh],b),w)
        for z in(P[:,2].max()-.85,P[:,2].max()-1.25,P[:,2].min()+1.0):
            a=np.linspace(-np.pi*.08,np.pi*1.08,15); cx=(P[abs(P[:,2]-z)<.25][:,0]).mean(); Q=[]
            for dz in(-.14,.14):
                for t in a:
                    d=Vector((np.cos(t),np.sin(t),0)); o=Vector((cx,.12,z+dz)); h=BVH.ray_cast(o+d*3,-d)[0]; h=h if h and (h-o).length<1.6 else o+d*.5; Q.append(np.array(h)+np.array(d)*.05)
            patch(k,'Leather',np.array(Q),2,15)
    return k.mod('shoe_sandals')
# ---------- hair ----------
HB=headbox
for n,p in(('short','short02'),('crop','culturalibre_hair_02'),('spiky','culturalibre_hair_05'),('bob','toigo_blunt_bob'),('long','long01'),('pony','ponytail01'),('buns','elvs_reverse_french_braid_bun'),('braids','elvs_double_mh_braid'),('side','short03'),('topknot','rehmanpolanski_hair_bun_brown'),('wavy','culturalibre_hair_01'),('fade','short01'),('slick','short04'),('swept','bob02'),('plait','elvs_french_braid_variation'),('curled','toigo_curled_under_bob'),('fringe','toigo_blunt_bob_with_bangs')):
    def mk(n=n,p=p):
        m=from_proxy('hair_'+n,H(p),[('Hair',None)]); q=m.pos('man'); ch=HM0[1]+.4; t=np.clip((ch-q[:,1])/1.6,0,1); t2=np.clip((ch-1.6-q[:,1])/2.0,0,1); w=np.zeros_like(m.w); w[:,RI['head']]=1-t; w[:,RI['hairA']]=t*(1-t2); w[:,RI['hairB']]=t*t2; m.w=w; return m
    MODS['hair_'+n]=mk
def puff(name,k0,up):
    def d(Q,s): a,b=HB(PS[s]); c=np.array([0,b[1]-1.15,(a[2]+b[2])/2-.1]); v=Q-c; r=np.linalg.norm(v,axis=1,keepdims=True); f=np.clip((v[:,1:2]/r+.35)/1.0,0,1); g=np.clip((.9-v[:,2:3]/r),0,1); return c+v*(1+k0*f*g)+[0,up,0]*f*g
    return from_proxy(name,H('afro01'),[('Hair',None)],deform=d)
MODS['hair_curly']=lambda:puff('hair_curly',.16,.05); MODS['hair_afro']=lambda:puff('hair_afro',.42,.12)
@reg
def hair_mohawk():
    def d(Q,s): a,b=HB(PS[s]); x=Q[:,0:1]; f=np.exp(-(x/.28)**2)*np.clip((Q[:,1:2]-(b[1]-1.1))/.8,0,1); return Q+f*np.array([0,.75,-.12])-np.sign(x)*(1-f)*0
    return from_proxy('hair_mohawk',H('culturalibre_hair_02'),[('Hair',None)],deform=d)
@reg
def hair_locs():
    k=Kit(); g=np.random.default_rng(5); px(k,H('short04'),[('Hair',None)])
    for i in range(46):
        a=g.uniform(-2.45,2.45)+np.pi; e=g.uniform(.15,1.25); p=skull(np.array([[np.cos(e)*np.sin(a),np.sin(e),np.cos(e)*np.cos(a)]]),.05)[0]; L=g.uniform(1.5,2.5); P=[p]; v=(p-HO)*.32; 
        for j in range(8): v=v*.72+np.array([0,-.2*L/2,0]); n=P[-1]+v*.62; h=(n-HO)*[1,0,1]; r=np.linalg.norm(h); n=n+h/(r+1e-6)*max(0,1.02-r) if n[1]>HM0[1]-.2 else n; P.append(n)
        q,r,c=tube(P,np.linspace(.105,.075,9),7); f,w=head(q); t=np.clip((HM0[1]+.4-q[:,1])/1.8,0,1); w=w*(1-t)[:,None]; w[:,RI['hairA']]+=t; k.add('Locs',r,c,f,w)
    return k.mod('hair_locs')
# ---------- hats, scarves, glasses ----------
def hat(f): MODS['hat_'+f.__name__]=lambda:(lambda k:(f(k),k)[1].mod('hat_'+f.__name__))(Kit()); return f
BR=HM1[1]-1.12                                        # where a hat sits (above the brows)
def cap_(k,mat,off,elev,R=12,C=40,tilt=0): q=dome(R,C,elev,off,tilt); g,w=head(q); k.add(mat,R,C,g,w,flip=True); return q.reshape(R,C,3)
def rim(k,mat,ring,r): q,a,b=tube(np.concatenate([ring,ring[:1]]),r,8,(0,1,0)); g,w=head(q); k.add(mat,a,b,g,w)
def disc(k,mat,ring,fn,R=6,th=.05):                    # a brim: rows going out from a ring
    C=len(ring); o=[]
    for t in list(np.linspace(0,1,R))+list(np.linspace(1,0,R)): o.append(fn(ring,t)+np.array([0,-th if len(o)>=R else 0,0]))
    q=np.concatenate(o); g,w=head(q); k.add(mat,2*R,C,g,w,flip=True)
EL=lambda C,f:np.array([f(a) for a in np.arange(C)/C*2*np.pi])
@hat
def cap(k):
    q=cap_(k,'Hat',.16,EL(40,lambda a:.3+.2*np.cos(a))); r=q[-1]; rim(k,'Hat',r,.045); f=[r[j%40] for j in range(-9,10)]; f=np.array(f); o=[]
    for t in np.linspace(0,1,7): x=f[:,0]; e=1-(x/1.0).clip(-1,1)**2; o.append(f+np.stack([x*.1*t,-.34*t*t+.05*t-(x**2)*.12*t,(.05+1.05*e**.5)*t],1))
    top=np.concatenate(o); q=np.concatenate([top,top[::-1]*1-[0,.06,0]]).reshape(14,19,3); q[7:]=q[7:,::-1]; g,w=head(q.reshape(-1,3)); k.add('Hat',14,19,g,w,False,flip=True); box(k,'Hat',(0,HM1[1]+.17,HO[2]),(.16,.09,.16),head,1.)
@hat
def beanie(k): q=cap_(k,'Knit',.2,EL(40,lambda a:.2+.26*np.cos(a))); r=q[-1]; q2=np.concatenate([(r-[0,HO[1],HO[2]])*s+[0,HO[1]+h,HO[2]] for s,h in((1.0,-.05),(1.07,-.02),(1.09,.2),(1.07,.42),(1.0,.46))]); g,w=head(q2); k.add('Knit',5,40,g,w); box(k,'Pom',(0,HM1[1]+.42,HO[2]),(.62,.58,.62),head,1.)
def scarfhead(k,mat,loose,seed):
    C=48; g=np.random.default_rng(seed); 
    def el(a): f=(1+np.cos(a))/2; return -.95 if f<.62 else -.95+(f-.62)/.38*1.62
    q=dome(20,C,EL(C,el),.13+loose,0,2).reshape(20,C,3); a=np.arange(C)/C*2*np.pi; ph=g.uniform(0,6,3); fold=.035*np.cos(9*a+ph[0])+.03*np.cos(14*a+ph[1]); q[8:]+= (q[8:]-HO)*(fold[None,:,None]*np.linspace(0,1,12)[:,None,None]); f,w=head(q.reshape(-1,3)); k.add(mat,20,C,f,w,flip=True); rim(k,mat,smooth(q[-1],2,0,True),.075)
    D=JS['man']; R=15; th=a; f=SWF; c,fl,_=mh.parts(f); _,ar=mh.pack(f); n,of,fv,fu,uv=mh.faces(ar); sv=np.unique(np.concatenate([fv[of[i]:of[i+1]] for i in np.nonzero(fl==1)[0]])); T=np.concatenate([mh.fit(f,PM)[sv],PM[TORSO]]); rows=[]; m=np.zeros(C); tt=np.linspace(0,1,R)
    drop=(2.9+loose*4)*(.7+.3*np.cos(th)**2); T=T[abs(T[:,0])<1.8]
    for t in tt:                                       # from under the chin, over the shoulders, to the chest
        y0=HM0[1]+.55; row=[]
        for j,x in enumerate(th):
            y=y0-t*drop[j]; q=T[abs(T[:,1]-y)<.35]; d=np.array([np.sin(x),np.cos(x)]); r=max(.0,((q[:,[0,2]]-[0,D['neck'][2]])@d)[(abs((q[:,[0,2]]-[0,D['neck'][2]])@np.array([d[1],-d[0]]))<.45)].max(initial=0)) if t>.12 else .8; row.append(max(r,.82 if t<.3 else 0))
        r=smooth(np.array(row),7,0,True); m=np.maximum(m*.97,r) if t>.12 else r; rr=m+.12+.12*t+.13*np.exp(-((t-.32)/.16)**2)+(.075*np.cos(6*th+ph[2]+5*t)+.05*np.cos(11*th+8*t+1))*sm(t*2.2); rr=np.minimum(rr,.98+2.6*t)+(.1+.2*sm((np.cos(th)-.1)*1.5))*sm(t*2-.6); rows.append(np.stack([np.sin(th)*rr,y0-t*drop+.1*np.cos(th*2),np.cos(th)*rr+D['neck'][2]+.12*(1-t)*np.cos(th)],1))
    Q=np.concatenate(rows); w=np.zeros((len(Q),len(RIG)),np.float32); t=np.repeat(tt,C); w[:,RI['head']]=np.clip(1-t*5,0,1); w[:,RI['neck']]=np.clip(1-abs(t-.22)*4.5,0,1); w[:,RI['chest']]=np.clip((t-.25)*3,.02,1); sh=np.clip(abs(Q[:,0])-1.1,0,1)*np.clip((t-.4)*3,0,1)*.6; w/=w.sum(1,keepdims=True); w*=1-sh[:,None]; w[:,RI['clavL']]+=sh*(Q[:,0]>0); w[:,RI['clavR']]+=sh*(Q[:,0]<=0); b=JS['man']
    def gen(s): d=JS[s]; f=(headbox(PS[s])[1]-headbox(PS[s])[0])[0]/(HM1-HM0)[0]; sw=np.linalg.norm(d['uarmL']-d['uarmR'])/np.linalg.norm(b['uarmL']-b['uarmR']); u=t[:,None]; sc=(f*(1-u)+sw*u); return (Q-b['neck'])*np.concatenate([sc,sc,sc],1)+d['neck']
    k.add(mat,R,C,gen,w); return gen
@hat
def hijab(k): scarfhead(k,'Hijab',0,3)
@hat
def shayla(k):
    scarfhead(k,'Hijab',.1,8); xs=np.linspace(.15,1.35,7); onbody(k,'Hijab',xs,np.linspace(13.4,10.2,12),.55)
@hat
def bow(k):
    c=np.array([.62,HM1[1]-.18,HO[2]+.45]); 
    for s in(-1,1): q,r,cc=tube([c+[s*x,.1*np.sin(x*4)+x*.1,0] for x in np.linspace(0,.62,8)],np.array([.06,.14,.22,.27,.28,.25,.17,.05]),12,(0,1,0),.55); g,w=head(q); k.add('Hat',r,cc,g,w)
    box(k,'Hat',c,(.17,.2,.2),head,.8)
@hat
def band(k):
    a=np.linspace(-1.75,1.75,30); q=[]
    for z in(-.13,-.1,.1,.13): q.append(skull(np.stack([np.sin(a),np.cos(a),np.full(30,.12+z)],1),.17 if abs(z)<.12 else .1))
    g,w=head(np.concatenate(q)); k.add('Hat',4,30,g,w,False)
@hat
def headphones(k):
    a=np.linspace(-1.62,1.62,30); p=skull(np.stack([np.sin(a),np.cos(a),np.full(30,.0)],1),.24); q,r,c=tube(p,.07,8,(0,0,1),1.8); g,w=head(q); k.add('Black',r,c,g,w)
    for s in(0,-1): e=p[s]*1.0; box(k,'Hat',e+[0,-.1,0],(.34,.82,.7),head,.6); box(k,'Black',e+[-np.sign(e[0])*.16,-.1,0],(.2,.74,.62),head,.8)
@hat
def chef(k):
    C=40; q=dome(4,C,EL(C,lambda a:.34+.12*np.cos(a)),.14).reshape(4,C,3)[-1]; rows=[q+[0,h,0] for h in(0,.35,.75)]; g=np.random.default_rng(1); a=np.arange(C)/C*2*np.pi; c=np.array([0,0,HO[2]])
    for h,s in((.95,1.12),(1.25,1.32),(1.6,1.34),(1.85,1.12),(1.95,.7),(1.93,.05)): rows.append((q-c)*[s*1,1,s*1]*np.array([1,1,1])+c+[0,h,0]+np.stack([np.sin(a)*.06*np.cos(9*a),0*a,np.cos(a)*.06*np.cos(9*a)],1)*(s>.3))
    g,w=head(np.concatenate(rows)); k.add('White',len(rows),C,g,w,flip=True)
@hat
def beret(k):
    C=40; q=dome(4,C,EL(C,lambda a:.34+.14*np.cos(a)),.1).reshape(4,C,3)[-1]; c=np.array([0,0,HO[2]]); a=np.arange(C)/C*2*np.pi; rows=[]
    for h,s in((0,1.0),(.1,1.14),(.28,1.36),(.45,1.4),(.6,1.25),(.7,.8),(.72,.04)): rows.append((q-c)*[s,1,s]+c+[0,h,0]+np.stack([0*a+.18*h,-.35*np.sin(a)*h,0*a],1))
    g,w=head(np.concatenate(rows)); k.add('Felt',len(rows),C,g,w,flip=True); q,r,cc=tube([[.12,HM1[1]+.12+i*.06,HO[2]] for i in range(5)],.03,6); g,w=head(q); k.add('Felt',r,cc,g,w)
@hat
def sunhat(k):
    q=cap_(k,'Straw',.13,EL(48,lambda a:.3+.14*np.cos(a)),12,48); r=q[-1]; c=np.array([0,0,HO[2]]); disc(k,'Straw',r,lambda R,t:(R-c)*[1+.95*t,1,1+.95*t]+c+np.stack([0*R[:,0],-.32*t*t+.07*np.cos(3*np.arctan2(R[:,0],R[:,2]-HO[2]))*t,0*R[:,0]],1),8); rim(k,'Hat',(r-c)*[1.02,1,1.02]+c+[0,.13,0],.1)
def drum(k,mat,h,off,top=.95): C=44; q=dome(4,C,EL(C,lambda a:.34+.12*np.cos(a)),off).reshape(4,C,3)[-1]; c=np.array([0,0,HO[2]]); g,w=head(np.concatenate([(q-c)*[s,1,s]+c+[0,y,0] for y,s in((-.12,.99),(0,1.),(h*.5,.985),(h-.06,top),(h,top-.05),(h+.04,top*.6),(h+.05,.03))])); k.add(mat,7,C,g,w,flip=True); return q
@hat
def chechia(k): drum(k,'Felt',.98,.1)
@hat
def kufi(k): q=drum(k,'Hat',.8,.09); c=np.array([0,0,HO[2]]); rim(k,'Gold',(q-c)*[1.0,1,1.0]+c+[0,.32,0],.035)
for n in('fedora01',): MODS['hat_fedora']=lambda n=n:from_proxy('hat_fedora','proxies/hat_fedora01.pack',[('Felt2',None)])
@hat
def flowers(k):
    a=np.linspace(-1.9,1.9,13)
    p=skull(np.stack([np.sin(a),np.full(13,.62),np.cos(a)],1),.2); q,r,c=tube(p,.045,6,(0,1,0)); g,w=head(q); k.add('Leaf',r,c,g,w)
    for i,(o,t) in enumerate(zip(p,a)):
        n=(o-HO)/np.linalg.norm(o-HO); u=np.cross(n,[0,1,0]); u/=np.linalg.norm(u); v=np.cross(n,u); box(k,'Gold',o+n*.06,(.12,.12,.12),head,1.,None,5,8)
        for j in range(5): b=j/5*2*np.pi+i; d=np.cos(b)*u+np.sin(b)*v; M=np.stack([d,n,np.cross(d,n)],1); box(k,'Hat' if i%2 else 'White',o+d*.15+n*.04,(.24,.06,.19),head,1.,M,4,6)
@hat
def crown(k): C=40; q=dome(4,C,.5,.12).reshape(4,C,3)[-1]; a=np.arange(C); h=.35+.32*abs(((a%8)/4)-1); g,w=head(np.concatenate([q+[0,-.02,0],q*[1.03,1,1.03]+[0,0,0],q*[1.05,1,1.05]+np.stack([0*h,h,0*h],1),q*[1.02,1,1.02]+np.stack([0*h,h,0*h],1),q+[0,.02,0]])); k.add('Gold',5,C,g,w,flip=True)
EY=(JS['man']['eyeL']+JS['man']['eyeR'])/2; EX_=abs(JS['man']['eyeL'][0]); FZ=PM[HL][:,2].max()
def specs(name,shape,lens,fr):
    def f():
        k=Kit(); z=FZ-.42
        for s in(-1,1):
            c=np.array([s*(EX_+.03),EY[1]-.03,z]); a=np.linspace(0,2*np.pi,29)[:-1]; x,y=shape(a,s); p=np.stack([c[0]+x,c[1]+y,z-.1*(x*s)**1+0*a-.05*np.clip(x*s,0,1)],1); q,r,cc=tube(np.concatenate([p,p[:1]]),.03,6,(0,0,1)); g,w=head(q); k.add(fr,r,cc,g,w); g,w=head(np.concatenate([p,np.tile(p.mean(0),(28,1))])); k.add(lens,2,28,g,w,flip=True)
            q,r,cc=tube([[s*(EX_+.03+np.abs(x).max()),EY[1]+.1,z-.1],[s*.78,EY[1]+.1,z-.35],[s*.83,EY[1]+.06,z-1.0],[s*.82,EY[1]-.12,z-1.45]],.028,6,(0,1,0)); g,w=head(q); k.add(fr,r,cc,g,w)
        q,r,cc=tube([[-.13,EY[1]+.03,z+.0],[0,EY[1]+.08,z+.05],[.13,EY[1]+.03,z+.0]],.026,6,(0,1,0)); g,w=head(q); k.add(fr,r,cc,g,w); return k.mod('glasses_'+name)
    MODS['glasses_'+name]=f
ell=lambda n,rx,ry:lambda a,s:(np.sign(np.cos(a))*abs(np.cos(a))**n*rx,np.sign(np.sin(a))*abs(np.sin(a))**n*ry)
specs('round',ell(1,.25,.24),'Glass','Frame'); specs('square',ell(.45,.27,.19),'Glass','Frame'); specs('sun',ell(.75,.29,.25),'DarkGlass','Black'); specs('cat',lambda a,s:(np.cos(a)*.27,np.sin(a)*.19+np.clip(np.cos(a)*s,0,1)*np.clip(np.sin(a)+.6,0,1)*.12),'Glass','Frame')
# ---------- extras ----------
def ex(f): MODS['x_'+f.__name__]=lambda:(lambda k:(f(k),k)[1].mod('x_'+f.__name__))(Kit()); return f
def neckgen(Q,b='chest'): D=JS['man']['neck']; return (lambda s:(Q-D)*(.86 if s in('boy','girl') else .93 if s in('lady','glady') else 1)+JS[s]['neck']),rigid(len(Q),b)
def ngen(Q): return neckgen(Q)
@ex
def scarf(k):
    D=JS['man']['neck']; a=np.linspace(0,4*np.pi,70); p=np.stack([np.sin(a)*(.92+.05*a/12),D[1]+.12-np.cos(a)*.22+.16*np.sin(a*.5),D[2]+np.cos(a)*(.95+.05*a/12)+.08],1); th=.24+.035*np.sin(a*3.1); q,r,c=tube(p,th,14,(0,1,0),1.25); g,w=ngen(q); k.add('Knit',r,c,g,w); onbody(k,'Knit',np.linspace(.2,.95,7),np.linspace(14.0,11.2,12),.4)
@ex
def backpack(k):
    g=lambda Q:bound(Q); box(k,'Pack',(0,12.1,-2.15),(2.7,3.7,1.25),g,.42); box(k,'Pack',(0,11.2,-2.85),(2.0,1.4,.5),g,.45); box(k,'Trim',(0,11.75,-3.0),(1.7,.1,.3),g,.6)
    for s in(-1,1):
        p=[]; 
        for t in np.linspace(0,1,16): a=t*np.pi; y=14.05-1.0*0-(1-np.sin(a))*2.6*(t>.0); y=[11.0+3.1*np.sin(min(1,t*1.15)*np.pi/2)][0] if t<.6 else 14.1-(t-.6)/.4*1.0; front=t<.6; o=Vector((s*(.95+.15*np.sin(a)),y,8 if front else -8)); h=BVH.ray_cast(o,Vector((0,0,-1 if front else 1)))[0]; p.append(np.array(h)+[0,.12 if .5<t<.7 else 0,.2 if front else -.2])
        q,r,c=tube(smooth(np.array(p),2,0,False),.06,8,(1,0,0),4.0); b,w=bound(q); k.add('Trim',r,c,b,w)
@ex
def necklace(k):
    p=[]; 
    for a in np.linspace(0,2*np.pi,40): f=(1+np.cos(a))/2; o=np.array([np.sin(a)*.82,14.75-1.15*f**1.5,.1+np.cos(a)*.8]); h=BVH.find_nearest(Vector(o)); o=np.array(h[0])+np.array(h[1])*.2; p.append(o)
    p=smooth(np.array(p),2,0,True); q,r,c=tube(p,.035,6,(0,1,0)); g,w=bound(q); k.add('Gold',r,c,g,w); box(k,'Gem',p[0]+[0,-.14,.05],(.2,.24,.12),bound,1.)
EAR=PM[BODY][(PM[BODY][:,1]>HM0[1]+.5)&(PM[BODY][:,1]<HM1[1]-.8)]; EAR=EAR[np.argmax(EAR[:,0])]
@ex
def earrings(k): [ (lambda q:(lambda g:k.add('Gold',q[1],q[2],*g))(head(q[0])))(tube([[s*(EAR[0]-.08)+np.sin(a)*0,EAR[1]-.62-.13+np.cos(a)*.13,EAR[2]+np.sin(a)*.13-.05] for a in np.linspace(0,2*np.pi,16)],.028,6,(1,0,0))) or box(k,'Gem',(s*(EAR[0]-.08),EAR[1]-.95,EAR[2]-.05),(.13,.16,.13),head,1.) for s in(-1,1)]
@ex
def watch(k):
    A,Bb=JS['man']['farmL'],JS['man']['handL']; d=(Bb-A)/np.linalg.norm(Bb-A); c=A+(Bb-A)*.88; up=np.array([0,1.,0]); u=np.cross(d,up); u/=np.linalg.norm(u); v=np.cross(u,d); Q=[]
    for z in(-.1,.1):
        for a in np.arange(20)/20*2*np.pi: e=np.cos(a)*u+np.sin(a)*v; h=BVH.ray_cast(Vector(c+d*z+e*1.2),Vector(-e))[0]; Q.append((np.array(h) if h else c+e*.3)+e*.04)
    g,w=bound(np.array(Q)); k.add('Black',2,20,g,w); M=np.stack([u,v,d],1); h=np.array(BVH.ray_cast(Vector(c+v*1.2),Vector(-v))[0]); box(k,'Metal',h+v*.07,(.36,.1,.36),bound,.8,M); box(k,'Gem',h+v*.12,(.27,.05,.27),bound,.9,M)
@ex
def tie(k):
    ys=np.linspace(14.15,10.4,16); w=np.interp(ys,[10.4,10.75,11.2,14.0,14.15],[.04,.42,.4,.2,.18]); Q=[]
    for y,ww in zip(ys,w):
        for x in np.linspace(-1,1,5): h=BVH.ray_cast(Vector((x*ww,y,8)),Vector((0,0,-1)))[0]; Q.append([x*ww,y,h[2]+.27-.05*abs(x)])
    q=smooth(np.array(Q).reshape(16,5,3),2,0,False); patch(k,'Tie',q.reshape(-1,3),16,5); box(k,'Tie',(0,14.2,JS['man']['neck'][2]+.98),(.34,.32,.26),ngen,.7)
@ex
def bowtie(k):
    c=np.array([0,14.22,JS['man']['neck'][2]+1.02])
    for s in(-1,1): q,r,cc=tube([c+[s*x,0,-x*.12] for x in np.linspace(0,.62,7)],np.array([.07,.12,.18,.23,.25,.23,.05]),10,(0,1,0),.4); g,w=ngen(q); k.add('Tie',r,cc,g,w)
    box(k,'Tie',c,(.17,.18,.18),ngen,.8)
@ex
def purse(k):
    box(k,'Leather',(2.15,9.3,.55),(.55,1.35,1.75),bound,.4); box(k,'Trim',(2.38,9.75,.55),(.2,.6,1.7),bound,.4); box(k,'Gold',(2.5,9.5,.55),(.12,.2,.2),bound,.8); p=[]
    for t in np.linspace(0,1,24):
        f=t<.5; u=t*2 if f else 2-2*t; x=2.0-3.35*u; y=9.9+4.2*u; h=BVH.ray_cast(Vector((x*.9,y,8 if f else -8)),Vector((0,0,-1 if f else 1)))[0]; p.append([x*.9,y+(.12 if u>.9 else 0),(h[2] if h else 0)+(.26 if f else -.26)])
    q,r,c=tube(smooth(np.array(p),3,0,False),.05,6,(0,1,0),2.2); g,w=bound(q); k.add('Leather',r,c,g,w)
@ex
def apron(k):
    onbody(k,'Apron',np.linspace(-1.05,1.05,13),np.linspace(13.3,10.4,14),.33); g=[]; C=25; a=np.linspace(-1.35,1.35,C); R=16; rb=Kit(); robe(rb,'x',.5,R=30,C=56,loose=.2,flare=.05,seed=3,folds=.02); gen=rb.gen[0]; W0=rb.w[0].reshape(30,56,-1); idx=(a/(2*np.pi)*56)
    q0=gen('man').reshape(30,56,3); i0=int(np.argmin(abs(q0[:,0,1]-10.6))); rows=np.linspace(i0,29,R)
    def gg(s): q=gen(s).reshape(30,56,3); o=[]; 
    def gg(s):
        q=gen(s).reshape(30,56,3); o=[]
        for r in rows:
            i=min(28,int(r)); f=r-i; row=q[i]*(1-f)+q[i+1]*f; j=np.floor(idx).astype(int); u=(idx-j)[:,None]; o.append(row[j%56]*(1-u)+row[(j+1)%56]*u)
        return np.concatenate(o)
    w=np.concatenate([W0[int(r)][np.round(idx).astype(int)%56] for r in rows]); k.add('Apron',R,C,gg,w,False,flip=True)
    onbody(k,'Apron',np.linspace(-.7,.7,9),np.linspace(9.7,8.4,6),.62)
    for s in(-1,1): q,r,c=tube([[s*(1.0-.28*t),13.25+1.15*t,0] for t in np.linspace(0,1,7)],.05,6,(0,0,1),2.2); z=[(BVH.ray_cast(Vector((x,min(y,14.2),8)),Vector((0,0,-1)))[0] or Vector((0,0,.8)))[2] for x,y,_ in q]; q[:,2]+=np.array(z)+.3; g,w=bound(q); k.add('Apron',r,c,g,w)
if __name__=='__main__':
    want=sys.argv[1:] or list(MODS)
    for n in want:
        try:
            m=MODS[n](); 
            def part(o,m=m):
                if hasattr(m,'part'): a=o.data.attributes.new('_PART','FLOAT','POINT'); v=np.zeros(len(o.data.vertices),'f4')
                if hasattr(m,'part'):
                    for p,k in zip(o.data.polygons,m.part):
                        for i in p.vertices: v[i]=k
                    a.data.foreach_set('value',v)
            export(m,part)
        except Exception as e: import traceback; print('FAIL',n); traceback.print_exc()
