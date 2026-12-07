# Audit du catalogue de pétitions

> Rapport généré automatiquement par `pipeline/` — ne pas modifier à la main. Jeu de données du 2026-12-07 (ressource « Pétitions au 07-12-2026 »), récupéré le 2026-12-07. Empreinte SHA-256 : `a05abcb7951f58e2…`. Version du moteur : `rapprochement-1.1.0`.

## Volume et période

- **5566** pétitions, publiées entre **2020-10-01** et **2026-12-04**.
- Identifiants numériques de 9 à 8416 ; 2842 numéros de cette plage n'apparaissent pas dans le fichier (pétitions non publiées, retirées ou jamais ouvertes : le fichier ne permet pas de le dire).
- Identifiants en double : 0. Statuts inconnus : aucun.

### Écart avec le catalogue public ouvert

**Non relevé.** Pour documenter l'écart, consigner le nombre affiché sur la page des initiatives dans `pipeline/curation/public-count.json` (`{"count": N, "observed_on": "AAAA-MM-JJ", "note": "…"}`) ; ce rapport l'intégrera à la prochaine exécution.

## Pétitions absentes du fichier public

**0** pétitions publiées sur le site officiel manquent au fichier de data.gouv.fr. Elles ont été relues sur le site le 2026-12-07 et ajoutées ici, marquées comme telles. Le programme qui fabrique ce fichier classe comme inutilisé tout numéro inférieur au plus grand numéro déjà vu : une pétition encore en modération à ce moment n'y entre plus jamais.

## Statuts

| Statut | Pétitions |
| --- | --- |
| ouverte | 2686 |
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
| 2026 | 0 | 76 | 0 | 2108 | 2184 |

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
| 0 à 9 | 672 |
| 10 à 49 | 1814 |
| 50 à 99 | 946 |
| 100 à 499 | 1515 |
| 500 à 999 | 254 |
| 1000 à 4999 | 243 |
| 5000 à 9999 | 38 |
| 10000 et plus | 62 |

La distribution est très asymétrique : médiane 61, maximum 2131368. Valeur absente pour 22 pétitions.

## Commissions et législatures

| Commission | Pétitions |
| --- | --- |
| Commission des lois constitutionnelles, de la législation et de l’administration générale de la République | 2044 |
| Commission des affaires sociales | 1072 |
| Commission des affaires économiques | 744 |
| Commission des affaires culturelles et de l'éducation | 537 |
| Commission des finances, de l’économie générale et du contrôle budgétaire | 498 |
| Commission du développement durable et de l’aménagement du territoire | 341 |
| Commission des affaires étrangères | 256 |
| Commission de la défense nationale et des forces armées | 47 |
| (non renseignée) | 27 |

| Législature | Pétitions |
| --- | --- |
| (non renseignée) | 4112 |
| 2022-2024 | 947 |
| 2017-2022 | 507 |

## Champs absents

| Champ | Valeurs absentes |
| --- | --- |
| commission | 27 |
| legislature | 4112 |
| decision | 3797 |
| deadline | 4 |
| votes | 22 |
| published | 0 |

Descriptions : longueur médiane 1581 caractères, maximum 9973 ; 6 sont proches du plafond de la colonne et peuvent être tronquées ; la description issue du jeu de données n'est donc pas toujours le texte intégral.

## Doublons et rapprochements

- Titres identiques après normalisation : 125 groupes, 284 pétitions concernées.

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

- Relations calculées : {'proche': 465, 'complementaire': 7885, 'comparaison': 16, 'thematique': 1271}.
- Dossiers thématiques automatiques : 450, regroupant 2176 pétitions.

## Familles thématiques (catégorisation automatique)

| Famille | Pétitions |
| --- | --- |
| Démocratie et institutions | 1224 |
| Solidarités et social | 885 |
| Droits fondamentaux | 879 |
| Santé | 872 |
| Économie et fiscalité | 844 |
| Justice et sécurité | 814 |
| Travail et emploi | 667 |
| Territoires et services publics | 614 |
| Environnement et climat | 452 |
| Médias et information | 415 |
| Éducation et jeunesse | 403 |
| Europe et international | 349 |
| Numérique et données | 332 |
| Agriculture et alimentation | 268 |
| Transports et mobilités | 255 |
| Culture et patrimoine | 252 |
| Condition animale | 212 |
| Énergie | 210 |
| Logement | 196 |
| Défense et sécurité nationale | 147 |

3348 pétitions ont plusieurs thèmes ; 423 n'en ont aucun.

## Vocabulaire qui marque chaque année

| Année | Termes sur-représentés |
| --- | --- |
| 2020 | nocifs, tradition, beau, errants, cerveau, cruaute, attentats, diminuer |
| 2021 | vaccination, vacciner, covid, virus, pandemie, confinement, sanitaire, alinea |
| 2022 | bureau, russe, anormal, bureaux, site, election, gaz, livraison |
| 2023 | brav, contrariete, lallement, entachent, voltigeurs, baillonner, brigade, abat |
| 2024 | capitale, but, benefique, emmanuel, referendum, vise, significatif, promouvoir |
| 2025 | etat, duplomb, citoyennes, economie, sante, politique, annees, public |
| 2026 | public, publique, droit, personnes, cnews, protection, politique, pluralisme |

## Incohérences et ambiguïtés repérées

- 22 pétitions sans nombre de soutiens (Counter({'expiree': 21, 'archivee': 1})).
- Le champ `legislature` est vide pour la majorité des pétitions récentes.
- Le champ `decision_commission` mêle des décisions individuelles et un texte-type de classement d'office.
- Une même demande peut être déposée plusieurs fois : les soutiens ne s'additionnent pas.

## Avertissements du chargement

- aucun
