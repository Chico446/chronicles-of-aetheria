import sys, os; sys.path.insert(0,'.')
from kairo import POSES, PAL
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda n,b=False: ImageFont.truetype(FB if b else F,n)
sprites=[(n,fn().image()) for n,fn in POSES]
# 1) feuille brute 48x48
sheet=Image.new('RGBA',(48*4,48),(0,0,0,0))
for i,(n,im) in enumerate(sprites): sheet.alpha_composite(im,(48*i,0))
sheet.save(f'{out}/kairo_poses_48.png')
# 2) planche agrandie
Z=6; BG=(38,44,62); cw=48*Z+40
pl=Image.new('RGBA',(cw*4+40,48*Z+150),BG); d=ImageDraw.Draw(pl)
d.text((30,20),'Kairo — planche de poses (48 × 48 px, ×6)',font=f(30,True),fill=(79,190,255))
for i,(n,im) in enumerate(sprites):
    x=30+i*cw; y=80
    d.rectangle([x,y,x+48*Z,y+48*Z],fill=(16,28,24))
    for g in range(0,48*Z,Z*8): d.line([x+g,y,x+g,y+48*Z],fill=(24,38,32)); d.line([x,y+g,x+48*Z,y+g],fill=(24,38,32))
    pl.alpha_composite(im.resize((48*Z,48*Z),Image.NEAREST),(x,y))
    d.text((x,y+48*Z+14),n,font=f(24),fill=(230,230,240))
pl.save(f'{out}/kairo_planche_poses.png')
# 3) fiche perso
W,H=1600,1000; fi=Image.new('RGBA',(W,H),BG); d=ImageDraw.Draw(fi)
d.text((50,36),'KAIRO',font=f(64,True),fill=(79,190,255))
d.text((52,112),'Héros de Chronicles of Aetheria · fiche v2 (18/12/2026) · version B noir / bleu',font=f(22),fill=(190,196,215))
big=sprites[0][1].resize((48*14,48*14),Image.NEAREST).crop((20,20,672,672))
d.rectangle([40,170,40+652,170+652],fill=(58,66,90))
fi.alpha_composite(big,(40,170))
tx=780; y=170
def h(t):
    global y; d.text((tx,y),t,font=f(26,True),fill=(79,190,255)); y+=40
def p(t,c=(230,230,240)):
    global y; d.text((tx,y),t,font=f(20),fill=c); y+=30
h('Silhouette et signes distinctifs')
for t in ['Cheveux auburn en épis + petite queue nouée d\'un lien bleu',
          'Grand sourire, sourcils froncés : joie + assurance',
          'Cicatrice horizontale sur l\'arête du nez',
          'Veste noire sans manches, col montant, liseré bleu, ouverte',
          'Avant-bras bandés de bleu électrique',
          'Large ceinture bleu électrique nouée sur le côté, 2 pans qui flottent',
          'Pantalon noir, bottes de cuir · aura électrique bleue',
          'UN sabre à garde dorée, porté dans le dos']: p('•  '+t)
y+=14; h('Ce qu\'il garde de l\'esprit des modèles')
p('Énergie et sourire (1er)  ·  assurance de bretteur (2e)')
p('Torse ouvert, ceinture nouée qui flotte, cicatrice')
y+=14; h('Ce qu\'il ne reprend volontairement pas')
p('Chapeau de paille, cicatrice sous l\'œil ou en X, trois sabres,',(255,170,160))
p('cheveux verts + bandana, chemise rouge boutonnée + ceinture jaune,',(255,170,160))
p('manteau vert + ceinture rouge, boucles d\'oreilles.',(255,170,160))
# palette
y+=20; h('Palette')
keys=['H','h','L','S','s','G','g','l','R','r','Y','y','P','q','B','M','O','K']
for i,k in enumerate(keys):
    x=tx+(i%9)*84; yy=y+(i//9)*60
    d.rectangle([x,yy,x+70,yy+40],fill=PAL[k],outline=(20,20,30))
    d.text((x,yy+42),'#%02x%02x%02x'%PAL[k],font=f(12),fill=(200,200,210))
fi.save(f'{out}/kairo_fiche.png')
print('ok')
