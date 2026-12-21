"""Vérifie qu'un niveau généré se termine : du premier point de sauvegarde jusqu'au portail,
en sautant comme Kairo (saut + double saut ≈ 5 cases de haut, ~7 de large, dash +2).
Prend en compte plates-formes de mécanique, courants d'air et rebonds."""
from cartes import T, VIDE, SOL, PLAT, DANGER, FAUX
from collections import deque


def valider(c):
    W, H = c.W, c.H
    get = c.get
    passe = lambda x, y: get(x, y) != SOL
    debout = set()
    for x in range(W):
        for y in range(H - 1):
            v, d = get(x, y), get(x, y + 1)
            if v in (VIDE, FAUX) and d in (SOL, PLAT): debout.add((x, y))
    rebond = set()
    for mode, x0, x1, ty, props in c.plats_dyn:
        pos = [(0, 0)]
        if mode == 'mobile':
            dx, dy = props.get('dx', 0) // T, props.get('dy', 0) // T
            pos = [(0, 0), (dx // 2, dy // 2), (dx, dy)]
        for ox, oy in pos:
            for x in range(x0, x1 + 1):
                p = (x + ox, ty - 1 + oy); debout.add(p)
                if mode == 'rebond': rebond.add(p)
    zones = []
    for o in c.objs:
        if o['type'] == 'courant':
            fy = [p['value'] for p in o['properties'] if p['name'] == 'force_y']
            if fy and fy[0] < 0: zones.append((o['x'] // T, o['y'] // T, (o['x'] + o['width']) // T - 1, (o['y'] + o['height']) // T - 1))
    par_col = {}
    for (x, y) in debout: par_col.setdefault(x, []).append(y)

    def chemin(x, y, x2, y2):
        apex = min(y, y2) - 1
        for yy in range(y - 1, apex - 1, -1):
            if not passe(x, yy): return False
        sx = 1 if x2 >= x else -1
        for xx in range(x, x2 + sx, sx):
            if not passe(xx, apex): return False
        for yy in range(apex, y2 + 1):
            if not passe(x2, yy): return False
        return True

    def voisins(n):
        x, y = n
        simple = getattr(c, 'saut_simple', False)    # chapitre 1, niveau 1 : pas encore de cloche, donc pas de Marche d'onde
        up = 9 if n in rebond else (2 if simple else 5)
        for x2 in range(x - 13, x + 14):
            for y2 in par_col.get(x2, ()):
                dy = y - y2; dx = abs(x2 - x)
                if dy > up: continue
                lim = (8 if dy <= 1 else 6 if dy <= 3 else 5) if dy >= 0 else min(13, 8 + (-dy) // 2)
                if simple: lim = (4 if dy >= 1 else 5) if dy >= 0 else min(8, 5 + (-dy) // 2)
                if n in rebond and dy > 0: lim = 7
                if dx > lim: continue
                if chemin(x, y, x2, y2) or (dy < 0 and chemin2(x, y, x2, y2)): yield (x2, y2)
        for zx0, zy0, zx1, zy1 in zones:
            if zx0 - 2 <= x <= zx1 + 2 and zy0 <= y + 1 <= zy1 + 3:
                for x2 in range(zx0 - 7, zx1 + 8):
                    for y2 in par_col.get(x2, ()):
                        if y2 >= zy0 - 2 and y2 <= zy1: yield (x2, y2)

    def chemin2(x, y, x2, y2):  # descente : on avance d'abord, on tombe ensuite
        sx = 1 if x2 >= x else -1
        for xx in range(x, x2 + sx, sx):
            if not passe(xx, y): return False
        for yy in range(y, y2 + 1):
            if not passe(x2, yy): return False
        return True

    cps = sorted([o for o in c.objs if o['type'] == 'checkpoint'], key=lambda o: o['x'])
    portail = [o for o in c.objs if o['type'] == 'portail']
    def case(o): return (int(o['x'] // T), int(o['y'] // T) - 1)
    dep = case(cps[0])
    vu = {dep}; q = deque([dep])
    while q:
        n = q.popleft()
        for v in voisins(n):
            if v not in vu: vu.add(v); q.append(v)
    manque = []
    for o in cps + portail:
        if case(o) not in vu: manque.append((o['type'], case(o)))
    runes = [o for o in c.objs if o['type'] == 'rune']
    runes_ok = sum(1 for o in runes if any((int(o['x'] // T) + dx, int((o['y'] + 24) // T) - 1 + dy) in vu for dx in (-1, 0, 1) for dy in (0, -1, 1)))
    if not portail: return True, 'pas de portail'
    plus_loin = max(x for x, y in vu)
    return (not manque), f'runes atteignables {runes_ok}/{len(runes)} · plus loin x={plus_loin} · manquants {manque[:4]}'
