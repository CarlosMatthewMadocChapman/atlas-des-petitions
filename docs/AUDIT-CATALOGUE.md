# Audit du catalogue de pétitions

> Rapport généré automatiquement par `pipeline/` — ne pas modifier à la main. Jeu de données du 2026-12-14 (ressource « Pétitions au 14-12-2026 »), récupéré le 2026-12-14. Empreinte SHA-256 : `52556e12eb8e8a3d…`. Version du moteur : `rapprochement-1.1.0`.

## Volume et période

- **5620** pétitions, publiées entre **2020-10-01** et **2026-12-09**.
- Identifiants numériques de 9 à 8464 ; 2836 numéros de cette plage n'apparaissent pas dans le fichier (pétitions non publiées, retirées ou jamais ouvertes : le fichier ne permet pas de le dire).
- Identifiants en double : 0. Statuts inconnus : aucun.

### Écart avec le catalogue public ouvert

**Non relevé.** Pour documenter l'écart, consigner le nombre affiché sur la page des initiatives dans `pipeline/curation/public-count.json` (`{"count": N, "observed_on": "AAAA-MM-JJ", "note": "…"}`) ; ce rapport l'intégrera à la prochaine exécution.

## Pétitions absentes du fichier public

**0** pétitions publiées sur le site officiel manquent au fichier de data.gouv.fr. Elles ont été relues sur le site le 2026-12-07 et ajoutées ici, marquées comme telles. Le programme qui fabrique ce fichier classe comme inutilisé tout numéro inférieur au plus grand numéro déjà vu : une pétition encore en modération à ce moment n'y entre plus jamais.

## Statuts

| Statut | Pétitions |
| --- | --- |
| ouverte | 2740 |
| archivee | 1454 |
| classee | 1405 |
| expiree | 21 |

### Par année de publication

| Année | archivee | classee | expiree | ouverte | Total |
| --- | --- | --- | --- | --- | --- |
| 2020 | 179 | 0 | 0 | 0 | 179 |
| 2021 | 197 | 0 | 0 | 0 | 197 |
| 2022 | 323 | 0 | 0 | 0 | 323 |
| 2023 | 597 | 0 | 0 | 0 | 597 |
| 2024 | 158 | 123 | 19 | 26 | 326 |
| 2025 | 0 | 1206 | 2 | 552 | 1760 |
| 2026 | 0 | 76 | 0 | 2162 | 2238 |

## Soutiens (nombre de votes à la date du fichier)

Les signatures ne sont pas un compteur temps réel et ne mesurent ni la qualité ni la pertinence d'une proposition.

| Statistique | Valeur |
| --- | --- |
| min | 0 |
| p10 | 8 |
| p25 | 21 |
| median | 61 |
| p75 | 182 |
| p90 | 550 |
| p99 | 13556 |
| max | 2131368 |

| Tranche de soutiens | Pétitions |
| --- | --- |
| 0 à 9 | 676 |
| 10 à 49 | 1843 |
| 50 à 99 | 954 |
| 100 à 499 | 1526 |
| 500 à 999 | 255 |
| 1000 à 4999 | 244 |
| 5000 à 9999 | 38 |
| 10000 et plus | 62 |

La distribution est très asymétrique : médiane 61, maximum 2131368. Valeur absente pour 22 pétitions.

## Commissions et législatures

| Commission | Pétitions |
| --- | --- |
| Commission des lois constitutionnelles, de la législation et de l’administration générale de la République | 2065 |
| Commission des affaires sociales | 1080 |
| Commission des affaires économiques | 750 |
| Commission des affaires culturelles et de l'éducation | 545 |
| Commission des finances, de l’économie générale et du contrôle budgétaire | 505 |
| Commission du développement durable et de l’aménagement du territoire | 344 |
| Commission des affaires étrangères | 256 |
| Commission de la défense nationale et des forces armées | 47 |
| (non renseignée) | 28 |

| Législature | Pétitions |
| --- | --- |
| (non renseignée) | 4166 |
| 2022-2024 | 947 |
| 2017-2022 | 507 |

## Champs absents

| Champ | Valeurs absentes |
| --- | --- |
| commission | 28 |
| legislature | 4166 |
| decision | 3851 |
| deadline | 4 |
| votes | 22 |
| published | 0 |

Descriptions : longueur médiane 1594 caractères, maximum 9973 ; 6 sont proches du plafond de la colonne et peuvent être tronquées ; la description issue du jeu de données n'est donc pas toujours le texte intégral.

## Doublons et rapprochements

- Titres identiques après normalisation : 126 groupes, 286 pétitions concernées.

| Titre répété | Occurrences |
| --- | --- |
| Pétition pour la dissolution de la BRAV-M | 12 |
| Supprimer CNews de l'audiovisuel français | 7 |
| Un logement décent et sans condition pour la totalité des sans-abri en France ! | 6 |
| Contre la loi Duplomb | 5 |
| Rétablissement de la peine de mort | 4 |
| Dissolution de la BRAV-M | 4 |
| Loi duplomb | 4 |
| petition contre la loi Duplomb | 4 |

- Relations calculées : {'proche': 468, 'complementaire': 7988, 'comparaison': 17, 'thematique': 1271}.
- Dossiers thématiques automatiques : 451, regroupant 2187 pétitions.

## Familles thématiques (catégorisation automatique)

| Famille | Pétitions |
| --- | --- |
| Démocratie et institutions | 1249 |
| Solidarités et social | 890 |
| Droits fondamentaux | 888 |
| Santé | 878 |
| Économie et fiscalité | 858 |
| Justice et sécurité | 827 |
| Travail et emploi | 673 |
| Territoires et services publics | 619 |
| Environnement et climat | 452 |
| Médias et information | 425 |
| Éducation et jeunesse | 404 |
| Europe et international | 352 |
| Numérique et données | 336 |
| Agriculture et alimentation | 268 |
| Transports et mobilités | 259 |
| Culture et patrimoine | 254 |
| Condition animale | 216 |
| Énergie | 211 |
| Logement | 197 |
| Défense et sécurité nationale | 148 |

3387 pétitions ont plusieurs thèmes ; 423 n'en ont aucun.

## Vocabulaire qui marque chaque année

| Année | Termes sur-représentés |
| --- | --- |
| 2020 | nocifs, tradition, beau, errants, cerveau, cruaute, attentats, diminuer |
| 2021 | vaccination, vacciner, covid, virus, pandemie, confinement, sanitaire, alinea |
| 2022 | bureau, russe, anormal, bureaux, site, election, gaz, livraison |
| 2023 | brav, contrariete, lallement, entachent, voltigeurs, baillonner, brigade, abat |
| 2024 | capitale, but, benefique, emmanuel, referendum, vise, significatif, promouvoir |
| 2025 | etat, duplomb, citoyennes, sante, annees, economie, politique, public |
| 2026 | public, publique, droit, personnes, cnews, protection, politique, certains |

## Incohérences et ambiguïtés repérées

- 22 pétitions sans nombre de soutiens (Counter({'expiree': 21, 'archivee': 1})).
- Le champ `legislature` est vide pour la majorité des pétitions récentes.
- Le champ `decision_commission` mêle des décisions individuelles et un texte-type de classement d'office.
- Une même demande peut être déposée plusieurs fois : les soutiens ne s'additionnent pas.

## Avertissements du chargement

- aucun
