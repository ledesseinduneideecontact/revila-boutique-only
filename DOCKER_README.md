# Déploiement Docker - Revive App V3

## Prérequis

- Docker installé sur votre machine
- Docker Compose installé
- Variables d'environnement configurées

## Configuration des variables d'environnement

1. Copiez le fichier `env.example` vers `.env` :
```bash
cp env.example .env
```

2. Modifiez le fichier `.env` avec vos vraies valeurs :
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Déploiement avec Docker Compose

### 1. Build et démarrage
```bash
# Build l'image et démarrer les services
docker-compose up --build

# Ou en mode détaché
docker-compose up --build -d
```

### 2. Vérification
```bash
# Vérifier que le conteneur fonctionne
docker-compose ps

# Voir les logs
docker-compose logs -f revive-app

# Tester l'endpoint de santé
curl http://localhost:3002/api/health
```

### 3. Arrêt
```bash
# Arrêter les services
docker-compose down

# Arrêter et supprimer les volumes (attention : supprime les données)
docker-compose down -v
```

## Déploiement avec Docker uniquement

### 1. Build de l'image
```bash
docker build -t revive-app-v3 .
```

### 2. Exécution du conteneur
```bash
docker run -d \
  --name revive-app \
  -p 3002:3002 \
  --env-file .env \
  revive-app-v3
```

### 3. Vérification
```bash
# Voir les logs
docker logs revive-app

# Tester l'application
curl http://localhost:3002
```

## Dépannage

### Problèmes courants

1. **Port déjà utilisé** :
   - Changez le port dans `docker-compose.yml` ou arrêtez le service qui utilise le port 3002

2. **Variables d'environnement manquantes** :
   - Vérifiez que le fichier `.env` existe et contient toutes les variables nécessaires

3. **Erreur de build** :
   - Vérifiez que toutes les dépendances sont correctement installées
   - Nettoyez le cache Docker : `docker system prune -a`

4. **Application ne démarre pas** :
   - Vérifiez les logs : `docker-compose logs revive-app`
   - Vérifiez que les variables d'environnement sont correctes

### Commandes utiles

```bash
# Nettoyer les images et conteneurs non utilisés
docker system prune -a

# Rebuild sans cache
docker-compose build --no-cache

# Voir l'utilisation des ressources
docker stats

# Entrer dans le conteneur pour debug
docker exec -it revive-app sh
```

## Production

Pour un déploiement en production :

1. Utilisez des variables d'environnement sécurisées
2. Configurez un reverse proxy (nginx, traefik)
3. Activez HTTPS avec un certificat SSL
4. Configurez la surveillance et les logs
5. Utilisez un orchestrateur comme Kubernetes pour la haute disponibilité

## Structure des fichiers

```
revive-app-v3/
├── Dockerfile              # Configuration Docker
├── docker-compose.yml      # Orchestration des services
├── .dockerignore          # Fichiers exclus du build
├── env.example            # Template des variables d'environnement
└── DOCKER_README.md       # Ce fichier
``` 