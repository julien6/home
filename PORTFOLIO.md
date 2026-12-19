# Gérer le portfolio

Le site utilise des pages statiques Astro. La production est prévue à l'adresse `https://julien6.github.io/home/` ; la prévisualisation publique se trouve sous `https://julien6.github.io/home/preview/`. Les contenus sont stockés dans `src/content/` et éditables avec Pages CMS.

## Préparation initiale

1. Vérifier sous **Settings → Pages** que le site est servi depuis la branche `gh-pages`, dossier `/ (root)`, et que GitHub Actions dispose de la permission d'écrire dans le dépôt. La branche `gh-pages` doit déjà exister pour créer un aperçu sans remplacer le site public existant.
2. Créer une branche `review` à partir de `master` et y pousser les fichiers de cette version, sans fusionner dans `master` tant que l’aperçu n’a pas été validé. Se connecter à [Pages CMS](https://app.pagescms.org/) avec le compte GitHub propriétaire et autoriser son application GitHub pour ce dépôt. Dans le projet Pages CMS, sélectionner systématiquement `review` pour les modifications.
3. Ne pas inviter de collaborateurs si vous souhaitez être seul à utiliser l'éditeur et vérifier les personnes disposant de droits d'écriture sur GitHub. Pages CMS authentifie les éditeurs : les fichiers d'un dépôt public restent lisibles par tous. Pour empêcher les écritures accidentelles sur `master`, configurer une règle de protection GitHub adaptée au dépôt et vérifier ses exceptions administrateur.

## Modifier, prévisualiser et publier

1. Ouvrir la branche `review` dans Pages CMS, sélectionner la rubrique voulue, modifier les champs anglais et français, puis enregistrer. L'enregistrement crée un commit sur `review` ; il ne publie pas les changements en production.
2. Attendre la fin de l'action **Publish portfolio or review preview** dans GitHub Actions et consulter `https://julien6.github.io/home/preview/`. Un push sur `review` met à jour seulement l'aperçu ; le site public existant est conservé.
3. Ouvrir une pull request de `review` vers `master`. Vérifier les modifications, les liens, l'aperçu et les contrôles, puis fusionner uniquement lorsque le contenu est prêt. L'action reconstruit alors la production depuis `master`, sans effacer le dernier aperçu.
4. Après publication, remettre la branche `review` à jour avec `master` avant les prochaines modifications. Éviter de modifier simultanément le même contenu sur les deux branches ; résoudre explicitement les éventuels conflits.

**L'aperçu est public** pour toute personne disposant de l'adresse, même s'il est marqué pour ne pas être indexé. La branche et ses données sont également publiques dans un dépôt public. Ne pas y enregistrer d'informations confidentielles ou de textes non autorisés à la diffusion. Supprimer la branche `review` ne supprime pas automatiquement l'aperçu déjà publié.

Un échec de construction laisse la version déjà publiée intacte. Voir l'onglet Actions pour le détail ; le déploiement ne démarre qu'après une compilation réussie. La création de la branche, l'installation de Pages CMS et les réglages GitHub nécessitent une intervention sur votre compte : le dépôt seul ne les active pas.

## Contenu

Les formulaires de `.pages.yml` couvrent profil, actualités, publications, projets, axes de recherche, enseignements, encadrements, CV, activités scientifiques, exposés et distinctions. Les champs portant la mention « français » permettent de compléter la traduction à côté du texte anglais ; les noms propres et les titres originaux d'articles peuvent rester inchangés.

Pour une publication, conserver son identifiant stable et saisir uniquement les ressources disponibles : DOI, PDF, code, présentation et BibTeX. Les identifiants de projets servent à associer la publication à une fiche projet. Les données importées automatiquement sont séparées des notices manuelles ; vérifier les propositions et les rapprochements ambigus avant de les intégrer. Les publications acceptées mais pas encore indexées peuvent être ajoutées manuellement.

Dans **Projets et logiciels**, un identifiant stable, une présentation bilingue, l'URL du projet et celle de sa documentation permettent de construire une fiche. Le champ catégorie accepte `research` (recherche), `methods` (méthodes et logiciels) ou `applications` (travaux appliqués) ; les autres valeurs figurent sous « Autres projets ». La case de mise en avant permet de choisir les projets et publications affichés sur l’accueil. Les formulaires d'enseignement et d'encadrement acceptent période, établissement, description et lien. Les fichiers non décrits par Pages CMS peuvent être modifiés dans GitHub ou localement ; ne pas effacer de champs non affichés.

## Publications importées

Le lien vers votre profil Google Scholar reste disponible sur le site. Une action hebdomadaire interroge HAL, DBLP et ORCID et ouvre, en cas de changements, une pull request `bibliography-sync` vers `master`. Activer dans les réglages GitHub Actions l’autorisation de créer des pull requests. Ces trois catalogues peuvent différer de Google Scholar ou être indisponibles. **Les références importées sont des candidates et ne sont pas affichées automatiquement** : HAL contient notamment des homonymes. Examiner la pull request, vérifier chaque référence et ajouter manuellement les publications souhaitées ou leur identifiant `source_ids` à une notice existante. Les articles manuels et leurs corrections ne sont pas écrasés. Un échec total conserve le dernier état valide ; consulter les journaux de chaque source pour détecter les échecs partiels. L’import ne bloque pas la publication des autres changements.

## Développement local

Utiliser Node.js 22.24.0 ou une version plus récente compatible (minimum 22.23.4), puis `npm ci` et `npm start` pour l'aperçu local. `npm run build` produit les fichiers statiques dans `dist/`. Le site de production est construit avec `SITE_BASE=/home/` ; l'aperçu emploie `SITE_BASE=/home/preview/`. Garder le préfixe adapté lors du contrôle des liens et documents. Le fichier historique `src/editable-stuff/config.js` est conservé comme archive, mais le nouveau site lit les données de `src/content/`.

Les dossiers de candidature personnels dans `candidatures/` sont ignorés par Git. Ils ne sont pas publiés avec le site ; seuls les documents explicitement placés dans `public/documents/` sont prévus pour être accessibles aux visiteurs.

Le formulaire complet de candidature à la chaire FLOMAS a été retiré des fichiers à publier ; la page du projet renvoie à la fiche officielle MIAI. Les anciennes URL du CV académique renvoient à la version actuelle. Les copies historiques sont conservées localement dans `candidatures/archives-portfolio/`. Les versions ayant déjà été publiées peuvent cependant rester accessibles dans l'historique Git ou des copies externes ; cette préparation ne les efface pas rétroactivement.
