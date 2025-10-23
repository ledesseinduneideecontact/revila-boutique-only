# REVILA - Boutique Application

Application de boutique REVILA avec système de commande et paiement.

## Fonctionnalités

- **Interface de commande** (`/commander`) - Interface principale pour créer des commandes
- **Paiement sécurisé** - Intégration Stripe avec option de code secret "1807"
- **Gestion des commandes** - Suivi et administration des commandes
- **Stockage cloud** - Intégration Google Cloud Storage et Supabase

## Configuration

### Variables d'environnement

Le projet utilise les variables d'environnement suivantes (définies dans `.env.local`) :

- **Supabase** : Base de données et stockage
- **Stripe** : Paiements sécurisés
- **Google Cloud Storage** : Stockage des fichiers
- **N8N** : Webhooks de notification

### Code secret

Le code secret "1807" permet de contourner le paiement Stripe pour les tests et le développement.

## Installation

```bash
npm install
npm run dev
```

## Déploiement

L'application est configurée pour fonctionner avec :
- Next.js 15.4.2
- React 19.1.0
- Supabase
- Stripe
- Google Cloud Storage

## Structure

- `/app/commander` - Interface de commande principale
- `/app/api/orders` - API de gestion des commandes
- `/app/confirmation` - Page de confirmation
- `/app/admin` - Interface d'administration