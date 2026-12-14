# Dreamforge Cloud Studio

Appelle le projet Christfare (nom de la marque / plateforme : Christfare).

Crée une application web SaaS moderne, complète et responsive en React (Tailwind CSS, Lucide Icons, thème Dark Mode ultra-moderne style Vercel/Linear avec des accents violet et bleu néon). 
La plateforme est un hébergeur Cloud tout-en-un avec Constructeur IA intégré et vente de sous-domaines automatiques. Aucune mention de Vercel, Cloudflare ou d'outils tiers ne doit apparaître (100% White-Label).

L'application doit comporter 4 vues principales accessibles via une navigation fluide :

1. LANDING PAGE (Page d'accueil & Tarifs) :
- Hero section percutante : "Déployez vos sites, bots et applications en 30 secondes avec votre propre sous-domaine".
- Barre de recherche interactive pour vérifier la disponibilité d'un sous-domaine en direct (ex: [ton-projet].christfare.com) avec un badge "✅ Disponible pour 2$".
- Section Tarifs (Pas de plan gratuit) :
  * Pack Starter (2$) : 1 Sous-domaine inclus + Hébergement de base (512 Mo RAM) + Déploiement ZIP/GitHub + Accès basique au Builder IA.
  * Pack Pro (5$/mois) : 3 Sous-domaines + 2 Go RAM (Bots 24/7 & Jeux) + Générations IA illimitées + Base de données.

2. DASHBOARD CLIENT (Après connexion) :
- Vue d'ensemble des projets actifs avec leur statut ("En ligne", "Arrêté"), leur lien cliquable (ex: https://monprojet.christfare.com) et une jauge d'utilisation de la RAM (ex: 320 Mo / 512 Mo) avec un bouton "Augmenter la RAM (Upgrade Pro)".
- Bouton "Nouveau Déploiement" ouvrant une interface à 3 onglets :
  * Onglet 1 "Fichier .ZIP" : Zone de Drag & Drop pour glisser un fichier .zip + champ pour choisir le sous-domaine + choix du type (Site Web ou Bot Node.js) + bouton "Déployer maintenant".
  * Onglet 2 "GitHub" : Champ pour coller l'URL d'un dépôt GitHub + branche + variables d'environnement (.env) + choix du sous-domaine.
  * Onglet 3 "Créer avec l'IA" : Redirige vers l'AI Studio.

3. AI STUDIO (Clone de Lovable / Bolt intégré) :
- Interface divisée en deux colonnes :
  * À gauche : Chat avec l'IA ("Décrivez le site, le script ou le bot que vous voulez créer...").
  * À droite : Onglets "Aperçu en direct (Live Preview)" et "Code Source (Éditeur de fichiers)".
- En haut à droite de l'AI Studio : Un bouton vert "Publier sur mon sous-domaine" qui déploie directement le code généré par l'IA sur le sous-domaine du client.

4. PANNEAU ADMIN SECRET (/admin) :
- Liste des clients et de leurs sous-domaines actifs.
- Section "Règles de l'IA & Filtres" : Un champ texte où l'administrateur peut modifier le System Prompt de l'IA et ajouter/supprimer des mots-clés interdits (Blacklist personnalisée).
- Section "Clés API Backend" : Champs pour entrer les tokens d'infrastructure (Multi-comptes), tokens DNS, Zone ID et la clé API du modèle IA (OpenRouter/DeepSeek).

Assure-toi que toutes les pages soient fonctionnelles visuellement avec des états de chargement réalistes (barre de progression lors du déploiement DNS et de l'extraction du ZIP) et prêtes à être connectées à un backend Node.js via des appels API fetch().

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fac45db5-9492-4fc0-9ec7-8d15ad4f79ce).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
