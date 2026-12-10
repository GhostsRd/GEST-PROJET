# Plateforme Animateur — espaces utilisateurs et tâches

Application Express avec une vue isométrique collaborative, calendrier hebdomadaire/mensuel, authentification, espaces privés, partage explicite de tâches, historique durable et rapports CSV.

## Scène isométrique

Dans **Scène & Tâches**, les boutons **Développement**, **Support** et **Infrastructure** mettent en évidence les postes et outils de l'espace choisi. Les avatars restent à un poste fixe du bureau IT, affecté d'après l'équipe/fonction à la création du profil et modifiable depuis la fiche ou **Mon compte**. Ils s'animent discrètement sur place pendant le travail. Le parcours collectif relie le départ aux étapes et à l'arrivée; quand une tâche est terminée, son responsable le parcourt une seule fois et la progression d'équipe avance. Aucun avatar ne fait de va-et-vient continu sur le parcours. La scène agrandie présente les zones avec peu de libellés, et conserve le glisser-déposer, la perspective 3D et le plein écran. Chacun peut choisir son équipement et son activité d'avatar depuis **Mon compte** ou sa fiche. Les animations respectent le réglage de réduction des mouvements du système.

## Prérequis et démarrage

- Node.js 22.13 ou plus récent (`node:sqlite` est intégré à Node).
- Windows PowerShell : si l'exécution de `npm.ps1` est bloquée, utilisez `npm.cmd`.

```powershell
npm.cmd install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm.cmd start
```

Remplacez dans `.env` `ADMIN_EMAIL` par une adresse valide et `ADMIN_PASSWORD` par un secret unique d'au moins 12 caractères avant le premier démarrage. Ouvrez ensuite `http://localhost:3000` et connectez-vous avec ces identifiants. Le mot de passe n'est jamais stocké en clair. Les variables de bootstrap ne recréent pas l'administrateur à chaque démarrage.

Le fichier `.env` local est ignoré par Git. `.env.example` fournit un modèle sans secret réel. En déploiement, configurez les variables dans le gestionnaire de secrets de la plateforme plutôt que de publier `.env`; le serveur peut également recevoir ses variables directement depuis l'environnement.

## Comptes, espaces et partage

- L'administrateur conserve la vue globale, gère les membres et crée les comptes depuis **Utilisateurs & Tables**.
- Un compte standard ne peut pas créer d'utilisateurs. L'administrateur peut promouvoir un compte actif au rôle administrateur ou le rétrograder; le dernier administrateur actif et son propre rôle sont protégés.
- Tous les membres voient la scène, les équipes et les tâches. Le filtre **Mes tâches** restreint les listes; les tâches non affectées à l'utilisateur sont en lecture seule. Les tâches partagées explicitement restent modifiables.
- Une tâche peut être affectée à plusieurs membres depuis le calendrier. Le propriétaire peut ajouter ou retirer des membres; le statut est commun aux personnes affectées.
- Si aucun membre n'existe au premier démarrage, les profils Hasina (Support & Gest), Fandresena (Tech soft & Hard), Nicolas (Chef departement), Tantely (Admin sys et Res), Leonce (App metier) et Alex (Stagiaire) sont créés. Les profils et tâches déjà présents sont conservés; Leonce est ajouté si nécessaire pour le compte administrateur.
- **Mon compte** permet de modifier le nom affiché, le profil membre, l'avatar et le mot de passe. L'adresse e-mail reste non modifiable depuis l'application. L'historique personnel rassemble les changements du profil et les changements de statut des tâches auxquelles le membre est affecté.
- Un administrateur peut gérer les partages dans le calendrier et désactiver ou réinviter un compte.
- Les invitations et réinitialisations utilisent SMTP. En développement local sans SMTP, le lien d'invitation est affiché à l'administrateur et les liens de réinitialisation apparaissent dans la console du serveur. Aucun lien de secours n'est exposé en production.
- La personne invitée ouvre le lien et choisit son mot de passe; elle se connecte ensuite avec son adresse e-mail et ce mot de passe. Si l'interface indique que le serveur ne répond pas, redémarrez l'application avec `npm.cmd start` et réessayez. En développement, un lien utilisant `localhost` ou `127.0.0.1` n'est accessible que depuis la machine qui héberge l'application; configurez `APP_BASE_URL` pour des liens destinés à des utilisateurs distants.
- Les mots de passe doivent contenir au moins 12 caractères. Les sessions sont stockées côté serveur et protégées par cookie `HttpOnly`, contrôle CSRF et limitation des tentatives de connexion.

