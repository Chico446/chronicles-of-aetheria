/* APPLI : accueil, lecteur d'épisode, ouverture du jeu, déblocages. Contenu : contenu.js. Lien avec le jeu : pont.js. */
{
  const $ = id => document.getElementById(id);
  const JEU = '../index.html';   // version web : le jeu du dépôt ; npm run appli le remplace par la copie jeu/
  /* Version web sans vidéo : seulement les niveaux, avec des images du jeu. « raconte » est vidé :
     le jeu joue lui-même les scènes que les actes montrent dans l'appli complète. */
  const SANS_VIDEO = !!window.SANS_VIDEO;
  if (SANS_VIDEO) for (const ep of EPISODES) {
    delete ep.note;
    ep.etapes = ep.etapes.filter(s => s.type === 'niveau');
    for (const s of ep.etapes) { delete s.raconte; delete s.indice; s.image = s.imageJeu || s.image; }
  }
  // ETAPES : toutes les étapes de tous les chapitres, dans l'ordre du jeu (s.ep = chapitre de l'étape)
  const ETAPES = EPISODES.flatMap(ep => ep.etapes.filter(s => !s.avenir).map(s => Object.assign(s, { ep }))), CLE = 'cloche-appli-v1';

  /* ---------- Progression (gardée sur l'appareil) ----------
     faites : étapes terminées ; vus : actes regardés jusqu'au bout ; pos : reprise de la vidéo ; PG : sauvegarde du jeu */
  const VIDE = () => ({ faites: [], vus: [], pos: {}, ouvert: false, PG: null });
  let E = VIDE();
  try { E = Object.assign(VIDE(), JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) {} };

  const estVideo = s => s.type !== 'niveau';
  const faite = s => E.faites.includes(s.id);
  const ouverte = i => E.ouvert || i === 0 || faite(ETAPES[i - 1]) || faite(ETAPES[i]);
  const suivante = () => { const i = ETAPES.findIndex(s => !faite(s)); return i < 0 ? null : ETAPES[i]; };
  const runes = () => (E.PG && E.PG.runes) || [];
  const trouves = s => s.secrets.filter(r => runes().includes(r)).length;
  const possede = id => id === 'rouge' || ((E.PG && E.PG.tenues) || []).includes(id) || (id === 'collecteur' && ETAPES.some(s => s.boss && faite(s)));
  const portee = () => (E.PG && E.PG.tenue) || 'rouge';
  const finir = s => { if (!faite(s)) E.faites.push(s.id); garder(); };
  const verbe = s => estVideo(s) ? 'Regarder' : s.boss ? 'Affronter' : 'Jouer';
  const nomDe = s => (s.type === 'saison' ? 'Fin de saison' : s.type === 'video' ? 'Acte ' + (ETAPES.filter(x => x.type === 'video' && x.ep === s.ep).indexOf(s) + 1) : s.boss ? 'Boss' : 'Niveau ' + (ETAPES.filter(x => x.type === 'niveau' && !x.boss).indexOf(s) + 1));
  const leNom = s => (s.type === 'video' ? 'l\'' : s.type === 'saison' ? 'la ' : 'le ') + nomDe(s).toLowerCase();

  /* ---------- Accueil ---------- */
  function ligne(s, i) {
    if (!ouverte(i)) return (estVideo(s) ? s.duree + ', s' : 'S') + '\'ouvre après ' + leNom(ETAPES[i - 1]);
    const t = [];
    if (estVideo(s)) t.push(s.duree, faite(s) ? (E.vus.includes(s.id) ? 'vu' : 'passé') : E.pos[s.id] > 3 ? 'à reprendre' : 'à regarder');
    else { t.push(faite(s) ? 'terminé' : 'à jouer'); if (s.secrets.length) t.push(trouves(s) + ' secret' + (trouves(s) > 1 ? 's' : '') + ' sur ' + s.secrets.length); }
    return t.join(', ');
  }
  function accueil() {
    const n = suivante();
    // un volet par chapitre ; seul celui de la prochaine étape est ouvert
    const etape = s => { const i = ETAPES.indexOf(s); return `<li class="${ouverte(i) ? '' : 'ferme'}${s === n ? ' suivante' : ''}"><img class="${s.type === 'niveau' ? 'px' : ''}" src="${s.image}" alt=""><button data-i="${i}" ${ouverte(i) ? '' : 'disabled'}><b>${nomDe(s)}. ${s.titre}</b><small>${ligne(s, i)}</small></button></li>`; };
    $('episodes').innerHTML = EPISODES.map((ep, k) => {
      const L = ETAPES.filter(s => s.ep === ep), nb = L.filter(faite).length;
      return `<details class="chapitre" ${ep === (n || ETAPES[0]).ep ? 'open' : ''}><summary><span><b>Chapitre ${k + 1}. ${ep.titre}</b><small>${nb === L.length ? 'terminé' : nb + ' sur ' + L.length}</small></span></summary><ol class="etapes">${L.map(etape).join('')}</ol>${ep.note ? `<p class="note">${ep.note}</p>` : ''}</details>`;
    }).join('');
    $('avenir').innerHTML = EPISODES.flatMap(ep => ep.etapes).filter(s => s.avenir).map(s => `<p><b>${s.titre}</b><small>${s.note}</small></p>`).join('');
    $('foulards').innerHTML = FOULARDS.map(f => `<button data-f="${f.id}" ${possede(f.id) ? '' : 'disabled'} aria-pressed="${portee() === f.id}"><img src="images/foulard-${f.id}.png" alt=""><b>${f.nom}</b><small>${portee() === f.id ? 'Porté' : possede(f.id) ? 'Toucher pour porter' : f.comment}</small></button>`).join('');
    $('continuer').textContent = !n ? 'Revoir le début' : E.faites.length || E.pos[n.id] ? 'Continuer : ' + nomDe(n).toLowerCase() : 'Commencer';
  }
  function montrer(id) { for (const z of ['lecteur', 'zoneJeu', 'fin']) $(z).hidden = z !== id; $('accueil').inert = !!id; document.documentElement.style.overflow = id ? 'hidden' : ''; if (!id) accueil(); }
  const lancer = s => estVideo(s) ? regarder(s) : jouer(s);
  const porter = id => { E.PG = Object.assign({}, E.PG, { tenue: id }); garder(); };
  $('episodes').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) lancer(ETAPES[+b.dataset.i]); });
  $('foulards').addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (b) { porter(b.dataset.f); accueil(); } });
  $('continuer').addEventListener('click', () => lancer(suivante() || ETAPES[0]));
  $('toutOuvrir').addEventListener('click', () => { E.ouvert = true; garder(); accueil(); $('essaiMsg').textContent = 'Toutes les étapes sont ouvertes.'; });
  $('raz').addEventListener('click', () => { E = VIDE(); garder(); try { localStorage.removeItem('cloche-oublies-v1'); } catch (e) {} accueil(); $('essaiMsg').textContent = 'Progression effacée.'; });

  // Télécharge une vidéo en entier (appareils qui refusent la lecture directe) ; avance(Mo reçus, Mo au total)
  async function telecharger(fichier, avance) {
    const r = await fetch(fichier); if (!r.ok) throw 0;
    const total = +r.headers.get('Content-Length'), rd = r.body.getReader(), L = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; L.push(value); n += value.length; avance(Math.round(n / 1e6), total ? Math.round(total / 1e6) : 0); }
    return URL.createObjectURL(new Blob(L, { type: 'video/mp4' }));
  }

  /* ---------- Lecteur d'épisode ---------- */
  const v = $('video'); let acte = null, masque = 0, blob = null, saute = false;
  const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function lire() { v.play().catch(() => etatVideo()); }
  function etatVideo() {
    $('vIcone').setAttribute('d', v.paused ? 'M14 8 40 24 14 40Z' : 'M12 9h8v30h-8zM28 9h8v30h-8z');
    clearTimeout(masque); $('lecteur').classList.remove('lit');
    if (!v.paused) masque = setTimeout(() => $('lecteur').classList.add('lit'), 1800);
  }
  function regarder(s) {
    acte = s; saute = false; $('vMsg').textContent = ''; montrer('lecteur');
    if (blob) { URL.revokeObjectURL(blob); blob = null; }
    v.src = s.fichier; lire(); $('vLire').focus({ preventScroll: true });
  }
  function fermerVideo() { v.pause(); clearTimeout(masque); acte = null; v.removeAttribute('src'); v.load(); }
  v.addEventListener('loadedmetadata', () => { const p = acte && E.pos[acte.id]; if (p > 3 && p < v.duration - 3) v.currentTime = p; });
  v.addEventListener('timeupdate', () => { if (!acte || !v.duration) return; E.pos[acte.id] = v.currentTime; $('vTemps').textContent = mmss(v.currentTime); if (document.activeElement !== $('vBarre') || !v.paused) $('vBarre').value = 1000 * v.currentTime / v.duration; });
  for (const n of ['play', 'pause']) v.addEventListener(n, () => { etatVideo(); garder(); });
  v.addEventListener('ended', () => acteFini(!saute));
  // Si l'appareil refuse la lecture directe, on télécharge l'acte en entier puis on le lit
  v.addEventListener('error', async () => {
    const s = acte; if (!s || blob) { if (s) $('vMsg').textContent = 'La vidéo ne se lit pas sur cet appareil. Touche « Passer » pour continuer.'; return; }
    try {
      const u = await telecharger(s.fichier, (n, total) => { $('vMsg').textContent = 'Téléchargement : ' + n + (total ? ' sur ' + total : '') + ' Mo'; });
      if (acte !== s) { URL.revokeObjectURL(u); return; }
      blob = u; $('vMsg').textContent = ''; v.src = blob; lire();
    } catch (e) { if (acte === s) $('vMsg').textContent = 'La vidéo n\'a pas pu être chargée. Vérifie la connexion, ou touche « Passer ».'; }
  });
  const basculer = () => v.paused ? lire() : v.pause();
  $('vLire').addEventListener('click', e => { e.stopPropagation(); basculer(); });
  $('lecteur').addEventListener('click', e => { if ([v, $('commandes'), $('lecteur')].includes(e.target)) { if ($('lecteur').classList.contains('lit')) etatVideo(); else basculer(); } });
  $('lecteur').addEventListener('keydown', etatVideo);
  $('vBarre').addEventListener('input', () => { if (!v.duration) return; const t = $('vBarre').value / 1000 * v.duration; if (t > v.currentTime + 15) saute = true; v.currentTime = t; });
  $('vFermer').addEventListener('click', () => { garder(); fermerVideo(); montrer(null); });
  $('vPasser').addEventListener('click', () => acteFini(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden && acte) v.pause(); });
  function acteFini(entier) {
    const s = acte; if (!s) return; delete E.pos[s.id];
    if (entier && !E.vus.includes(s.id)) E.vus.push(s.id);
    fermerVideo(); finir(s);
    const n = ETAPES[ETAPES.indexOf(s) + 1];
    if (!n || estVideo(n)) { ecranFin(s.type === 'saison' ? 'Saison terminée' : 'Acte terminé', n ? `La suite : ${n.titre}.` : 'La suite arrive bientôt.', n); return; }
    ecranFin('À toi de jouer', n.indice === s.id ? `${n.secrets.length} secrets sont cachés dans « ${n.titre} ». Leur indice était dans l'acte que tu viens de voir.` : `${nomDe(n)} : ${n.titre}.`, n);
  }

  /* ---------- Jeu (dans un cadre, un chargement par partie) ---------- */
  let cadre = null, enCours = null, avant = [], minuteur = 0;
  function jouer(s) {
    enCours = s; avant = FOULARDS.filter(f => possede(f.id)).map(f => f.id);
    montrer('zoneJeu'); $('jMsg').textContent = 'Chargement du niveau…';
    cadre = document.createElement('iframe'); cadre.title = 'Jeu : ' + s.titre; cadre.allow = 'autoplay; fullscreen'; cadre.src = JEU;
    cadre.style.visibility = 'hidden'; $('zoneJeu').append(cadre);
    clearTimeout(minuteur); minuteur = setTimeout(() => { if (cadre && cadre.style.visibility) { fermerJeu(); ecranFin('Le jeu ne démarre pas', 'Vérifie la connexion, puis réessaie.', s, 'Réessayer'); } }, 30000);
  }
  function fermerJeu() { clearTimeout(minuteur); if (cadre) cadre.remove(); cadre = null; }
  addEventListener('message', e => {
    const m = e.data; if (!cadre || e.source !== cadre.contentWindow || !m || m.app !== 'cloche') return;
    if (m.type === 'pret') {
      // montrer et activer le cadre AVANT de lancer : le jeu se met en pause dès qu'il perd le focus
      cadre.style.visibility = ''; cadre.focus(); clearTimeout(minuteur);
      const vues = ETAPES.flatMap(s => s.raconte && (s.type === 'niveau' || E.vus.includes(s.id)) ? s.raconte : []);
      const cadeaux = ETAPES.filter(s => s.cadeau && s.secrets && s.secrets.length).map(s => ({ tenue: s.cadeau, secrets: s.secrets }));
      cadre.contentWindow.postMessage({ app: 'cloche', type: 'jouer', niveau: enCours.cle, PG: E.PG, vues, cadeaux }, '*'); return;
    }
    if (m.PG) E.PG = m.PG;
    for (const s of ETAPES) if (s.type === 'niveau' && E.PG.niv && E.PG.niv[s.cle] && E.PG.niv[s.cle].fait && !faite(s)) E.faites.push(s.id);
    garder();
    if (m.type === 'retour') { fermerJeu(); montrer(null); }
    else if (m.type === 'fini') {
      fermerJeu(); const s = ETAPES.find(x => x.cle === m.niveau), n = ETAPES[ETAPES.indexOf(s) + 1], q = s.secrets.length - trouves(s);
      const secrets = !s.secrets.length ? '' : q ? ` Il reste ${q} secret${q > 1 ? 's' : ''} à trouver.${s.indice ? ' Revois l\'acte 1 : un détail du port te mettra sur la piste.' : ''}` : ' Tous les secrets sont trouvés.';
      ecranFin(s.boss ? 'Boss vaincu' : 'Niveau terminé', `${m.temps} de jeu, ${m.eclats} éclats.${secrets}${n && n.ep === s.ep ? '' : ` Chapitre ${EPISODES.indexOf(s.ep) + 1} terminé.${n ? ` La suite : « ${n.ep.titre} ».` : ''}`}`, n, null, FOULARDS.find(f => possede(f.id) && !avant.includes(f.id)));
    }
  });
  // Si le navigateur laisse le focus à l'appli, les touches sont transmises au jeu
  for (const n of ['keydown', 'keyup']) addEventListener(n, e => {
    if (!cadre || $('zoneJeu').hidden || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); cadre.contentWindow.postMessage({ app: 'cloche', type: 'touche', nom: n, key: e.key, repeat: e.repeat }, '*');
  });

  /* ---------- Écran entre deux étapes ---------- */
  let apres = null, cadeau = null;
  function ecranFin(titre, texte, suite, mot, gagne) {
    apres = suite; cadeau = gagne || null; montrer('fin');
    $('finTitre').textContent = titre; $('finTexte').textContent = texte;
    $('finCadeau').hidden = !gagne;
    if (gagne) { $('finCadeau').querySelector('img').src = 'images/foulard-' + gagne.id + '.png'; $('finCadeau').querySelector('p').textContent = 'Foulard « ' + gagne.nom + ' » débloqué'; $('porter').disabled = false; $('porter').textContent = 'Le porter'; }
    $('finSuite').hidden = !suite; if (suite) $('finSuite').textContent = mot || verbe(suite) + ' ' + leNom(suite);
    (suite ? $('finSuite') : $('finAccueil')).focus({ preventScroll: true });
  }
  $('finSuite').addEventListener('click', () => lancer(apres));
  $('finAccueil').addEventListener('click', () => montrer(null));
  $('porter').addEventListener('click', () => { porter(cadeau.id); $('porter').textContent = 'Porté'; $('porter').disabled = true; });

  /* ---------- Ouverture : vidéo de lancement, à chaque démarrage de l'appli et nulle part ailleurs ----------
     Le premier toucher est obligatoire : iOS et Chrome refusent de lancer une vidéo avec le son sans lui. */
  const o = $('oVideo'); let secours = null;
  function entrer() {
    if ($('ouverture').hidden) return;
    $('ouverture').hidden = true; o.pause(); o.removeAttribute('src'); o.load(); if (secours) URL.revokeObjectURL(secours);
    montrer(null); $('continuer').focus({ preventScroll: true });
  }
  if (SANS_VIDEO) { $('oVideo').hidden = $('oPasser').hidden = true; $('indices').hidden = true; } else o.src = 'lancement/lancement.mp4';
  const lireOuverture = () => o.play().catch(e => { if (e.name === 'NotAllowedError') $('oDebut').hidden = false; });
  $('oDebut').addEventListener('click', () => { if (SANS_VIDEO) return entrer(); $('oDebut').hidden = true; $('oPasser').focus({ preventScroll: true }); lireOuverture(); });
  $('oPasser').addEventListener('click', entrer);
  o.addEventListener('ended', entrer);
  o.addEventListener('error', async () => {
    if ($('ouverture').hidden) return; if (secours) return entrer();
    try { secours = await telecharger('lancement/lancement.mp4', () => {}); if ($('ouverture').hidden) return; o.src = secours; if ($('oDebut').hidden) lireOuverture(); } catch (e) { entrer(); }
  });
  addEventListener('keydown', e => { if ($('ouverture').hidden) return; if (e.key === 'Escape') entrer(); else if ((e.key === 'Enter' || e.key === ' ') && !$('oDebut').hidden && e.target === document.body) $('oDebut').click(); });
  document.addEventListener('visibilitychange', () => { if ($('ouverture').hidden || !$('oDebut').hidden) return; if (document.hidden) o.pause(); else lireOuverture(); });

  accueil(); $('accueil').inert = true; document.documentElement.style.overflow = 'hidden';
}
