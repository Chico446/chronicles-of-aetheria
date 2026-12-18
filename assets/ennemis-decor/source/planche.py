import sys; sys.path.insert(0,'.')
from ennemis import feuilles
from tuiles import feuille, NOMS, T
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
import os
if not os.path.exists(F):
    import glob; c=glob.glob('/usr/share/fonts/**/*.ttf',recursive=True); print(c[:5])
f=lambda n,b=False: ImageFont.truetype(FB if b else F,n)
BG=(30,36,52); CY=(79,190,255); TX=(230,232,240); GR=(160,166,185)
W=2600
pl=Image.new('RGBA',(W,3600),BG); d=ImageDraw.Draw(pl)
d.text((40,30),'Forêt d\'Aetheria — ennemis et décor en pixel art (planche v2 : chauve-souris)',font=f(40,True),fill=CY)
d.text((42,86),'Même échelle que Kairo : 1 pixel dessiné = 1 pixel du jeu. Contour violet-noir commun. Ennemis = tons chauds, yeux orange ; Kairo = bleu électrique.',font=f(22),fill=GR)
y=140
K=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../kairo/kairo_sheet_48.png'))
info={'gobelin':('Gobelin','Petit, rapide, dague en os, capuche pourpre. 4 images de marche.'),
 'gobelin_bouclier':('Gobelin à bouclier','Casque à pointe, bouclier rond peint d\'une griffe, lance. Parade = bouclier levé.'),
 'golem':('Golem de mousse','Rocher vivant, fente lumineuse orange, champignon bleu sur l\'épaule. Prépare (yeux rouges) puis charge.'),
 'chauve_souris':('Chauve-souris géante (remplace le feu follet)','Vole en battant des ailes (4 images), yeux orange, crocs. Vue de face, comme ça elle marche dans les deux sens.')}
Z=5
for n,(sh,t,noms) in feuilles().items():
    ti,de=info[n]
    d.text((40,y),ti,font=f(30,True),fill=TX); d.text((40,y+40),de,font=f(20),fill=GR); y+=80
    x=40
    # Kairo pour l'échelle
    for i in range(len(noms)):
        fr=sh.crop((i*t,0,i*t+t,t)).resize((t*Z,t*Z),Image.NEAREST)
        d.rectangle([x,y,x+t*Z,y+t*Z],fill=(16,30,38)); pl.alpha_composite(fr,(x,y))
        d.text((x,y+t*Z+6),noms[i],font=f(18),fill=GR); x+=t*Z+20
    if n=='gobelin':
        kx=x+40; kf=K.crop((0,0,48,48)).resize((48*Z,48*Z),Image.NEAREST)
        d.rectangle([kx,y,kx+48*Z,y+48*Z],fill=(16,30,38)); pl.alpha_composite(kf,(kx,y)); d.text((kx,y+48*Z+6),'Kairo (repère d\'échelle)',font=f(18),fill=CY)
    y+=t*Z+50
# tuiles
d.text((40,y),'Tuiles forêt (32 × 32 px, ×3)',font=f(30,True),fill=TX); d.text((40,y+40),'Terre ×4, couches posées par-dessus selon les voisins : herbe, bords, dessous, racines ; plates-formes bois ; ronces ; déco.',font=f(20),fill=GR); y+=80
tsh=feuille(); Z2=3; x=40; yy=y
for i,nm in enumerate(NOMS):
    c,r=i%11,i//11
    fr=tsh.crop(((i%8)*T,(i//8)*T,(i%8)*T+T,(i//8)*T+T)).resize((T*Z2,T*Z2),Image.NEAREST)
    px_,py_=40+c*(T*Z2+30),yy+r*(T*Z2+50)
    d.rectangle([px_,py_,px_+T*Z2,py_+T*Z2],fill=(13,30,40)); pl.alpha_composite(fr,(px_,py_))
    d.text((px_,py_+T*Z2+6),nm,font=f(16),fill=GR)
y=yy+2*(T*Z2+50)+20
d.text((40,y),'Mise en situation (×3, Kairo au même rendu que dans le jeu)',font=f(30,True),fill=TX); y+=50
sc=Image.open('/tmp/scene.png'); sc=sc.crop((0,96,sc.width,sc.height)); sc=sc.resize((sc.width*3,sc.height*3),Image.NEAREST)
pl.alpha_composite(sc,(40,y)); y+=sc.height+40
pl=pl.crop((0,0,W,y)); pl.convert('RGB').save(sys.argv[1])
print(pl.size)
