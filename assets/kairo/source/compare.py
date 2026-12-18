import sys, random; sys.path.insert(0,'.')
import kairo
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda n,b=False: ImageFont.truetype(FB if b else F,n)
BASE=dict(kairo.PAL)
BLEU={'G':(27,34,51),'g':(14,19,32),'l':(43,58,86),'R':(43,140,255),'r':(24,90,190),
      'Y':(79,209,255),'y':(40,150,210),'P':(22,26,38),'p':(12,14,22),'F':(200,245,255),'f':(79,190,255)}
def render(variant):
    kairo.PAL.clear(); kairo.PAL.update(BASE)
    if variant=='B': kairo.PAL.update(BLEU)
    return [fn().image() for n,fn in kairo.POSES if n.startswith(('Repos','Attaque'))]
def aura(im,col,seed):
    W,H=im.size; Z=8
    big=im.resize((W*Z,H*Z),Image.NEAREST)
    a=big.split()[3]
    glow=Image.new('RGBA',big.size,col+(0,)); glow.putalpha(a.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(22)).point(lambda v:int(v*0.55)))
    out=Image.new('RGBA',big.size,(0,0,0,0)); out.alpha_composite(glow); out.alpha_composite(big)
    d=ImageDraw.Draw(out); r=random.Random(seed)
    for _ in range(5):  # petits éclairs pixel
        x=r.randint(60,W*Z-60); y=r.randint(60,H*Z-60)
        if a.getpixel((x,y)): continue
        pts=[(x,y)]
        for i in range(4): x+=r.choice((-1,1))*Z*2; y+=Z*2; pts.append((x,y))
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
            n=max(abs(x1-x0),abs(y1-y0))//Z
            for i in range(n+1):
                px=(x0+(x1-x0)*i//max(n,1))//Z*Z; py=(y0+(y1-y0)*i//max(n,1))//Z*Z
                d.rectangle([px,py,px+Z-1,py+Z-1],fill=col+(255,))
    return out
BG=(30,36,52)
cv=Image.new('RGBA',(1620,1010),BG); d=ImageDraw.Draw(cv)
d.text((40,25),'Kairo — comparaison des deux palettes (mêmes poses, ×8)',font=f(32,True),fill=(240,240,245))
for row,(v,title,sub,col) in enumerate([('A','A · Chaude : vert / rouge / or + aura or','proposition actuelle',(255,200,60)),
                                        ('B','B · Fiche de contexte : noir / bleu + aura électrique bleue','version d\'origine',(79,190,255))]):
    y=85+row*460
    d.text((40,y),title,font=f(26,True),fill=col); d.text((40,y+34),sub,font=f(20),fill=(180,186,205))
    for i,im in enumerate(render(v)):
        x=40+i*400
        d.rectangle([x,y+70,x+384,y+454],fill=(48,56,78))
        cv.alpha_composite(aura(im,col,i+row*7).resize((384,384),Image.NEAREST),(x,y+70))
    # aperçu taille réelle x2 sur décor de forêt sombre
    d.rectangle([840,y+70,1580,y+454],fill=(16,28,24))
    d.text((860,y+80),'Taille en jeu (×2) sur fond sombre :',font=f(18),fill=(170,190,180))
    for i,im in enumerate(render(v)):
        cv.alpha_composite(aura(im,col,i).resize((96,96),Image.LANCZOS),(880+i*130,y+200))
    d.text((860,y+330),'Lisibilité du perso sur la forêt :',font=f(18),fill=(170,190,180))
    d.text((860,y+360),'Couleurs chaudes : contraste fort avec la forêt' if v=='A' else 'Tenue sombre : la silhouette tient surtout par l\'aura',font=f(18,True),fill=col)
cv.save('out/kairo_comparaison_palettes.png'); print('ok')
