# Audit du catalogue de pétitions

> Rapport généré automatiquement par `pipeline/` — ne pas modifier à la main. Jeu de données du 2026-12-21 (ressource « Pétitions au 21-12-2026 »), récupéré le 2026-12-21. Empreinte SHA-256 : `244193b717cd5f12…`. Version du moteur : `rapprochement-1.1.0`.

## Volume et période

- **919** pétitions, publiées entre **2020-01-30** et **2026-12-17**.
- Identifiants numériques de 132 à 2630 ; 1580 numéros de cette plage n'apparaissent pas dans le fichier (pétitions non publiées, retirées ou jamais ouvertes : le fichier ne permet pas de le dire).
- Identifiants en double : 0. Statuts inconnus : aucun.

### Écart avec le catalogue public ouvert

**Non relevé.** Pour documenter l'écart, consigner le nombre affiché sur la page des initiatives dans `pipeline/curation/public-count.json` (`{"count": N, "observed_on": "AAAA-MM-JJ", "note": "…"}`) ; ce rapport l'intégrera à la prochaine exécution.

## Statuts

| Statut | Pétitions |
| --- | --- |
| expiree | 786 |
| ouverte | 128 |
| seuil | 5 |

### Par année de publication

| Année | expiree | ouverte | seuil | Total |
| --- | --- | --- | --- | --- |
| 2020 | 114 | 0 | 1 | 115 |
| 2021 | 96 | 0 | 1 | 97 |
| 2022 | 168 | 0 | 2 | 170 |
| 2023 | 140 | 0 | 0 | 140 |
| 2024 | 77 | 0 | 0 | 77 |
| 2025 | 146 | 0 | 1 | 147 |
| 2026 | 45 | 128 | 0 | 173 |

## Soutiens (nombre de votes à la date du fichier)

Les signatures ne sont pas un compteur temps réel et ne mesurent ni la qualité ni la pertinence d'une proposition.

| Statistique | Valeur |
| --- | --- |
| min | 0 |
| p10 | 6 |
| p25 | 14 |
| median | 40 |
| p75 | 133 |
| p90 | 414 |
| p99 | 12689 |
| max | 122484 |

| Tranche de soutiens | Pétitions |
| --- | --- |
| 0 à 9 | 153 |
| 10 à 49 | 352 |
| 50 à 99 | 131 |
| 100 à 499 | 205 |
| 500 à 999 | 30 |
| 1000 à 4999 | 29 |
| 5000 à 9999 | 6 |
| 10000 et plus | 13 |

La distribution est très asymétrique : médiane 40, maximum 122484. Valeur absente pour 0 pétitions.

## Commissions et législatures

| Commission | Pétitions |
| --- | --- |
| (non renseignée) | 919 |

| Législature | Pétitions |
| --- | --- |
| (non renseignée) | 919 |

## Champs absents

| Champ | Valeurs absentes |
| --- | --- |
| commission | 919 |
| legislature | 919 |
| decision | 919 |
| deadline | 2 |
| votes | 0 |
| published | 0 |

Descriptions : longueur médiane 1333 caractères, maximum 9952 ; 2 sont proches du plafond de la colonne et peuvent être tronquées ; la description issue du jeu de données n'est donc pas toujours le texte intégral.

## Doublons et rapprochements

- Titres identiques après normalisation : 19 groupes, 39 pétitions concernées.

| Titre répété | Occurrences |
| --- | --- |
| Circuits courts : développer l'échelon départemental | 3 |
| Redevance audiovisuelle : pouvoir décider où va notre argent | 2 |
| Pour une parité exacte dans le gouvernement et les assemblées élues | 2 |
| Justice fiscale | 2 |
| Instauration d'un chèque conversion | 2 |
| Instauration d'un chèque "Fournitures scolaires" | 2 |
| Vente de médicaments à l'unité | 2 |
| Rendre le 10 juin férié | 2 |

- Relations calculées : {'proche': 53, 'complementaire': 567, 'comparaison': 2, 'thematique': 58}.
- Dossiers thématiques automatiques : 63, regroupant 226 pétitions.

## Familles thématiques (catégorisation automatique)

| Famille | Pétitions |
| --- | --- |
| Solidarités et social | 174 |
| Santé | 160 |
| Économie et fiscalité | 150 |
| Justice et sécurité | 139 |
| Droits fondamentaux | 132 |
| Travail et emploi | 117 |
| Démocratie et institutions | 109 |
| Territoires et services publics | 100 |
| Environnement et climat | 90 |
| Éducation et jeunesse | 69 |
| Énergie | 56 |
| Condition animale | 53 |
| Numérique et données | 53 |
| Médias et information | 48 |
| Logement | 48 |
| Culture et patrimoine | 45 |
| Europe et international | 40 |
| Agriculture et alimentation | 38 |
| Transports et mobilités | 38 |
| Défense et sécurité nationale | 22 |

539 pétitions ont plusieurs thèmes ; 86 n'en ont aucun.

## Vocabulaire qui marque chaque année

| Année | Termes sur-représentés |
| --- | --- |
| 2020 | mars, outre, faits, europeenne, tour, seraient, niveau, covid |
| 2021 | inscription, chasse, issus, relative, adoption, volonte, electronique, aupres |
| 2022 | carburant, elections, electorale, vote, presidentielle, site, sauf, revenus |
| 2023 | gens, delivre, grace, grande, pension, maximum, defaut, aucune |
| 2024 | expression, physique, libre, systeme, definition, lien, etrangers, dit |
| 2025 | financer, soins, culturels, touche, garantir, sociale, absence, acces |
| 2026 | examen, controle, manque, dispositif, numerique, graves, personnes, mieux |

## Incohérences et ambiguïtés repérées

- 0 pétitions sans nombre de soutiens (Counter()).
- Le champ `legislature` est vide pour la majorité des pétitions récentes.
- Le champ `decision_commission` mêle des décisions individuelles et un texte-type de classement d'office.
- Une même demande peut être déposée plusieurs fois : les soutiens ne s'additionnent pas.

## Avertissements du chargement

- Colonnes optionnelles absentes : commission, legislature, decision_commission
