import os
import sys; sys.path.insert(0,'.')
from scene import rendre
from ennemis import feuilles
from PIL import Image
G = """
..........................
..........................
..........................
..........................
.................2222.....
..........................
.......222.........111....
.........................1
1111111.....1111....3311.1
11111..33..111111111111111
111111111111111111111111.1
11111111111111111111111111
""".strip().split('\n')
grid=[[{'.':0,'1':1,'2':2,'3':3,'4':4}[c] for c in row] for row in G]
im=rendre(grid,(13,30,40,255))
K=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../kairo/kairo_sheet_48.png'))
F=feuilles()
def spr(name,i,x,fy,flip=False):
    sh,t,_=F[name]; f=sh.crop((i*t,0,i*t+t,t))
    if flip: f=f.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(f,(x,fy-t+2))
k=K.crop((48*2,0,48*3,48)); im.alpha_composite(k,(70,8*32-46))
spr('gobelin',1,180,8*32,True)
spr('gobelin_bouclier',0,370,8*32,True)
spr('golem',0,500,9*32-0,True)
spr('chauve_souris',0,240,150)
im.save('/tmp/scene.png'); im.resize((im.width*3,im.height*3),Image.NEAREST).save('/tmp/scene3.png')
