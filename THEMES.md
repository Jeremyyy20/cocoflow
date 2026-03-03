# 🎨 Système de Thèmes - Life Planner

## Vue d'ensemble

Le Life Planner dispose d'un système de thèmes complet permettant de personnaliser l'apparence de l'application avec différents styles visuels.

## Thèmes Disponibles

### 💜 Violet Vibrant (Défaut)
Thème par défaut avec des dégradés violet et rose élégants.

### 🎮 Gaming Néon
Style cyberpunk avec des néons vifs (vert, bleu cyan) sur fond ultra sombre.

### 🌸 Zen Apaisant
Couleurs douces et reposantes (turquoise, lavande) pour une expérience calme.

### 🌅 Sunset Chaleureux
Tons chauds de coucher de soleil (orange, jaune doré).

### 🌊 Océan Profond
Bleu profond et apaisant inspiré de l'océan.

### 🌲 Forêt Mystique
Vert naturel et tons terre pour une ambiance nature.

### ⚫ Monochrome Élégant
Noir et blanc minimaliste et professionnel.

## Comment Utiliser

### Changer de Thème
1. Clique sur l'icône du thème dans la barre de navigation (coin supérieur droit)
2. Sélectionne le thème de ton choix dans le menu déroulant
3. Le changement est appliqué instantanément et sauvegardé automatiquement

### Thème Sauvegardé
Le thème sélectionné est automatiquement sauvegardé dans le localStorage et sera restauré à la prochaine visite.

## Variables CSS Disponibles

Le système utilise des variables CSS pour une personnalisation dynamique :

```css
/* Backgrounds */
--bg-primary: Fond principal de l'application
--bg-secondary: Fond des cartes et sections
--bg-tertiary: Fond des éléments imbriqués

/* Accents */
--accent-primary: Couleur principale d'accentuation
--accent-secondary: Couleur secondaire d'accentuation

/* Texte */
--text-primary: Texte principal (blanc/clair)
--text-secondary: Texte secondaire (gris clair)
--text-tertiary: Texte tertiaire (gris moyen)

/* Bordures */
--border: Couleur des bordures normales
--border-hover: Couleur des bordures au survol

/* Gradients */
--gradient-from: Début des dégradés
--gradient-to: Fin des dégradés
```

## Utilisation dans le Code

### Dans les composants HTML/CSS
```html
<!-- Utiliser les variables CSS -->
<div style="background: var(--bg-secondary); border-color: var(--accent-primary);">
  <h2 style="color: var(--text-primary);">Titre</h2>
</div>
```

### Dans les styles Tailwind
Les classes Tailwind existantes fonctionnent toujours, mais pour profiter des thèmes, utilisez les variables CSS :

```html
<div class="rounded-lg p-4" style="background: var(--bg-secondary); border: 1px solid var(--border);">
  Content
</div>
```

### Dégradés personnalisés
```html
<div class="p-4 rounded-lg" 
     style="background: linear-gradient(135deg, var(--gradient-from) 0%, var(--gradient-to) 100%);">
  Gradient Background
</div>
```

## Créer un Nouveau Thème

Pour ajouter un nouveau thème, édite `src/app/services/theme.ts` :

```typescript
{
  id: 'mon-theme',
  name: 'Mon Thème Perso',
  description: 'Description du thème',
  icon: '🎨',
  colors: {
    bgPrimary: '#000000',
    bgSecondary: '#111111',
    bgTertiary: '#222222',
    accentPrimary: '#ff0000',
    accentSecondary: '#00ff00',
    textPrimary: '#ffffff',
    textSecondary: '#cccccc',
    textTertiary: '#999999',
    border: '#333333',
    borderHover: '#ff0000',
    gradientFrom: '#ff0000',
    gradientTo: '#00ff00'
  }
}
```

## Migration des Composants Existants

Pour migrer un composant vers le système de thèmes :

### Avant
```html
<div class="bg-gray-900 border-gray-700 text-white">
```

### Après
```html
<div style="background: var(--bg-secondary); border-color: var(--border); color: var(--text-primary);">
```

Ou mieux, utilise des classes CSS personnalisées :
```css
.my-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  color: var(--text-primary);
}
```

## Conseils de Conception

1. **Contraste** : Assure-toi que `textPrimary` a un bon contraste avec `bgPrimary`
2. **Cohérence** : Les accents doivent être visibles sur tous les fonds
3. **Harmonie** : Les dégradés doivent se compléter visuellement
4. **Accessibilité** : Teste la lisibilité avec des outils comme WCAG Color Contrast Checker

## Support

Le système de thèmes est actif sur tous les composants utilisant les variables CSS. Les composants existants avec des couleurs Tailwind en dur continueront de fonctionner mais ne changeront pas avec les thèmes.
