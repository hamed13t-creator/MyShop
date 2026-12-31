"""Textures of the people -> PNGs (enc.mjs turns them into KTX2). Packing: normal.x, normal.y, shade (1 = the clean cloth colour)."""
import sys,os,re,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
T='/tmp/src/ara3d-data/package/assets/textures/'; A='/tmp/src/acg/ex/'; O='/tmp/work/png/'; os.makedirs(O,exist_ok=True)
def L(f,s=None,m='RGB'): im=Image.open(f).convert(m); return np.asarray(im.resize((s,s),Image.LANCZOS) if s else im,np.float32)/255
def S(n,a): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(O+n+'.png')
def acg(n,k): return A+f'{n}_1K-JPG_{n}_1K-JPG_{k}.jpg'
def tile(name,src,s=512,gain=1.):                      # cloth weave: normal xy + brightness round .5
    n=L(acg(src,'NormalGL'),s); c=L(acg(src,'Color'),s).mean(2); c=c/nd.gaussian_filter(c,s/6,mode='wrap'); h=np.clip(.5+(c-1)*gain*.5,0,1); S('F_'+name,np.dstack([n[...,0],n[...,1],h]))
for a in(('cotton','Fabric032'),('linen','Fabric036'),('denim','Fabric069'),('knit','Fabric019'),('cable','Fabric018'),('twill','Fabric031'),('felt','Fabric043'),('leather','Leather029'),('straw','Wicker006'),('velvet','Fabric030')): tile(*a)
g=np.random.default_rng(3); s=512                       # skin: pores and fine lines, tiling
p=g.random((900,2))*s; d=np.full((s,s),9.); yy,xx=np.mgrid[:s,:s]
from scipy.spatial import cKDTree
q=np.concatenate([p+[a*s,b*s] for a in(-1,0,1) for b in(-1,0,1)]); q=np.concatenate([q]); t=cKDTree(q); D,_=t.query(np.stack([yy.ravel(),xx.ravel()],1),k=2); cell=(D[:,1]-D[:,0]).reshape(s,s); pore=D[:,0].reshape(s,s)
h=np.clip(cell/6,0,1)*.6-np.exp(-(pore/2.2)**2)*.8+nd.gaussian_filter(g.standard_normal((s,s)),1.5,mode='wrap')*.5; h=nd.gaussian_filter(h,.9,mode='wrap'); gx=(np.roll(h,1,1)-np.roll(h,-1,1))*.9; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.9; S('F_skin',np.dstack([.5+gx*.5,.5+gy*.5,.5+(h-h.mean())*.35]))
# --- skins: colour divided by the mean face colour (so any tone can tint it); everything under the clothes painted flat
import mh; B,BA=mh.base(); from build_masks import mask
for n,f in(('man','young_caucasian_male'),('lady','young_caucasian_female'),('gman','old_caucasian_male'),('glady','old_caucasian_female')):
    a=L(T+f'skin_{f}.jpg',2048)**2.2; m=mask(2048); m=nd.binary_dilation(m,iterations=6); fc=mask(2048,'face'); mean=np.median(a[fc],0); r=a/mean; r[~m]=1; print(n,mean,r[fc].min(0),r[fc].max(0)); S('S_'+n,np.clip(r*.5,0,1)**(1/2.2))
# --- clothes
def cloth(name,nf,sh=None,box=None,keep=None,s=1024,k=1.):
    n=L(T+nf+'_normal.jpg',s) if nf else np.full((s,s,3),.5,np.float32); h=np.ones((s,s),np.float32)*.8
    if sh is not None: c=L(T+sh,s).mean(2); m=c>.12; r=np.median(c[m]) if keep is None else keep; h=np.clip(c/r*.8,0,1)
    S('G_'+name,np.dstack([n[...,0],n[...,1],h]))
cloth('tee','outfit_male_casualsuit06'); cloth('sweater','outfit_male_casualsuit02'); cloth('jacket','outfit_male_casualsuit05','outfit_male_casualsuit05_dye.jpg',keep=.82); cloth('shirt','outfit_male_casualsuit03'); cloth('blouse','outfit_female_elegantsuit01'); cloth('overalls','outfit_male_worksuit01','outfit_male_worksuit01_dye.jpg',keep=.8); cloth('jeans','outfit_male_casualsuit04','outfit_male_casualsuit04_dye.jpg',keep=.85)
for n in('02','03','04','05'):
    a=L(T+f'outfit_shoes{n}.jpg',1024); S('B_'+n,a)
# --- hair: grey strands (mean .5) + coverage
import json
for n in('short02','culturalibre_hair_02','culturalibre_hair_05','toigo_blunt_bob','long01','ponytail01','elvs_reverse_french_braid_bun','elvs_double_mh_braid','short03','rehmanpolanski_hair_bun_brown','culturalibre_hair_01','short01','short04','bob02','elvs_french_braid_variation','toigo_curled_under_bob','toigo_blunt_bob_with_bangs','afro01'):
    f=T+f'hair_{n}.png'; f=f if os.path.exists(f) else f[:-3]+'jpg'; im=Image.open(f).convert('RGBA'); im=im.resize((1024,1024),Image.LANCZOS); a=np.asarray(im,np.float32)/255; l=a[...,:3].mean(2); al=a[...,3]; m=al>.4; r=l/max(1e-3,np.median(l[m])); r=np.clip(.5*r**.8,0,1)
    w=nd.gaussian_filter(al,6)+1e-3; fill=nd.gaussian_filter(r*al,6)/w; r=np.where(al>.05,r,np.where(w>.01,fill,.5)); S('H_'+n,np.dstack([r,r,r,al])); print(n,al.mean())
for n,f in(('brows1','eyebrows_eyebrow001'),('brows2','eyebrows_eyebrow006'),('brows3','eyebrows_eyebrow010'),('lashes1','eyelashes_eyelashes01'),('lashes2','eyelashes_eyelashes03')):
    a=np.asarray(Image.open(T+f+'.png').convert('RGBA').resize((512,512),Image.LANCZOS),np.float32)/255; S('H_'+n,np.dstack([np.full((512,512),.5)]*3+[a[...,3]]))
S('E_eye',L(T+'eyes_brown.png',1024)); S('E_teeth',L(T+'teeth_teeth_base.png',512))
