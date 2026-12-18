# Plateforme Animateur — espaces utilisateurs et tâches

Application Express avec une vue isométrique collaborative, calendrier hebdomadaire/mensuel, authentification, espaces privés, partage explicite de tâches, historique durable et rapports CSV.

## Scène isométrique

Dans **Scène & Tâches**, les boutons **Développement**, **Support** et **Infrastructure** mettent en évidence les postes et outils de l'espace choisi. L'échelle d'avancement de l'équipe est affichée sur un panneau mural dans la scène plutôt que sous celle-ci; le plein écran ouvre directement la scène en perspective 3D. Les avatars sont placés par défaut selon leur équipe/fonction; les personnes peuvent déplacer leur propre avatar par glisser-déposer (un administrateur peut déplacer tous les avatars), puis choisir son activité depuis la scène ou **Mon compte**. Le bouton **Replacer au poste** restaure l'emplacement suggéré. La couleur de chaque équipe se règle dans sa fiche ou **Mon compte** et colore ses tâches dans le calendrier. La présence est déterminée par un ping périodique de l'adresse IPv4 privée renseignée dans **Mon compte**; elle ne dépend pas d'une session ouverte. Utilisez une adresse fixe ou réservée sur le réseau local et autorisez les requêtes ICMP Echo dans le pare-feu de l'appareil. Seules les plages IPv4 privées `10.0.0.0/8`, `172.16.0.0/12` et `192.168.0.0/16` sont acceptées. Un appareil qui ne répond plus pendant 45 secondes est affiché hors ligne. Le mode **Interface compacte** masque l'en-tête et la navigation; la scène, le calendrier, la vue semaine et les utilisateurs ont aussi des commandes plein écran. Les avatars s'animent discrètement sur place pendant le travail. Le parcours collectif relie le départ aux étapes et à l'arrivée; quand une tâche est terminée, son responsable le parcourt une seule fois et la progression d'équipe avance. Aucun avatar ne fait de va-et-vient continu sur le parcours. Les animations respectent le réglage de réduction des mouvements du système.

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

Pour accéder à l'application depuis un autre appareil du même réseau, lancez-la en indiquant l'adresse IPv4 de cet ordinateur, par exemple `npm.cmd run dev -- --host=10.10.10.25`, puis ouvrez `http://10.10.10.25:3000` sur l'autre appareil. Remplacez l'adresse d'exemple par celle affichée par `ipconfig`. Vous pouvez aussi définir `HOST=10.10.10.25` dans `.env`. Si la connexion est bloquée, autorisez le port TCP 3000 pour Node.js sur le réseau privé dans le pare-feu Windows. Sans option `--host` ou variable `HOST`, le serveur écoute sur toutes les interfaces IPv4 (`0.0.0.0`).

Le fichier `.env` local est ignoré par Git. `.env.example` fournit un modèle sans secret réel. En déploiement, configurez les variables dans le gestionnaire de secrets de la plateforme plutôt que de publier `.env`; le serveur peut également recevoir ses variables directement depuis l'environnement.

## Comptes, espaces et partage