## Configuration SMTP et déploiement

Configurez les variables dans `.env` en local ou dans l'environnement / gestionnaire de secrets du serveur (ne placez pas les secrets SMTP dans le dépôt) :

| Variable | Requise | Description |
| --- | --- | --- |
| `SMTP_HOST` | Pour les e-mails en production | Hôte du serveur SMTP |
| `SMTP_PORT` | Avec SMTP | Port TLS implicite, actuellement `465` |
| `SMTP_FROM` | Avec SMTP | Adresse expéditrice |
| `SMTP_USER` / `SMTP_PASS` | Selon le fournisseur | Identifiants SMTP |
| `APP_BASE_URL` | Recommandée | URL HTTPS publique utilisée dans les liens |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Premier démarrage seulement | Création du premier administrateur |
| `DATABASE_PATH` | Non | Chemin personnalisé du fichier SQLite |
| `PORT` | Non | Port HTTP, `3000` par défaut |

En production, placez l'application derrière HTTPS, définissez `NODE_ENV=production` et utilisez un stockage persistant pour le fichier SQLite (par défaut `data/app.sqlite`). Sauvegardez ce fichier régulièrement. N'exposez pas le répertoire `data` sur le web.

### Déploiement Docker

L'image utilise Node.js 22, démarre sans embarquer les secrets ni les données locales et stocke SQLite dans `/app/data`. Pour un premier démarrage, copiez `.env.example` vers `.env` et renseignez une adresse administrateur valide ainsi qu'un mot de passe d'au moins 12 caractères. Ne copiez jamais ce fichier dans l'image ni dans le dépôt. Pour migrer une installation existante, arrêtez l'ancien serveur, sauvegardez sa base SQLite et restaurez-la dans le volume avant le premier démarrage du conteneur.

```powershell
docker build -t plateforme-animateur-iso .
docker volume create animateur-data
docker run --detach --name plateforme-animateur --restart unless-stopped --env-file .env -p 3000:3000 --mount type=volume,source=animateur-data,target=/app/data plateforme-animateur-iso
```

Le volume nommé conserve la base entre les redémarrages et les mises à jour de l'image. Le conteneur inclut un healthcheck HTTP; placez-le derrière un proxy HTTPS en production et fournissez les variables SMTP et `APP_BASE_URL` via la configuration secrète de l'hôte.

### Déploiement GitHub Actions

`.github/workflows/deploy.yml` construit puis déploie l'image après chaque push sur `main`, ou à la demande. Il nécessite un runner auto-hébergé Linux x64 avec Docker installé et accessible à l'utilisateur du runner. Dans les paramètres du dépôt GitHub, configurez les secrets `ADMIN_EMAIL` et `ADMIN_PASSWORD`; ajoutez les secrets `SMTP_USER` et `SMTP_PASS` ensemble si le serveur SMTP demande une authentification. Configurez les variables `APP_BASE_URL` (origine HTTPS publique), `SMTP_HOST` et `SMTP_FROM`; `SMTP_PORT` est facultatif (465 par défaut) et `ADMIN_NAME` est facultatif (Leonce par défaut). Le runner conserve les données dans le volume Docker `animateur-data` et expose l'application sur le port 3000. Le workflow ne publie pas l'image dans un registre.

## Migration et historique

Au premier démarrage, `data/state.json` est importé dans SQLite sans supprimer le fichier source. Ensuite, SQLite est la source de vérité; les modifications ultérieures du JSON ne sont pas importées automatiquement.

L'historique complet des changements de statut est conservé dans SQLite, même si les entrées visibles dans l'interface sont limitées. Depuis **Historique**, l'administrateur et les utilisateurs autorisés peuvent exporter le CSV complet ou celui d'un mois et consulter le bilan mensuel. Les tâches préexistantes sont récurrentes chaque semaine selon leur jour. Leur date de création historique n'étant pas connue, elles ne sont pas comptées comme nouvelles tâches dans le bilan.
