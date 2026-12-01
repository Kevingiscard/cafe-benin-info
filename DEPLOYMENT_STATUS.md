# État des déploiements

## Site officiel (gratuit, lien unique)
**URL :** https://cafe-benin.pages.dev/

## Dernier état
- Branche `main` à jour
- Site public servi sur Cloudflare Pages (seule adresse officielle)
- Ancienne adresse Vercel : redirection permanente vers cafe-benin.pages.dev
- Copie historique Tencent Cloud EdgeOne conservée, hors lien officiel
- Workflow GitHub Actions `pages-deploy.yml` : validation automatique uniquement (`npm run verify`), aucune étape de publication
- Synchronisation `main` → EdgeOne : à confirmer dans la console Tencent (source d’origine, déclencheur, dernier déploiement et statut du build)
- Aucun domaine personnalisé actif (100 % gratuit)

## Prochaines étapes recommandées
1. Comparer le commit `main` avec la version effectivement servie après publication
3. Tester les parcours clés sur mobile et desktop
