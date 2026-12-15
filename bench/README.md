# Banc (v1.497)
Chromium headless (Playwright) charge `../index.html`, réseau bloqué (file:// seulement).
- `node bench/run.js '{"devp":1,"rivd":false,"grk":0.12}' 30,50,90 hasard,concentre,armes,sorts,tank,familiers VIES DUELS GRAINE out.json [dossier_source]`
  victoires d'un cogneur humain construit selon un profil (choix des cartes de niveau) contre des rivaux bruts `makeRival(L)` (non calibrés : comparer les profils entre eux, pas le niveau absolu). `devp` = probabilité qu'un objet gagne un bloc par niveau.
- `node bench/abl.js NIV PROFIL VIES GRAINE out.json` : ablation (victoires perdues en retirant chaque carte).
- MFXK étant `const`, tester une variante = copier le dossier, modifier, passer le dossier en dernier argument.
