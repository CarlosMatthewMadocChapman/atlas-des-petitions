# Atlas Connect V1

[Composer une sélection](https://radiodufutur.com/atlas/connect/) · [Démonstration externe](https://carlosmatthewmadocchapman.github.io/atlas-des-petitions/connect-demo/)

## Utiliser / Use

Choisir les sources, familles, mots-clés, statuts, nombre et présentation ; copier le lien ou le code iframe. Les filtres sont combinés par ET entre catégories, par OU dans une même catégorie. « Famille principale uniquement » reproduit le classement des pages thématiques. Tous les filtres de la recherche de l’Atlas sont conservés dans le passage vers Connect, y compris les dates, soutiens, commissions, constellation, tri et graine.

Choose sources, topics, keywords, statuses, count and layout; copy the permanent link or iframe code. Filter categories combine with AND; values within a category combine with OR. The interface language is separate from the original petition texts. Keyword search uses the original corpus and its existing expanded search engine.

```html
<iframe src="https://radiodufutur.com/atlas/connect/embed/?v=1&amp;sources=an,senat,europe&amp;theme=environnement&amp;limit=6&amp;view=cards&amp;lang=fr" title="Atlas Connect — environnement" width="100%" height="650" loading="lazy" referrerpolicy="no-referrer" style="border:0;max-width:100%"></iframe>
```

Le CMS doit autoriser les iframes. Ajuster la hauteur ; les résultats restent accessibles par défilement. Pour une CSP du site hôte : `frame-src https://radiodufutur.com`. Les plateformes officielles s’ouvrent dans un nouvel onglet. Aucun JavaScript à installer sur le site hôte.

The host CMS must allow iframes. Adjust the height as needed; all results remain accessible by scrolling. Allow `https://radiodufutur.com` in the host CSP's `frame-src`. Official petition links open in a new tab. No JavaScript installation is required on the host website.

## Contrat des URL

Route de configuration : `/atlas/connect/`. Vue seule : `/atlas/connect/embed/`.

| Paramètre | Valeurs |
| --- | --- |
| `v` | `1`, version du contrat |
| `sources` | `an`, `senat`, `europe`, séparés par des virgules |
| `lang` | `fr` ou `en` (interface) |
| `view` | `list` ou `cards` |
| `limit` | 1 à 50 résultats au total |
| `primary` | `1` : seule la famille principale compte |
| `ref` | Nom de l’organisation (attribution « Atlas local »), 80 caractères max, assaini |
| `refurl` | Site HTTPS de l’organisation ; les autres schémas sont ignorés |
| `q`, `theme`, `statut`, `commission`, `depuis`, `jusqua`, `min`, `max`, `dossier`, `tri`, `graine` | Contrat existant de `src/lib/filters.ts` |

Le lien est une sélection vivante : les mêmes filtres, graine et ordre sont rejoués sur les données courantes. Il ne fige pas une archive. Plusieurs sources alternent pour répartir le nombre maximum de résultats ; chacune conserve son ordre et ses identifiants. Le nombre de correspondances compte des fiches ; aucun total de signatures inter-sources n’est calculé. La page affiche explicitement cette méthode.

Les URL contiennent les filtres. Leur ouverture transmet nécessairement cette URL au serveur ; la saisie et le calcul des recherches restent locaux. Aucun compte, outil de suivi, formulaire ou service tiers n’est ajouté. Les données des signataires et coordonnées des organisateurs sont absentes du catalogue.

## Atlas local, galerie et snippets

Atlas local ajoute l’attribution d’une organisation à la sélection : le composeur propose deux champs (`ref`, `refurl`), reportés dans le lien permanent et le code HTML. La vue intégrée affiche alors « Sélection proposée par … », avec un lien vers le site de l’organisation si `refurl` est fourni. Les pétitions, sources et liens officiels restent ceux de l’Atlas ; aucune affiliation institutionnelle n’est suggérée. Seul HTTPS est accepté pour `refurl`.

La section « Galerie des intégrations » liste uniquement des intégrations vérifiées (`src/connect/integrations.ts`) ; les démonstrations de Radio du Futur n’impliquent aucun partenariat. Les exemples de la section « Organisations » portent un bouton « Copier le code HTML » pour des snippets prêts à coller.

Atlas local adds an organisation’s attribution to a selection: the composer offers two fields (`ref`, `refurl`), carried into the permanent link and the HTML code. The embedded view then shows “Selection proposed by …”, linking to the organisation’s website when `refurl` is provided. Petitions, sources and official links remain those of the Atlas; no institutional affiliation is suggested. Only HTTPS is accepted for `refurl`.

The “Integration gallery” section lists only verified integrations (`src/connect/integrations.ts`); Radio du Futur demonstrations imply no partnership. The examples in the “Organisations” section include a “Copy HTML code” button for ready-to-paste snippets.

## Sources et évolution

Connect lit les fichiers publiés de l’Atlas : `/atlas/data/`, `/atlas/senat/data/`, `/atlas/europe/data/`. Il réutilise `toPetitions`, `runQuery`, `createSearch`, les relations et les liens officiels existants. Les détails et index de recherche sont chargés à la demande, les fichiers partagés sont mis en cache en mémoire. Aucun nouveau catalogue ni collecteur.

Assemblée et Sénat : Licence Ouverte 2.0. Europe : CC BY 4.0 pour les contenus de la Commission ; textes d’initiatives cités avec leur provenance, sans extension de licence supposée. Chaque fiche conserve sa source, statut, publication, échéance disponible, date du compteur, provenance et lien officiel. Une information absente reste signalée comme telle.

`src/connect/model.ts` porte le contrat public et le registre des sources. Un futur adaptateur de campagnes associatives ou de flux devra définir : identifiant stable et espace d’identifiants, URL officielle autorisée, licence et portée de réutilisation, attribution, langue, dates de publication/observation/récupération, statuts documentés, politique d’exclusion des données personnelles et preuve d’autorisation. Il rejoindra le pipeline existant une fois ces conditions documentées. Aucune organisation n’est présentée comme partenaire par défaut.

La constellation n’est pas une présentation V1 : le composant existant dépend d’un graphe et de positions calculés pour une seule source, ainsi que du contexte et des commandes de l’Atlas complet. Les cartes et la liste partagent ici la même sélection accessible. Aucun graphe artificiel n’est produit entre sources.

## Construire et vérifier

`npm run build:site` reconstruit les trois espaces, puis les deux entrées Connect avec `vite.connect.config.ts`. Le processus d’actualisation des données appelle déjà ce build : Connect reste raccordé aux actualisations sans nouvelle tâche périodique.

`npm test`, `npm run lint`, `npm run typecheck`, `python -m pytest pipeline/tests -q` puis `npm run build:site`. Pour un aperçu du build complet : `npx vite preview --outDir ../public/atlas --base /atlas/`. Les tests du contrat comparent les sélections au moteur existant sur les trois vrais corpus ; les essais navigateur complètent ces tests pour les iframes, la copie, les largeurs mobiles et l’accessibilité.

Contact : [Radio du Futur](mailto:radiodufutur@protonmail.com?subject=Atlas%20Connect).
