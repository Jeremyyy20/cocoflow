# 🚀 Life Planner - Fonctionnalités Avancées

## 📋 Vue d'ensemble

Life Planner est maintenant doté de fonctionnalités avancées comprenant :

- **Automatisations** : Calculs automatiques, rappels intelligents, priorisation auto
- **Visualisation & Analytics** : Graphiques, tableaux de bord, insights
- **Gamification** : XP, niveaux, badges, récompenses
- **Intégrations** : Export vers Google Calendar, Outlook, CSV, JSON
- **Personnalisation** : Système adaptatif avec suggestions IA

---

## 🎯 1. AUTOMATISATIONS

### ✅ Calculs Automatiques

Le service **AnalyticsService** calcule automatiquement :

- **Taux de complétion hebdomadaire** : Pourcentage de tâches terminées
- **Score de productivité** (0-100) : Basé sur complétion + priorités
- **Streak** : Nombre de jours consécutifs avec au moins 1 tâche complétée
- **Statistiques par catégorie** : Performance par domaine (Work, Health, etc.)
- **Objectifs atteints** : Progression vers objectifs quotidiens/hebdomadaires

**Utilisation :**
```typescript
// Dans n'importe quel composant
const weeklyStats = analyticsService.getWeeklyStats();
console.log(`Tu as complété ${weeklyStats.completionRate}% de tes objectifs !`);
```

### 🔔 Rappels Intelligents

Le service **NotificationService** envoie automatiquement :

- **Notifications de deadline** : 24h, 1h et 15min avant l'échéance
- **Alertes de retard** : Quand une tâche dépasse sa deadline
- **Résumé quotidien** : À 8h00 chaque matin
- **Revue hebdomadaire** : Le lundi pour analyser la semaine
- **Notifications navigateur** : Avec son et permissions

**Configuration :**
```typescript
notificationService.updateSettings({
  enabled: true,
  beforeDeadlineMinutes: [1440, 60, 15], // 24h, 1h, 15min
  dailySummaryTime: '08:00',
  browserNotifications: true,
  soundEnabled: true
});
```

### 🤖 Priorisation Automatique

Le service **TaskService** intègre maintenant :

- **Matrice Eisenhower** : Urgent/Important automatiquement calculé
- **Score d'urgence** (0-100) : Plus la deadline est proche, plus le score est élevé
- **Score d'importance** (0-100) : Basé sur priorité manuelle + catégorie
- **Suggestions de réorganisation** : Déplace les tâches vers des jours moins chargés

**Utilisation :**
```typescript
// Prioriser automatiquement toutes les tâches
taskService.autoPrioritizeTasks();

// Voir les tâches recommandées pour aujourd'hui
const recommended = taskService.getRecommendedTasksForToday();

// Voir la matrice Eisenhower
const matrix = taskService.getEisenhowerMatrix();
console.log(`${matrix.urgentImportant.length} tâches URGENTES ET IMPORTANTES`);
```

---

## 📊 2. VISUALISATION & ANALYTICS

### 📈 Graphiques Dynamiques

Le composant **DashboardComponent** affiche :

- **Courbe de progression** : Tâches complétées sur 7/30 jours
- **Heatmap d'habitudes** : Visualisation de la constance
- **Graphiques par catégorie** : Performance Work/Life/Health/Personal
- **Barres de progression** : Objectifs quotidiens/hebdomadaires

### 📋 Tableaux de Bord Interactifs

**4 vues disponibles :**

1. **Vue d'ensemble** : Stats principales, objectifs, insights
2. **Analytics** : Graphiques détaillés, matrice Eisenhower
3. **Gamification** : Badges, niveaux, défis
4. **Notifications** : Centre de notifications avec actions

**Accès :**
```
http://localhost:4200/dashboard
```

### 💡 Insights Automatiques

Le système analyse et génère automatiquement :

