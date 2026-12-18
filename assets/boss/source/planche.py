import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boss import feuilles, geolier
from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda n,b=False: ImageFont.truetype(FB if b else F,n)
BG=(30,36,52); CY=(79,190,255); TX=(230,232,240); GR=(160,166,185); PK=(255,120,160); OR=(255,170,70)
W=2600; pl=Image.new('RGBA',(W,4200),BG); d=ImageDraw.Draw(pl)
K=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kairo_sheet_48.png'))
d.text((40,30),'Boss final — le Geôlier de Cristal (planche v1, à valider)',font=f(42,True),fill=PK)
d.text((42,90),'Cadres 96 × 96 px (2 fois Kairo), même contour violet-noir, yeux orange comme les autres ennemis. Cristaux du même rose que les ronces du décor : c\'est lui qui commande les ronces.',font=f(22),fill=GR)
d.text((42,122),'Idée : l\'ancien gardien de la prison de la forêt. Armure de fer rouillé, trousseau de clés, menotte et chaîne brisée au poing, cœur de cristal enfermé dans une cage cadenassée sur la poitrine.',font=f(22),fill=GR)
y=180; Z=4
fe=feuilles()
sh,(tw,th),noms=fe['geolier']
for row in ((0,1,2,3),(4,5,6,7,8)):
    x=40
    for i in row:
        fr=sh.crop((i*tw,0,i*tw+tw,th)).resize((tw*Z,th*Z),Image.NEAREST)
        d.rectangle([x,y,x+tw*Z,y+th*Z],fill=(16,30,38)); pl.alpha_composite(fr,(x,y))
        d.text((x,y+th*Z+8),noms[i],font=f(22,True) if i in (6,) else f(20),fill=OR if i==6 else GR); x+=tw*Z+28
    if row[0]==0:
        kf=K.crop((0,0,48,48)).resize((48*Z,48*Z),Image.NEAREST)
        d.rectangle([x+20,y,x+20+tw*Z,y+th*Z],fill=(16,30,38)); pl.alpha_composite(kf,(x+20+48*Z//2,y+48*Z))
        d.text((x+20,y+th*Z+8),'Kairo, même échelle',font=f(20),fill=CY)
    y+=th*Z+60
# ronces
rs,(rw,rh),rn=fe['ronce_sol']
d.text((40,y),'Ronces qui jaillissent du sol (32 × 64 px)',font=f(30,True),fill=TX)
d.text((40,y+42),'Le sol craque d\'abord (0,6 s pour réagir), puis la ronce pousse, reste un instant et flétrit.',font=f(20),fill=GR); y+=86
x=40
for i,n in enumerate(rn):
    fr=rs.crop((i*rw,0,i*rw+rw,rh)).resize((rw*Z,rh*Z),Image.NEAREST)
    d.rectangle([x,y,x+rw*Z,y+rh*Z],fill=(16,30,38)); pl.alpha_composite(fr,(x,y)); d.text((x,y+rh*Z+8),n,font=f(20),fill=GR); x+=rw*Z+40
# carte d'annonce (maquette)
cx0=x+60; cw=W-cx0-40; ch=rh*Z+80
d.rounded_rectangle([cx0,y,cx0+cw,y+ch],radius=24,fill=(20,14,28),outline=PK,width=4)
d.text((cx0+30,y+24),'NOUVEL ENNEMI',font=f(24,True),fill=OR)
d.text((cx0+30,y+60),'Geôlier de Cristal',font=f(44,True),fill=PK)
fr=geolier('prepare').resize((96*3,96*3),Image.NEAREST); pl.alpha_composite(fr,(cx0+cw-96*3-30,y+ch-96*3-10))
for k,t in enumerate(['• Il charge : saute par-dessus !','• Il fait jaillir des ronces du sol','• Après un choc contre le mur,','   il montre son cœur : frappe-le !']):
    d.text((cx0+30,y+130+k*34),t,font=f(24),fill=TX)
d.text((cx0+30,y+ch-40),'Maquette de la carte d\'annonce (en HTML dans le jeu)',font=f(18),fill=GR)
y+=ch+50
# phases
d.text((40,y),'Déroulé du combat (PV du boss : 18, seuls les coups sur le cœur comptent)',font=f(30,True),fill=TX); y+=52
P=[('Phase 1 — 18 à 12 PV','Marche lente vers Kairo. Prépare la charge (yeux rouges, cristaux qui brillent, 0,8 s), puis charge en ligne droite.',
    'Kairo saute par-dessus ou l\'évite au dash. Le Geôlier percute le mur : CHOC, étourdi 2,5 s, cage ouverte, cœur visible. Fenêtre de frappe.'),
   ('Phase 2 — 12 à 6 PV','Ajoute les ronces : frappe le sol, une vague de 3 ronces avance vers Kairo (sol qui craque avant). Alterne ronces et charge.',
    'Frapper le corps fermé = étincelles, 0 dégât, petit recul (le joueur comprend vite qu\'il faut attendre le choc).'),
   ('Phase 3 — moins de 6 PV (enragé)','Cristaux rouge vif, charge plus rapide et double (aller-retour), ronces plus serrées. Étourdi un peu plus court (2 s).',
    'Défaite : il s\'effondre, les cristaux éclatent en éclats à ramasser, puis écran « Kairo triomphe ! ».')]
for t,a,b in P:
    d.text((40,y),t,font=f(26,True),fill=OR); d.text((60,y+38),a,font=f(21),fill=TX); d.text((60,y+70),b,font=f(21),fill=GR); y+=118
d.text((40,y),'Contact avec le boss ou une ronce = −1 cœur. Kairo a 3 cœurs de base (plus avec les améliorations).',font=f(21),fill=GR); y+=60
# arène
d.text((40,y),'Où placer le combat : proposition = arène dédiée (2 écrans de large, murs des deux côtés, 2 petites plates-formes)',font=f(30,True),fill=TX); y+=52
ax,aw,ah=40,1400,300
d.rectangle([ax,y,ax+aw,y+ah],fill=(16,30,38))
d.rectangle([ax,y,ax+40,y+ah],fill=(60,48,40)); d.rectangle([ax+aw-40,y,ax+aw,y+ah],fill=(60,48,40))
d.rectangle([ax,y+ah-40,ax+aw,y+ah],fill=(58,43,31)); d.rectangle([ax,y+ah-46,ax+aw,y+ah-40],fill=(58,134,72))
for px_ in (380,900): d.rectangle([ax+px_,y+130,ax+px_+160,y+142],fill=(120,84,52))
g=geolier('marche').resize((96*2,96*2),Image.NEAREST); pl.alpha_composite(g,(ax+aw-300,y+ah-40-188))
k=K.crop((0,0,48,48)).resize((96,96),Image.NEAREST); pl.alpha_composite(k,(ax+200,y+ah-40-92))
d.text((ax+60,y+12),'mur (il s\'y écrase)',font=f(18),fill=GR); d.text((ax+aw-230,y+12),'mur',font=f(18),fill=GR)
d.text((ax+380,y+100),'refuge',font=f(18),fill=GR); d.text((ax+900,y+100),'refuge',font=f(18),fill=GR)
tx=ax+aw+40
for k_,t in enumerate(['Pourquoi une arène :','• la charge a besoin de murs pour le « choc »;','• caméra fixe, rien ne gêne le combat;',
    '• V1 = 3 niveaux + 1 boss : l\'arène se branche',"  après le niveau 3 sans rien refaire.",'','Provisoire (tant que les niveaux 2-3',"n'existent pas) : le portail du niveau 1",'mène à l\'arène, avec la carte d\'annonce.']):
    d.text((tx,y+k_*32),t,font=f(21,k_==0),fill=TX if k_ in (0,) else GR)
y+=ah+40
pl=pl.crop((0,0,W,y)); pl.convert('RGB').save(sys.argv[1]); print(pl.size)
