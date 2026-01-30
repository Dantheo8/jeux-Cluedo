## Objectif
Mettre en place un docker compose avec deux conteneurs : 
- Un pour le React (front)
- Un pour le back API (Symfony)

## ✅ Configuration effectuée

### Fichiers créés/modifiés :

1. **docker-compose.yml** (racine du projet)
   - Service `php` : PHP-FPM pour Symfony
   - Service `nginx` : Serveur web pour l'API (port 8080)
   - Service `database` : MySQL 8.0 (port 3306)
   - Service `react` : Frontend React avec Vite (port 5173)
   - Réseau `app_network` pour la communication entre les conteneurs

2. **react/Dockerfile**
   - Image Node.js 20 Alpine
   - Installation des dépendances npm
   - Serveur de développement Vite configuré

3. **API/.dockerignore** et **react/.dockerignore**
   - Fichiers à exclure lors du build Docker

4. **API/Dockerfile** (déjà existant)
   - PHP 8.2-FPM avec les extensions nécessaires

5. **react/src/components/Navigation.jsx** (nouveau)
   - Menu hamburger latéral gauche
   - Accès à la liste des parties
   - Bouton de déconnexion
   - Affichage de l'email de l'utilisateur

6. **react/src/pages/Login.jsx** (modifié)
   - Utilisation du contexte d'authentification
   - Gestion correcte de la connexion avec JWT

### Fonctionnalités ajoutées :

- **Menu de navigation** : Un menu hamburger accessible depuis toutes les pages protégées
  - Permet d'accéder à la page des parties en cours
  - Permet de se déconnecter proprement
  - Affiche l'email de l'utilisateur connecté

## 🚀 Commandes pour lancer le projet

### Première utilisation :
```bash
# Construire et démarrer tous les conteneurs
docker-compose up --build

# Ou en arrière-plan
docker-compose up --build -d
```

### Après la première installation :
```bash
# Démarrer les conteneurs
docker-compose up

# Ou en arrière-plan
docker-compose up -d
```

### Installer les dépendances Symfony (première fois) :
```bash
docker-compose exec php composer install
```

### Créer la base de données (première fois) :
```bash
docker-compose exec php php bin/console doctrine:database:create --if-not-exists
docker-compose exec php php bin/console doctrine:migrations:migrate --no-interaction
```

### Générer les clés JWT (première fois) :
```bash
docker-compose exec php php bin/console lexik:jwt:generate-keypair --overwrite
```

### Redémarrer le conteneur React si besoin :
```bash
docker-compose restart react
```

### Arrêter les conteneurs :
```bash
docker-compose down
```

### Arrêter et supprimer les volumes (⚠️ supprime la BDD) :
```bash
docker-compose down -v
```

## 🌐 URLs d'accès

- **Frontend React** : http://localhost:5173
- **API Symfony** : http://localhost:8080
- **Base de données MySQL** : localhost:3307
  - User: symfony
  - Password: symfony
  - Database: symfony_db

## 📝 Notes importantes

- Le frontend React communique avec l'API via la variable d'environnement `VITE_API_URL=http://localhost:8080`
- Les fichiers sont montés en volumes pour le développement à chaud
- Les `node_modules` du React sont dans un volume anonyme pour de meilleures performances

## ⚠️ Problèmes courants

### Erreur : Failed to fetch lors de la création de compte

**Cause** : Les dépendances Symfony n'ont pas été installées ou la base de données n'a pas été créée

**Solution** : Après le premier `docker-compose up`, exécutez ces commandes :
```bash
# Installer les dépendances Symfony
docker-compose exec php composer install

# Créer et migrer la base de données
docker-compose exec php php bin/console doctrine:database:create --if-not-exists
docker-compose exec php php bin/console doctrine:migrations:migrate --no-interaction

# Générer les clés JWT pour l'authentification
docker-compose exec php php bin/console lexik:jwt:generate-keypair --overwrite

# Redémarrer le conteneur React pour charger les variables d'environnement
docker-compose restart react
```

### Erreur : HTTP 500 lors de la connexion

**Symptôme** : Erreur 500 lors du login avec le message `JWTEncodeFailureException`

**Cause** : Les clés JWT (privée et publique) n'ont pas été générées

**Solution** : Générer les clés JWT :
```bash
docker-compose exec php php bin/console lexik:jwt:generate-keypair --overwrite
```

### La page de connexion rafraîchit sans connecter l'utilisateur

**Symptôme** : Après avoir cliqué sur "Se connecter", la page se rafraîchit et les champs se vident, mais l'utilisateur n'est pas connecté

**Cause** : Le contexte d'authentification React n'était pas mis à jour après la connexion réussie

**Solution** : Le problème a été corrigé dans le code. Le fichier Login.jsx utilise maintenant correctement le contexte `useAuth()` pour mettre à jour l'état d'authentification.

**Debug** : Pour identifier la cause exacte, suivez ces étapes :
1. Ouvrez la console du navigateur (F12 > Console)
2. Essayez de vous connecter
3. Vérifiez les messages de log qui s'affichent :
   - "API_URL configurée:" doit afficher `http://localhost:8080`
   - "=== DÉBUT DE handleSubmit ===" doit apparaître quand vous cliquez
   - Vérifiez s'il y a des erreurs en rouge
4. Allez dans l'onglet "Network" (Réseau) de la console
5. Essayez de vous connecter à nouveau
6. Cherchez la requête vers `/api/login_check`
   - Si elle est en rouge (erreur), cliquez dessus pour voir le détail
   - Si elle est en vert, vérifiez que la réponse contient un `token`

### Erreur : Port 3306 déjà utilisé
**Symptôme** : `bind: Only one usage of each socket address is normally permitted`

**Cause** : MySQL/MariaDB est déjà installé et tourne localement sur le port 3306

**Solution** : Le port externe a été changé en 3307 dans le docker-compose.yml. Connectez-vous avec :
- Host: localhost
- Port: **3307** (au lieu de 3306)
- User: symfony
- Password: symfony

### Les conteneurs tournent déjà
Si vous voyez l'erreur au démarrage mais que les conteneurs sont listés comme "running", arrêtez-les d'abord :
```bash
docker-compose down
docker-compose up --build
```