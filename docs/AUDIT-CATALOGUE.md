# Audit du catalogue de pétitions

> Rapport généré automatiquement par `pipeline/` — ne pas modifier à la main. Jeu de données du 2026-12-28 (ressource « Pétitions au 28-12-2026 »), récupéré le 2026-12-28. Empreinte SHA-256 : `241827699181b3d7…`. Version du moteur : `rapprochement-1.1.0`.

## Volume et période

- **5729** pétitions, publiées entre **2020-10-01** et **2026-12-22**.
- Identifiants numériques de 9 à 8607 ; 2870 numéros de cette plage n'apparaissent pas dans le fichier (pétitions non publiées, retirées ou jamais ouvertes : le fichier ne permet pas de le dire).
- Identifiants en double : 0. Statuts inconnus : aucun.

### Écart avec le catalogue public ouvert

**Non relevé.** Pour documenter l'écart, consigner le nombre affiché sur la page des initiatives dans `pipeline/curation/public-count.json` (`{"count": N, "observed_on": "AAAA-MM-JJ", "note": "…"}`) ; ce rapport l'intégrera à la prochaine exécution.

## Pétitions absentes du fichier public

**0** pétitions publiées sur le site officiel manquent au fichier de data.gouv.fr. Elles ont été relues sur le site le 2026-12-28 et ajoutées ici, marquées comme telles. Le programme qui fabrique ce fichier classe comme inutilisé tout numéro inférieur au plus grand numéro déjà vu : une pétition encore en modération à ce moment n'y entre plus jamais.

## Statuts

| Statut | Pétitions |
| --- | --- |
| ouverte | 2844 |
| archivee | 1454 |
| classee | 1410 |
| expiree | 21 |

### Par année de publication

| Année | archivee | classee | expiree | ouverte | Total |
| --- | --- | --- | --- | --- | --- |
| 2020 | 179 | 0 | 0 | 0 | 179 |
| 2021 | 197 | 0 | 0 | 0 | 197 |
| 2022 | 323 | 0 | 0 | 0 | 323 |
| 2023 | 597 | 0 | 0 | 0 | 597 |
| 2024 | 158 | 123 | 19 | 26 | 326 |
| 2025 | 0 | 1211 | 2 | 547 | 1760 |
| 2026 | 0 | 76 | 0 | 2271 | 2347 |

## Soutiens (nombre de votes à la date du fichier)

Les signatures ne sont pas un compteur temps réel et ne mesurent ni la qualité ni la pertinence d'une proposition.

| Statistique | Valeur |
| --- | --- |
| min | 0 |
| p10 | 8 |
| p25 | 21 |
| median | 60 |
| p75 | 181 |
| p90 | 550 |
| p99 | 11332 |
| max | 2131368 |

| Tranche de soutiens | Pétitions |
| --- | --- |
| 0 à 9 | 698 |
| 10 à 49 | 1894 |
| 50 à 99 | 959 |
| 100 à 499 | 1546 |
| 500 à 999 | 260 |
| 1000 à 4999 | 248 |
| 5000 à 9999 | 40 |
| 10000 et plus | 62 |

La distribution est très asymétrique : médiane 60, maximum 2131368. Valeur absente pour 22 pétitions.

## Commissions et législatures

| Commission | Pétitions |
| --- | --- |
| Commission des lois constitutionnelles, de la législation et de l’administration générale de la République | 2112 |
| Commission des affaires sociales | 1095 |
| Commission des affaires économiques | 762 |
| Commission des affaires culturelles et de l'éducation | 557 |
| Commission des finances, de l’économie générale et du contrôle budgétaire | 523 |
| Commission du développement durable et de l’aménagement du territoire | 348 |
| Commission des affaires étrangères | 257 |
| Commission de la défense nationale et des forces armées | 47 |
| (non renseignée) | 28 |

| Législature | Pétitions |
| --- | --- |
| (non renseignée) | 4275 |
| 2022-2024 | 947 |
| 2017-2022 | 507 |

## Champs absents

| Champ | Valeurs absentes |
| --- | --- |
| commission | 28 |
| legislature | 4275 |
| decision | 3960 |
| deadline | 4 |
| votes | 22 |
| published | 0 |

Descriptions : longueur médiane 1613 caractères, maximum 9973 ; 6 sont proches du plafond de la colonne et peuvent être tronquées ; la description issue du jeu de données n'est donc pas toujours le texte intégral.

## Doublons et rapprochements

- Titres identiques après normalisation : 127 groupes, 288 pétitions concernées.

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

- Relations calculées : {'proche': 469, 'complementaire': 8128, 'comparaison': 18, 'thematique': 1305}.
- Dossiers thématiques automatiques : 465, regroupant 2246 pétitions.

## Familles thématiques (catégorisation automatique)

| Famille | Pétitions |
| --- | --- |
| Démocratie et institutions | 1294 |
| Droits fondamentaux | 920 |
| Solidarités et social | 908 |
| Santé | 896 |
| Économie et fiscalité | 877 |
| Justice et sécurité | 847 |
| Travail et emploi | 688 |
| Territoires et services publics | 626 |
| Environnement et climat | 456 |
| Médias et information | 436 |
| Éducation et jeunesse | 410 |
| Europe et international | 353 |
| Numérique et données | 343 |
| Agriculture et alimentation | 269 |
| Transports et mobilités | 262 |
| Culture et patrimoine | 258 |
| Énergie | 216 |
| Condition animale | 216 |
| Logement | 198 |
| Défense et sécurité nationale | 148 |

3458 pétitions ont plusieurs thèmes ; 428 n'en ont aucun.

## Vocabulaire qui marque chaque année

| Année | Termes sur-représentés |
| --- | --- |
| 2020 | nocifs, tradition, beau, errants, cerveau, cruaute, attentats, diminuer |
| 2021 | vaccination, vacciner, covid, virus, pandemie, confinement, sanitaire, alinea |
| 2022 | bureau, russe, anormal, bureaux, site, election, livraison, gaz |
| 2023 | brav, contrariete, lallement, entachent, voltigeurs, baillonner, brigade, abat |
| 2024 | capitale, benefique, but, emmanuel, referendum, vise, promouvoir, significatif |
| 2025 | etat, duplomb, citoyennes, sante, economie, annees, bayrou, gaza |
| 2026 | public, publique, droit, personnes, protection, politique, cnews, certains |

## Incohérences et ambiguïtés repérées

- 22 pétitions sans nombre de soutiens (Counter({'expiree': 21, 'archivee': 1})).
- Le champ `legislature` est vide pour la majorité des pétitions récentes.
- Le champ `decision_commission` mêle des décisions individuelles et un texte-type de classement d'office.
- Une même demande peut être déposée plusieurs fois : les soutiens ne s'additionnent pas.

## Avertissements du chargement

- aucun
