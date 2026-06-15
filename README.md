# Gestion Produit - Application

Une application fullstack pour la gestion de produits avec un backend Python/Flask et un frontend React/TypeScript.

## 📁 Structure du Projet

```
application/
├── backend/              # Backend Python
│   ├── app/
│   │   ├── main.py
│   │   ├── controller/
│   │   ├── models/
│   │   ├── repository/
│   │   └── service/
│   ├── products_db.json
│   └── requirements.txt
├── frontend/             # Frontend React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── controller/
│   │   ├── models/
│   │   ├── utils/
│   │   └── App.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── .gitignore
```

## 🚀 Installation et Lancement

### Prérequis
- **Python 3.8+** pour le backend
- **Node.js 16+** et npm pour le frontend

### Backend (Python)

1. **Naviguez vers le dossier backend**
   ```bash
   cd backend
   ```

2. **Créez un environnement virtuel**
   ```bash
   python -m venv venv
   ```

3. **Activez l'environnement virtuel**
   - **Windows (PowerShell)** :
     ```bash
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD)** :
     ```bash
     venv\Scripts\activate.bat
     ```
   - **macOS/Linux** :
     ```bash
     source venv/bin/activate
     ```

4. **Installez les dépendances**
   ```bash
   pip install -r requirements.txt
   ```

5. **Lancez le serveur**
   ```bash
   python app/main.py
   ```
   ou 
   ```bash
   uvicorn app.main:app --reload
   ```
   Le backend s'exécutera généralement sur `http://localhost:8000`

### Frontend (React + TypeScript)

1. **Naviguez vers le dossier frontend**
   ```bash
   cd frontend
   ```

2. **Installez les dépendances**
   ```bash
   npm install
   ```

3. **Lancez le serveur de développement**
   ```bash
   npm run dev
   ```
   Le frontend s'ouvrira généralement sur `http://localhost:5173`

## 📝 Scripts Disponibles

### Backend
- `python app/main.py` - Lancer le serveur

### Frontend
- `npm run dev` - Lancer le serveur de développement
- `npm run build` - Compiler pour la production
- `npm run preview` - Prévisualiser la build de production

## 🔧 Architecture

### Backend
- **Controllers** : Gestion des requêtes HTTP
- **Models** : Définition des structures de données
- **Repository** : Accès aux données (persistance)
- **Service** : Logique métier
- **products_db.json** : Base de données JSON

### Frontend
- **Components** : Composants React réutilisables
- **Controller** : Logique de gestion des états et appels API
- **Models** : Interfaces TypeScript
- **Utils** : Fonctions utilitaires

## 📚 Fonctionnalités

- ✅ Afficher la liste des produits
- ✅ Ajouter un nouveau produit
- ✅ Éditer un produit existant
- ✅ Supprimer un produit

## ⚙️ Configuration API

Par défaut, le frontend communique avec le backend sur `http://localhost:5000`. Assurez-vous que :
1. Le backend est lancé et accessible
2. Les ports (5000 et 5173) ne sont pas utilisés par d'autres applications

## 🐛 Dépannage

**Le frontend affiche une erreur de connexion au backend**
- Vérifiez que le backend est en cours d'exécution
- Vérifiez que le port 5000 est accessible
- Vérifiez les paramètres CORS dans la configuration du backend

**Le venv ne s'active pas**
- Vérifiez que Python est installé : `python --version`
- Assurez-vous d'utiliser PowerShell en tant qu'administrateur si vous êtes sur Windows

**npm run dev échoue**
- Supprimez `node_modules` et relancez `npm install`
- Vérifiez que Node.js est à jour : `node --version`

## 📧 Contact

Pour plus d'informations ou signaler un bug, veuillez contacter l'équipe de développement.
