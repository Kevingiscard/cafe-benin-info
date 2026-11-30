# Checklist sécurité, Café Bénin (30 novembre 2026)

Vérifié dans le dépôt (fichier _headers et pages) :
- [x] HTTPS forcé (HSTS max-age 31536000)
- [x] X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy (payment=() )
- [x] CSP définie, frame-ancestors 'none'
- [x] Aucune clé privée ni mot de passe dans les fichiers publics (à revérifier à chaque publication)

À vérifier en ligne (non testé ici) :
- [ ] En-têtes réellement servis par Cloudflare Pages (le fichier _headers est lu par Cloudflare Pages, la réponse doit être contrôlée)
- [ ] Fonctions d'avis/vote : fonctionnent-elles sur Cloudflare Pages (elles ont été écrites pour EdgeOne)

Exigé avant toute collecte ou vente future (non en place) :
- [ ] Authentification admin à deux facteurs, rôles distincts
- [ ] Journal des accès, sauvegardes chiffrées, test de restauration
- [ ] Protection API contre les abus, validation des entrées, XSS, injections
- [ ] Webhooks de paiement signés, confirmation côté serveur, idempotence
- [ ] Rotation des clés, plan de réponse aux incidents, notification des violations
- [ ] AIPD si risque élevé