- ✅ "Excellent ! Tu as complété 85% de tes objectifs cette semaine 🎉"
- ⚠️ "Seulement 40% de tâches complétées. Essaie de réduire ta charge."
- 🔥 "Tu as encore 3 tâches prioritaires à terminer."
- ⚡ "Incroyable ! 14 jours de suite avec au moins une tâche complétée."
- 💼 "Tu as 12 tâches 'Work' cette semaine. Pense à équilibrer."

---

## 🎮 3. GAMIFICATION

### 🏆 Système XP & Niveaux

- **XP par tâche** : 10 XP (base), 25 XP (haute priorité)
- **Bonus streak** : +5 XP par jour de streak
- **Level up** : XP nécessaire augmente exponentiellement (formule : 100 × 1.5^(niveau-1))
- **Notifications visuelles** : Pop-ups colorés à chaque niveau gagné

### 🏅 Badges Débloquables

**12 badges disponibles :**

- 🎯 **Premier Pas** : Complète ta première tâche
- ⭐ **Débutant** : 10 tâches complétées
- 🌟 **Intermédiaire** : 50 tâches
- 💫 **Expert** : 100 tâches
- 🔥 **Priorité Absolue** : 20 tâches haute priorité
- ⚡ **Une Semaine** : 7 jours de streak
- 🔮 **Un Mois** : 30 jours de streak
- 🏆 **Niveau 5** : Atteindre niveau 5
- 👑 **Niveau 10** : Atteindre niveau 10
- 🌅 **Lève-Tôt** : Tâche complétée avant 8h
- 🌙 **Oiseau de Nuit** : Tâche complétée après 22h
- ⚖️ **Équilibré** : Tâches dans 5 catégories différentes

### 🎯 Défis Hebdomadaires

**3 défis par semaine :**

1. **Compléter 15 tâches** : +100 XP
2. **5 tâches prioritaires** : +75 XP
3. **Toutes les catégories** : +150 XP

**Auto-reset** : Les défis se réinitialisent chaque lundi.

### 🎁 Récompenses Automatiques

Quand tu complètes :
- Une tâche → +10/15/25 XP selon priorité
- Un badge → +50 XP
- Un défi → +50-150 XP
- Un niveau → Notification spéciale

---

## 🔗 4. INTÉGRATIONS

### 📅 Export Calendrier

Le service **IntegrationService** permet d'exporter vers :

**Google Calendar :**
```typescript
integrationService.downloadICalendar(); // Fichier .ics téléchargé
```

**URLs directes :**
```typescript
const googleUrl = integrationService.getGoogleCalendarLink(task);
const outlookUrl = integrationService.getOutlookCalendarLink(task);
```

### 📊 Export Excel/CSV

```typescript
// Télécharger CSV (compatible Excel, Google Sheets)
integrationService.downloadCSV();

// Exporter JSON
integrationService.downloadJSON();
```

**Format CSV inclut :**
```
ID,Name,Category,Date,Time,Priority,Completed,Status
1,"Write blog post","Work",2026-02-23,09:00,High,No,Pending
```

### 📋 Copier vers Notion/Markdown

```typescript
// Copier au presse-papier (format Markdown)
await integrationService.copyToClipboard('markdown');
```

**Format Markdown :**
```markdown
# Life Planner Tasks

## Work
- [x] Write blog post **High** - 2026-02-23 09:00
- [ ] Edit Website - 2026-02-24

## Health
- [ ] Run - 2026-02-25 07:00
```

### 🔗 Webhooks (Discord, Slack, etc.)

```typescript
// Envoyer vers Discord/Slack
await integrationService.sendWebhook(
  'https://discord.com/api/webhooks/...',
  task,
  'completed'
);
```

**Payload Discord/Slack :**
```json
{
  "embeds": [{
    "title": "✅ Task completed",
    "description": "Write blog post",
    "color": 15158332,
    "fields": [
      {"name": "Category", "value": "Work"},
      {"name": "Priority", "value": "High"}
    ]
  }]
}
```

---

## 🎨 5. PERSONNALISATION

### 🤖 Mode IA Assistant

Le système propose automatiquement :

