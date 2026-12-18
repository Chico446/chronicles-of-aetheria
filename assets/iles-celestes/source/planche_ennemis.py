import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../ambiances/source'))
from ennemis_ciel import feuilles
from PIL import Image, ImageDraw, ImageFont
import ambiances as A
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda n,b=False: ImageFont.truetype(FB if b else F,n)
BG=(30,36,52); CY=(79,190,255); TX=(230,232,240); GR=(170,176,195); YE=(255,210,120)
pl=Image.new('RGBA',(2900,5200),BG); d=ImageDraw.Draw(pl)
d.text((40,30),'Îles Célestes — ennemis du niveau 2 (planche v1)',font=f(42,True),fill=CY)
d.text((42,90),'Tous nouveaux, pour ne pas revoir ceux de la forêt. Même échelle que Kairo, même contour, yeux orange = ennemi.',font=f(22),fill=GR)
info={'piaf':('Piaf-tempête  (remplace la chauve-souris)','Oiseau d\'orage à crête en éclair. Patrouille en l\'air, puis PIQUE en diagonale sur Kairo et remonte. 1 PV.','Esquive : dash au moment où il plonge, frappe pendant qu\'il remonte.'),
 'nuageon':('Nuageon  (remplace le gobelin)','Petit nuage d\'orage qui patrouille sur les îles. Toutes les 3 s il se CHARGE (éclairs, yeux rouges) : le toucher fait mal, même en frappant. 2 PV.','Timing : attaque quand il est gris, recule quand il crépite.'),
 'gargouille':('Gargouille céleste  (nouveau : attaque à distance)','Statue posée sur un socle. Se réveille quand Kairo approche et crache des RAFALES de vent qui le repoussent (risque de chute). 3 PV.','Premier ennemi à distance du jeu : avancer entre deux rafales ou les traverser en dash.'),
 'rafale':('Rafale (projectile de la gargouille)','Boule de vent 16 px qui tourne. Repousse Kairo de 1,5 tuile + 1 dégât.',''),
 'belier':('Bélier des cimes  (remplace le golem)','Bélier à laine de nuage et cornes dorées. Gratte le sol (yeux rouges) puis CHARGE : il fait tomber Kairo des îles. 7 PV.','Comme le golem, mais sur des îles étroites : sauter par-dessus plutôt que dasher.')}
K=Image.open(os.path.join(HERE,'../../kairo/kairo_sheet_48.png'))
y=150
for n,(sh,t,noms) in feuilles().items():
    ti,de,ti2=info[n]
    d.text((40,y),ti,font=f(30,True),fill=TX); d.text((40,y+42),de,font=f(21),fill=GR)
    if ti2: d.text((40,y+72),ti2,font=f(21,True),fill=YE)
    y+=112; Z=5 if t>16 else 6; x=40
    for i in range(len(noms)):
        fr=sh.crop((i*t,0,i*t+t,t)).resize((t*Z,t*Z),Image.NEAREST)
        d.rectangle([x,y,x+t*Z,y+t*Z],fill=(150,190,235)); pl.alpha_composite(fr,(x,y))
        d.text((x,y+t*Z+6),noms[i],font=f(18),fill=GR); x+=t*Z+18
    if n=='nuageon':
        kf=K.crop((0,0,48,48)).resize((48*Z,48*Z),Image.NEAREST); d.rectangle([x+30,y,x+30+48*Z,y+48*Z],fill=(150,190,235)); pl.alpha_composite(kf,(x+30,y)); d.text((x+30,y+48*Z+6),'Kairo (échelle)',font=f(18),fill=CY)
    y+=t*Z+50
# mise en situation
th=[a for a in A.AMB if a['id']=='03-iles-celestes'][0]
sc,_=A.scene(th)
FE={n:sh for n,(sh,t,_) in feuilles().items()}
# effacer gobelin/chauve-souris de la scène : on regénère sans eux
A.ENN={'gobelin':Image.new('RGBA',(48,48)),'chauve_souris':Image.new('RGBA',(48,48))}
sc,_=A.scene(th); T=32
sc.alpha_composite(FE['piaf'].crop((0,0,48,48)),(20*T,4*T))
sc.alpha_composite(FE['nuageon'].crop((48*4,0,48*5,48)),(33*T,14*T-46))
sc.alpha_composite(FE['gargouille'].crop((96,0,144,48)).transpose(Image.FLIP_LEFT_RIGHT),(40*T,11*T-46))
for k in range(2): sc.alpha_composite(FE['rafale'].crop((k*16,0,k*16+16,16)),(36*T-k*70,10*T+8))
sc.alpha_composite(FE['belier'].crop((0,0,64,64)),(7*T,14*T-62))
d.text((40,y),'Mise en situation (×2)',font=f(30,True),fill=TX); y+=50
s2=sc.resize((sc.width*2,sc.height*2),Image.NEAREST); pl.alpha_composite(s2,(40,y)); y+=s2.height+40
pl.crop((0,0,2900,y)).convert('RGB').save(sys.argv[1]); print(y)
