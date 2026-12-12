# Hercule Workspace

Application Next.js personnelle avec PostgreSQL hébergé sur Neon.

## Fonctionnalités
- Tableau de bord avec indicateurs clients, tâches et projets.
- Sections Clients, Tâches, Projets, Personnel et Journal.
- Création et suppression d'éléments.
- Recherche dans les éléments.
- Connexion par mot de passe et cookie HTTP-only.
- Persistance PostgreSQL via Neon.

## Configuration
1. Créer un projet Neon PostgreSQL et récupérer la chaîne de connexion **pooled**.
2. Dans les variables d'environnement Vercel, ajouter :
   - `DATABASE_URL` : chaîne de connexion Neon.
   - `WORKSPACE_PASSWORD` : mot de passe privé long et unique.
3. Déployer le projet. La table `workspace_records` et son index sont créés automatiquement au premier chargement authentifié.
4. Pour le développement local, copier `.env.example` vers `.env.local`.

## Développement
```bash
npm install
npm run dev
```

## Sécurité
Ne jamais committer `.env.local` ou partager `DATABASE_URL`. Les routes de données exigent une session authentifiée. Le mot de passe doit être configuré dans Vercel avant d'ouvrir l'application.