- **Suggestions de réorganisation** : "Déplace cette tâche au lundi pour équilibrer"
- **Détection de surcharge** : "8 tâches prévues vendredi, répartis-les"
- **Analyse de productivité** : "Tes objectifs de la semaine prochaine sont réalistes"
- **Optimisation catégories** : "Tu passes trop de temps sur X, réduis à Y heures"

**Smart Suggestions (automatiques) :**
- ⚠️ Tâches en retard
- 📅 Jours surchargés
- 📝 Semaine vide
- 🎯 Priorités manquantes
- ✅ Bon équilibre

### 📝 Templates Personnalisables

Le système s'adapte à :
- **Objectifs quotidiens** : Configurable (défaut : 3 tâches/jour)
- **Objectifs hebdomadaires** : Configurable (défaut : 20 tâches/semaine)
- **Catégories custom** : Ajoutez Work, Life, Health, ou vos propres catégories
- **Heures de rappels** : Personnalisez 24h/1h/15min avant

---

## 🚀 INSTALLATION & UTILISATION

### Installation des dépendances

```bash
cd planner-app
npm install
```

### Lancer l'application

```bash
npm start
```

L'app sera disponible sur `http://localhost:4200`

### Accéder au Dashboard

```
http://localhost:4200/dashboard
```

### Structure des services

```
src/app/services/
├── task.ts              # Gestion des tâches + priorisation auto
├── analytics.ts         # Calculs automatiques + insights
├── gamification.ts      # XP, niveaux, badges, récompenses
├── notification.ts      # Rappels intelligents + suggestions
├── integration.ts       # Exports + intégrations calendrier
└── spotify.ts          # Service musique (existant)
```

---

## 📱 FONCTIONNALITÉS TECHNIQUES

### 💾 Persistence des données

Toutes les données sont sauvegardées dans **localStorage** :

- Tâches
- Progression gamification (XP, niveau, badges)
- Notifications
- Paramètres utilisateur
- Historique de complétion

### 🔄 Calculs en temps réel

Les services utilisent **Angular Signals** pour des mises à jour réactives instantanées :

```typescript
// Les stats se mettent à jour automatiquement
weeklyStats = computed(() => {
  const tasks = this.taskService.tasks();
  // Calculs automatiques...
});
```

### 🎨 Design System

- **Tailwind CSS** : Styling moderne et responsive
- **Inter Font** : Typographie professionnelle
- **Gradients** : Violet/Rose pour gamification
- **Animations** : Transitions fluides CSS

---

## 🎯 ROADMAP FUTURE

### Intégrations à implémenter

- [ ] **OAuth Google Calendar** : Sync bidirectionnelle
- [ ] **OAuth Microsoft Outlook** : Sync bidirectionnelle
- [ ] **Notion API** : Export automatique
- [ ] **Trello API** : Créer des cartes
- [ ] **Discord Bot** : Commandes slash
- [ ] **Slack Bot** : Notifications sur canal

### Fonctionnalités AI avancées

- [ ] **Prédiction de durée** : ML pour estimer le temps
- [ ] **Suggestions contextuelles** : Basées sur historique
- [ ] **Optimisation automatique** : Réorganiser toute la semaine
- [ ] **Assistant vocal** : Ajouter tâches par voix

### Gamification avancée

- [ ] **Classements** : Comparer avec amis
- [ ] **Défis communautaires** : Compétition en groupe
- [ ] **Avatars personnalisés** : Débloquer avec XP
- [ ] **Power-ups** : Items spéciaux à acheter

---

## 🆘 SUPPORT

### Réinitialiser les données

```typescript
// Dans la console du navigateur
localStorage.clear();
location.reload();
```

### Debug mode

```typescript
// Forcer un level up
gamificationService.playerStats().level = 10;

// Ajouter de l'XP
gamificationService.onTaskCompleted(task);

// Générer des notifications de test
notificationService.createAchievementNotification('Test', 'Message de test');
```

---

## 📄 LICENSE

MIT License - Life Planner © 2026

---

**Créé avec ❤️ par l'équipe Life Planner**

🚀 **Version actuelle : 2.0.0** - Avec automatisations complètes
