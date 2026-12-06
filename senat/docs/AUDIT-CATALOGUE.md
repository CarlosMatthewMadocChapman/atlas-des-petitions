# Audit du catalogue de pétitions

> Rapport généré automatiquement par `pipeline/` — ne pas modifier à la main. Jeu de données du 2026-11-23 (ressource « Pétitions au 23-11-2026 »), récupéré le 2026-11-30. Empreinte SHA-256 : `116e4a71ffba0757…`. Version du moteur : `rapprochement-1.1.0`.

## Volume et période

- **887** pétitions, publiées entre **2020-01-30** et **2026-11-17**.
- Identifiants numériques de 132 à 2520 ; 1502 numéros de cette plage n'apparaissent pas dans le fichier (pétitions non publiées, retirées ou jamais ouvertes : le fichier ne permet pas de le dire).
- Identifiants en double : 0. Statuts inconnus : aucun.

### Écart avec le catalogue public ouvert

**Non relevé.** Pour documenter l'écart, consigner le nombre affiché sur la page des initiatives dans `pipeline/curation/public-count.json` (`{"count": N, "observed_on": "AAAA-MM-JJ", "note": "…"}`) ; ce rapport l'intégrera à la prochaine exécution.

## Statuts

| Statut | Pétitions |
| --- | --- |
| expiree | 769 |
| ouverte | 113 |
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
| 2026 | 28 | 113 | 0 | 141 |

## Soutiens (nombre de votes à la date du fichier)

Les signatures ne sont pas un compteur temps réel et ne mesurent ni la qualité ni la pertinence d'une proposition.

| Statistique | Valeur |
| --- | --- |
| min | 0 |
| p10 | 7 |
| p25 | 15 |
| median | 43 |
| p75 | 137 |
| p90 | 414 |
| p99 | 17092 |
| max | 122484 |

| Tranche de soutiens | Pétitions |
| --- | --- |
| 0 à 9 | 138 |
| 10 à 49 | 339 |
| 50 à 99 | 130 |
| 100 à 499 | 204 |
| 500 à 999 | 29 |
| 1000 à 4999 | 28 |
| 5000 à 9999 | 6 |
| 10000 et plus | 13 |

La distribution est très asymétrique : médiane 43, maximum 122484. Valeur absente pour 0 pétitions.

## Commissions et législatures

| Commission | Pétitions |
| --- | --- |
| (non renseignée) | 887 |

| Législature | Pétitions |
| --- | --- |
| (non renseignée) | 887 |

## Champs absents

| Champ | Valeurs absentes |
| --- | --- |
| commission | 887 |
| legislature | 887 |
| decision | 887 |
| deadline | 2 |
| votes | 0 |
| published | 0 |

Descriptions : longueur médiane 1295 caractères, maximum 9952 ; 2 sont proches du plafond de la colonne et peuvent être tronquées ; la description issue du jeu de données n'est donc pas toujours le texte intégral.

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

- Relations calculées : {'proche': 54, 'complementaire': 549, 'comparaison': 1, 'thematique': 60}.
- Dossiers thématiques automatiques : 63, regroupant 224 pétitions.

## Familles thématiques (catégorisation automatique)

| Famille | Pétitions |
| --- | --- |
| Solidarités et social | 169 |
| Santé | 154 |
| Économie et fiscalité | 142 |
| Justice et sécurité | 132 |
| Droits fondamentaux | 130 |
| Travail et emploi | 108 |
| Démocratie et institutions | 102 |
| Territoires et services publics | 94 |
| Environnement et climat | 90 |
| Éducation et jeunesse | 62 |
| Énergie | 55 |
| Condition animale | 51 |
| Numérique et données | 51 |
| Logement | 48 |
| Médias et information | 45 |
| Culture et patrimoine | 41 |
| Transports et mobilités | 38 |
| Europe et international | 36 |
| Agriculture et alimentation | 35 |
| Défense et sécurité nationale | 21 |

512 pétitions ont plusieurs thèmes ; 85 n'en ont aucun.

## Vocabulaire qui marque chaque année

| Année | Termes sur-représentés |
| --- | --- |
| 2020 | mars, outre, faits, niveau, europeenne, tour, seraient, covid |
| 2021 | inscription, chasse, issus, relative, adoption, volonte, electronique, connu |
| 2022 | carburant, elections, electorale, presidentielle, vote, sauf, site, animaux |
| 2023 | gens, delivre, grace, grande, pension, aucune, medicaux, maximum |
| 2024 | physique, libre, systeme, definition, etranger, lien, reconnaitre, dit |
| 2025 | financer, soins, garantir, culturels, acces, touche, soutenir, absence |
| 2026 | controle, mieux, graves, dispositif, numerique, comprendre, accessible, soignants |

## Incohérences et ambiguïtés repérées

- 0 pétitions sans nombre de soutiens (Counter()).
- Le champ `legislature` est vide pour la majorité des pétitions récentes.
- Le champ `decision_commission` mêle des décisions individuelles et un texte-type de classement d'office.
- Une même demande peut être déposée plusieurs fois : les soutiens ne s'additionnent pas.

## Avertissements du chargement

- Colonnes optionnelles absentes : commission, legislature, decision_commission
