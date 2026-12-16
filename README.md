# Rencontres d’une vie

Application web de rencontres pour adultes (18+) — interface française, thème bleu nuit et bleu lumineux.

## Ce qui est inclus

- Interface responsive mobile / ordinateur
- Inscription et connexion par e-mail avec Supabase Auth
- Création et modification d’un profil
- Découverte et filtrage des profils par nom, ville et âge maximum
- Envoi de J’aime
- Messagerie privée (base de données)
- Blocage et signalement
- Règles Row Level Security de départ dans `supabase/schema.sql`

## Démarrage local

Prérequis : Node.js 18 ou plus.

```bash
npm install
cp .env.example .env
npm run dev
```

Créez un projet sur https://supabase.com, puis :
1. Ouvrez **SQL Editor** et exécutez `supabase/schema.sql`.
2. Dans **Project Settings > API**, copiez l’URL du projet et la clé `anon` publique dans `.env`.
3. Dans **Authentication > URL Configuration**, définissez l’URL locale de redirection et les URL de production autorisées.
4. Redémarrez `npm run dev`.

Sans identifiants Supabase, l’interface affiche des profils de démonstration fictifs. Les comptes et données réels ne fonctionnent qu’après configuration.

## À compléter avant une ouverture publique

Cette archive est un MVP de départ, pas un service déjà hébergé ni prêt à accueillir le public. Avant toute mise en ligne :
- ajouter le téléversement sécurisé des photos (bucket privé/public avec règles adaptées) ;
- finaliser la logique de « match » réciproque et la liste réelle des conversations ;
- ajouter la réception temps réel des messages, pagination et anti-spam ;
- créer une interface de modération et un processus de traitement des signalements ;
- ajouter vérification d’âge adaptée, conditions d’utilisation, politique de confidentialité, consentement cookies si nécessaire et procédure de suppression/export des données ;
- faire auditer les politiques RLS et tester les scénarios d’abus, d’usurpation et de fuite de données ;
- configurer sauvegardes, surveillance, limitation de débit et HTTPS sur l’hébergeur.

## Gratuité

Le code ne contient aucun abonnement, crédit ou fonctionnalité premium. Supabase et l’hébergement peuvent proposer des offres gratuites avec limites et peuvent devenir payants selon l’usage. « 100 % gratuit » ne peut donc pas être garanti pour une plateforme publique à grande échelle.