- L'administrateur conserve la vue globale, gère les membres et crée les comptes depuis **Utilisateurs & Tables**.
- Un compte standard ne peut pas créer d'utilisateurs. L'administrateur peut promouvoir un compte actif au rôle administrateur ou le rétrograder; le dernier administrateur actif et son propre rôle sont protégés.
- Tous les membres voient la scène, les équipes et les tâches. Le filtre **Mes tâches** restreint les listes; les tâches non affectées à l'utilisateur sont en lecture seule. Les tâches partagées explicitement restent modifiables.
- Une tâche peut être affectée à plusieurs membres depuis le calendrier. Le propriétaire peut ajouter ou retirer des membres; le statut est commun aux personnes affectées.
- La vue d'ensemble du calendrier aligne, par colonne, les tâches déployées du jour pour chaque membre. Toute nouvelle tâche est d'abord un brouillon; son responsable (ou l'administrateur) la dépose dans la zone **Déployer** pour la publier au calendrier. Les tâches existantes restent déployées.
- Le formulaire de création hebdomadaire propose un assistant local pour découper un message en brouillons de tâches. Il reconnaît les rubriques, listes numérotées et puces des comptes-rendus, rattache les phrases de continuation à la bonne puce et conserve la rubrique ainsi que le texte source dans les détails; un en-tête d'auteur/heure et les formules de clôture sont ignorés. Si l'auteur est reconnu, il est proposé comme responsable par défaut. Pour un texte libre, utilisez une tâche par ligne ou séparez-les par point-virgule, « puis » ou « ensuite ». Les mentions `@Prénom` et `@{Nom complet}` affectent les membres; les mentions inconnues ou ambiguës sont signalées. Les titres et détails sont modifiables et les tâches supprimables dans l'aperçu; les affectations sont affichées avant création. Les formulaires de tâche acceptent aussi des détails facultatifs. Un bouton d'information ouvre les détails dans une fenêtre superposée, sans augmenter la hauteur des cartes du calendrier. Pour un compte standard, le membre connecté reste propriétaire et les personnes mentionnées sont ajoutées comme membres. La limite est de 20 tâches par analyse. L'assistant n'envoie pas le message à un service externe.
- Dans **Présences, congés & astreintes**, chaque membre peut enregistrer ses propres congés ou absences; l'administrateur peut en déclarer pour toute l'équipe, les supprimer et affecter une astreinte à un membre pour une date précise. Une astreinte ne se répète pas; les anciennes rotations hebdomadaires sont désactivées et peuvent être supprimées par l'administrateur. L'équipe voit les présences, absences et astreintes de la semaine affichée. L'onglet **Routines d'équipe** permet à l'administrateur de créer, modifier, activer, désactiver et supprimer des habitudes récurrentes par jours, horaires et équipe (par exemple une pause déjeuner); les routines actives apparaissent dans le calendrier et peuvent être masquées séparément. Les astreintes et congés/absences apparaissent dans le calendrier avec des commandes indépendantes pour les masquer ou les réafficher, sans changer de vue. L'administrateur choisit les couleurs des congés/absences et des astreintes et règle la rotation des cartes de 15 à 600 secondes (60 secondes par défaut); les cartes tournent au sein de leur journée sans modifier leur date.
- À la création, une date précise (facultative) rend une tâche ponctuelle, affichée uniquement à cette date; si elle est laissée vide, le jour choisi conserve la récurrence hebdomadaire. Le glisser-déposer d'une tâche ponctuelle modifie sa date précise.
- Le calendrier est synchronisé automatiquement entre les sessions ouvertes (vérification toutes les cinq secondes). En vue **Semaine**, les personnes peuvent déplacer leurs tâches déployées vers un autre jour par glisser-déposer depuis la liste personnelle ou le calendrier; l'administrateur peut déplacer toutes les tâches. Le déplacement change le jour récurrent de la tâche. En vue **Mois**, chaque tâche hebdomadaire n'est affichée qu'une fois, à sa première occurrence du mois.
- Une case **Rappel animé** permet d'activer le rappel à l'heure prévue. Les tâches existantes avec une heure conservent leur rappel; le réglage de chaque tâche peut être modifié dans sa fiche. À l'heure choisie, l'application annonce la tâche, fait sonner visuellement l'avatar concerné et zoome sur sa tête.
- Quand l'heure d'une tâche planifiée arrive, sa carte passe en tête des tâches du jour avec un zoom léger et un déplacement animé. L'animation respecte la réduction des mouvements du système.
- **Discussion de l'équipe** comprend un salon général et des conversations privées. L'administrateur autorise ou bloque l'accès pour chaque compte et peut réinitialiser un PIN oublié; les personnes autorisées créent un PIN personnel de 6 à 8 chiffres, nécessaire pour ouvrir le chat et à ressaisir après 24 heures. Tout changement de page verrouille aussi le chat côté serveur; la fenêtre flottante se réduit vers sa bulle en bas à droite, et le raccourci peut être masqué ou réaffiché depuis le menu principal hamburger. Le fil défile automatiquement vers le bas quand un nouveau message arrive. Dans la page de discussion, le fil des messages défile à l'intérieur de sa fenêtre, sans scroll de page ni barre de défilement visible. Les messages acceptent les emojis Unicode, les photos avec légende et les réactions; les noms des personnes ayant réagi sont affichés sous chaque réaction. Les messages affichent l'avatar de leur auteur et expirent après 24 heures. Les photos sont redimensionnées et compressées avant l'envoi. Le PIN protège l'accès mais ne constitue pas un chiffrement de bout en bout. Le fil propose plusieurs thèmes et densités d'affichage mémorisés sur l'appareil, un centre de notifications non lues et un menu d'actions pour copier ou supprimer un message (l'auteur ou un administrateur peut le supprimer). Les nouvelles conversations affichent un badge et une notification générique même lorsque le chat est verrouillé; aucun contenu n'est révélé avant la saisie du PIN. Les notifications détaillées du navigateur sont disponibles après accord de l'utilisateur. Un navigateur ne peut pas empêcher de façon fiable les captures d'écran prises par le système ou un autre appareil.
- Le **Bloc-notes de l’équipe** est accessible depuis une bulle flottante sur toutes les vues. Les notes sont privées par défaut; leur auteur peut les partager en lecture seule avec toute l’équipe, les modifier ou les supprimer. Une note peut recevoir un rappel ponctuel destiné uniquement à son auteur; un panneau d’alerte animé et accessible s’affiche dans l’application lorsque la personne est connectée. Dans **Mon compte**, chaque personne peut activer les notifications navigateur et les tester; elles nécessitent l’autorisation du navigateur et l’application doit rester ouverte en arrière-plan. Un rappel arrivé pendant que l’application était fermée est présenté à la prochaine connexion. Les transitions de navigation et contrôles sont adaptés aux petits écrans et respectent le réglage de réduction des animations.
- La navigation principale (Scène & Tâches, Utilisateurs & Tables, Semaine, Discussion, Historique et Mon compte) ainsi que les réglages d'apparence, les préférences et les filtres sont regroupés dans le menu hamburger en haut de l'interface. Le fond du tableau de bord et sa densité, ainsi que la densité des messages, sont personnalisables et mémorisés localement pour chaque utilisateur. Le mode **Interface compacte** masque toujours l'en-tête; son bouton de sortie reste disponible.
- Si aucun membre n'existe au premier démarrage, les profils Hasina (Support & Gest), Fandresena (Tech soft & Hard), Nicolas (Chef departement), Tantely (Admin sys et Res), Leonce (App metier) et Alex (Stagiaire) sont créés. Les profils et tâches déjà présents sont conservés; Leonce est ajouté si nécessaire pour le compte administrateur.
- **Mon compte** permet de modifier le nom affiché, le profil membre, l'avatar, le mot de passe et l'adresse IPv4 privée utilisée pour la présence. L'adresse e-mail reste non modifiable depuis l'application. L'historique personnel rassemble les changements du profil et les changements de statut des tâches auxquelles le membre est affecté; sa pagination permet d'afficher 10, 25 ou 50 activités par page.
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
| `HOST` | Non | Adresse d'écoute, `0.0.0.0` par défaut; peut aussi être indiquée avec `--host` |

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
