# 🛠️ Application de Paramétrage des Menus

## 📌 Description
l'application est developpe par **React js** et **Spring boot 3** , 
Cette application permet de **créer, organiser et gérer des portails** personnalisés.  
Un portail est composé de **groupes de menus** (équivalents à des dossiers) et de **menus** (équivalents à des fichiers).  

L’approche est similaire à la gestion de fichiers et dossiers :
- 📂 **Groupes de menus** : contiennent soit d’autres groupes, soit des menus.
- 📄 **Menus** : éléments finaux qui représentent des fonctionnalités accessibles dans le portail.

De plus, l’application intègre un **assistant intelligent (AI)** capable de manipuler automatiquement les portails et leur architecture (création, modification, suppression).

---

## 🚀 Fonctionnalités principales
- ➕ **Création de portails** : ajouter de nouveaux portails avec une structure hiérarchique.
- ✏️ **Modification** : mettre à jour les noms, la hiérarchie ou les propriétés des portails, groupes et menus.
- ❌ **Suppression** : retirer un portail, un groupe ou un menu.
- 🗂️ **Organisation hiérarchique** : imbriquer des groupes de menus dans d’autres groupes, et y placer des menus.
- 🤖 **Assistant AI** :
  - Générer automatiquement la structure d’un portail.
  - Réorganiser ou optimiser un portail existant.
  - Ajouter/supprimer des menus ou groupes par commande naturelle.

---

## 🏗️ Architecture de l’application
1. **Portail**  
   - Contient plusieurs groupes de menus et/ou menus.
2. **Groupes de menus (📂)**  
   - Peuvent contenir d’autres groupes ou des menus.  
3. **Menus (📄)**  
   - Éléments finaux représentant les fonctionnalités accessibles.

Exemple hiérarchique :  
┣ 📂 Groupe A  
┃ ┣ 📄 Menu 1  
┃ ┗ 📄 Menu 2  
┣ 📂 Groupe B  
┃ ┗ 📂 Sous-groupe B1  
┃ ┗ 📄 Menu 3  

## ⚙️ Installation et démarrage
1. **Cloner le projet et installation des dependences** :
   ```bash
   git clone https://github.com/<username>/PFE-project.git
   cd PFE-project/BackOffice/front-end
   npm install
   npm run dev
   cd ../../FrontOffice/front-office
   npm install
   npm run dev
   ```
2. **les dependences d'assistant AI** :
```bash
python -m venv <nom_de_l_environnement>
<nom_de_l_environnement>\Scripts\activate
pip install flask
pip install flask-cors
pip install langchain
pip install langchain-community
pip install langchain-core
pip install pydantic
pip install sqlalchemy
pip install psycopg2
pip install python-dotenv
accéder a https://openrouter.ai/ -->  obtenir APIKEY --> accéder au 'PFE-project/backOffice/AI/.env' --> ajouter cette lignes 'API_KEY=<votre APIKEY>' --> ajouter cette ligne 'model=openai/gpt-oss-20b:free'
```
  
