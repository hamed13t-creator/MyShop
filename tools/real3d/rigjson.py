from people import *
r=lambda a:[round(float(x)*.1,4) for x in a]
def face(P): 
    a,b=headbox(P); D=joints(P); e=(D['eyeL']+D['eyeR'])/2; return r(a)+r(b)
json.dump({'v':1,'bones':[[n,RI[p] if p else -1] for n,p,_ in RIG],'joints':{k:[r(JS[k][n]) for n in RN] for k in JS},'head':{k:face(PS[k]) for k in PS},'h':{k:round(float(PS[k][np.unique(FV)][:,1].max())*.1,3) for k in PS}},open('/tmp/work/out/p/rig.json','w'),separators=(',',':'))
print({k:round(float(PS[k][np.unique(FV)][:,1].max())*.1,3) for k in PS}); print({n:r(JS['man'][n]) for n in RN})
