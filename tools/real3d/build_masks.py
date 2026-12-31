import numpy as np
from PIL import Image,ImageDraw
_c={}
def mask(s,kind='kept'):
    """texture area of the skin that is ever drawn (head, neck, arms, lower legs)"""
    if 'b' not in _c:
        import build_people as b; m=b.body(); p=dict(m.parts)['Skin']; _c['b']=(p[2].reshape(-1,4),m.part,b.UV)
    F,part,UV=_c['b']; im=Image.new('1',(s,s)); d=ImageDraw.Draw(im)
    for f,k in zip(F,part):
        if kind=='kept' or k==0: q=UV[f]; d.polygon([(x*s,(1-y)*s) for x,y in q],fill=1,outline=1)
    return np.asarray(im).copy()
