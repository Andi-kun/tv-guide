# Guide TV

## Réalisation

Pour ce test, tous les outils sont autorisés (Google, Copilot, agent IA, etc.).

Aucune limite de temps n'est imposée, mais merci de renvoyer le test au moins un jour ouvré avant la date de l'entretien de débrief

Vous devez obligatoirement utiliser Typescript (pas de JS natif)

Vous devez obligatoirement utiliser un framework frontend, de préférence Solid ou React

## Consigne

Ce sujet consiste à implémenter une vue type "Guide TV"

Cette vue est une grille où chaque ligne représente une chaîne, et chaque chaîne présente sur sa ligne la liste de ses programmes, placés selon leur date de début et de fin.

Voici une capture d'écran du type de vue attendue

![Exemple de vue guide tv](illustrations/image.png)

(Il ne vous est pas demandé de reproduire la navbar ou le champ de sélection de date, uniquement la vue timeline)

La navigation entre les chaînes et programmes s'effectue exclusivement au clavier avec les flèches

Lors de la navigation, si l'utilisateur vient à trop s'éloigner de la zone visible, un scroll doit s'effectuer afin de replacer la cellule sélectionnée dans la zone visible à l'écran. De sorte que jamais la cellule focusée ne soit hors de l'écran

La navigation comme l'application doivent être fluides en toutes circonstances

### Bonus

Voici quelques critères bonus à remplir si le coeur vous en dit :

- L'application est fonctionnelle sur Chrome 53
- La gestion du scroll est propre et intuitive
- L'interface proposée est agréable à l'oeil
- L'objectif est avant tout de permettre aux utilisateurs de s'informer sur les programmes à venir, mais l'idéal serait qu'ils puissent également voir les programmes déjà passés (les données mockées proposent des programmes allant de deux jours avant jusqu'à deux jours après l'ouverture initiale de l'application)

## Implémentation

Dans ce repo, vous pouvez trouver le fichier mock/epg.ts, exportant une fonction vous permettant de récupérer une tranche d'une heure des programmes pour toutes les chaînes sous ce format :

```
{
  "<channelNumber>": [
    { programId: 123, title: "Nom du programme", start_timestamp: 12345, end_timestamp: 123456 }
    ...
  ],
  "<channelNumber>": [
    ...
  ]
}
```

Vous pouvez copier le fichier dans votre projet pour l'utiliser

#### ⚠️ Ce fichier a pour objectif de simuler un backend, vous ne pouvez donc pas en modifier le contenu

#### ⚠️ Le timestamp en entrée doit obligatoirement être aligné à l'heure : Par exemple, un timestamp pointant sur 12:01:02.005 ne sera pas accepté, il faut alors l'aligner sur 12:00:00.000
