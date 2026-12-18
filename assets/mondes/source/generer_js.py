"""Génère src/art/mondes/<id>.js : tuiles, fonds, réglages d'ambiance et ennemis d'un monde,
en PNG intégrés (base64) pour que le jeu marche en double-clic (file://).
Usage : python3 generer_js.py <dossier src/art/mondes> [id ...]"""
import sys, os, io, base64, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mondes as M
import ennemis_mondes as E


def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def generer(id_, out):
    th = M.theme(id_)
    L = [f"/* Monde « {th['nom']} » : fichier GÉNÉRÉ par assets/mondes/source/generer_js.py (ne pas modifier à la main). */",
         "COA.MONDES_PX = COA.MONDES_PX || {};",
         f"COA.MONDES_PX.{id_} = {{",
         f"  nom: {json.dumps(th['nom'], ensure_ascii=False)},",
         f"  config: {json.dumps(M.config_js(th))},",
         f"  tuiles: '{b64(M.feuille_tuiles(th))}',",
         "  fonds: [" + ', '.join(f"'{b64(im)}'" for im in M.couches(th)) + "],",
         "  ennemis: {"]
    for nom, (sh, t, anims, pied) in E.ennemis(id_).items():
        L.append(f"    {nom}: {{ taille: {t}, piedY: {pied}, anims: {json.dumps(anims)},\n      png: '{b64(sh)}' }},")
    L += ["  }", "};"]
    os.makedirs(out, exist_ok=True)
    p = os.path.join(out, id_ + '.js'); open(p, 'w').write('\n'.join(L) + '\n'); print(p, os.path.getsize(p) // 1024, 'Ko')


if __name__ == '__main__':
    out = sys.argv[1]; ids = sys.argv[2:] or [i for i, _, _ in M.LISTE]
    for i in ids: generer(i, out)
