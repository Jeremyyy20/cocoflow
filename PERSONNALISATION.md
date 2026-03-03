# Guide de personnalisation du Planner

## Personnaliser la longueur des colonnes du tableau Vue d'ensemble

Pour modifier la largeur des colonnes dans la section "Vue d'ensemble", éditez le fichier `src/app/app.html` à la ligne 58.

### Format actuel :
```html
<div class="grid grid-cols-[32px_minmax(200px,1fr)_140px_160px_50px_32px] gap-3 ...">
```

### Structure des colonnes :
- `32px` - Checkbox (case à cocher)
- `minmax(200px,1fr)` - Nom de la tâche (minimum 200px, flexible)
- `140px` - Catégorie
- `160px` - Date d'échéance
- `50px` - Priorité
- `32px` - Bouton supprimer

### Exemples de modifications :

**Pour une colonne nom plus courte :**
```html
grid-cols-[32px_minmax(150px,1fr)_140px_160px_50px_32px]
```

**Pour une colonne catégorie plus large :**
```html
grid-cols-[32px_minmax(200px,1fr)_180px_160px_50px_32px]
```

**Pour rendre toutes les colonnes proportionnelles :**
```html
grid-cols-[32px_2fr_1fr_1fr_50px_32px]
```

N'oubliez pas de modifier également l'en-tête du tableau (quelques lignes au-dessus) pour qu'il corresponde !

## Catégories personnalisées

Cliquez sur l'icône ⚙️ dans la section "À venir" pour :
- Modifier les couleurs des catégories existantes
- Changer les noms des catégories
- Ajouter de nouvelles catégories avec couleurs personnalisées
- Supprimer des catégories

Les couleurs peuvent être définies par code hexadécimal (ex: #8b5cf6).
