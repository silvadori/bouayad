# L'Éphéméride Bouayad · اليومية العصرية لبوعياد

> Le calendrier éphéméride marocain traditionnel, en application Web et PWA moderne.

**Application en ligne : [https://bouayad.vercel.app](https://bouayad.vercel.app/)**

![L'Éphéméride Bouayad](public/og-image.png)

L'Éphéméride Bouayad reproduit l'esprit du calendrier mural effeuillable marocain « اليومية العصرية لبوعياد ». Elle réunit le feuillet du jour, les calendriers utilisés au Maroc, les horaires de prière, les stations agricoles traditionnelles et un contenu quotidien en français et en arabe.

## Fonctionnalités

- **Quadruple calendrier**
  - Calendrier grégorien civil.
  - Calendrier hégirien, avec ajustement visuel possible.
  - Calendrier agricole fellahi, décalé de 13 jours.
  - Calendrier amazigh et célébration de Yennayer.
- **Feuillet quotidien recto et verso**
  - Verset, hadith, proverbe marocain en darija et explication.
  - Remède traditionnel, astuce domestique, « نبضة اليوم » (petit geste du jour), événement historique, phase lunaire et sagesse du jour.
  - Contenu nouveau chaque jour, sans répétition courte : 53 versets, 53 hadiths, 97 proverbes, 73 conseils santé, 73 astuces maison, 89 sagesses et 121 gestes du jour, sélectionnés par jour absolu. Aucune rubrique ne se répète avant 53 à 121 jours et la page quotidienne complète est unique sur 365 jours.
  - Navigation par date et animation d'effeuillage.
- **Horaires de prière au Maroc**
  - Calcul local selon les paramètres marocains utilisés par l'application, Fajr à 19 degrés et Icha à 17 degrés.
  - Choix de la ville, détection géographique facultative et direction de la Qibla.
  - Prochaine prière, compte à rebours et prévisions sur plusieurs jours.
- **Manazil et saisons agricoles**
  - Les 28 stations lunaires traditionnelles.
  - Repères des saisons marocaines comme Layali, Smayem, Houssom et Nissane.
- **Confort et personnalisation**
  - Mode jour et mode sombre.
  - Plusieurs tailles de texte.
  - Favoris, recherche dans les contenus et notifications facultatives.
- **PWA et hors-ligne**
  - Installation sur mobile et ordinateur depuis le navigateur, avec notification « Installer sur téléphone » sur mobile, prompt natif Android quand Chrome le propose et instructions Safari sur iPhone. La fermeture masque la notification pendant 7 jours.
  - Cache applicatif Workbox pour continuer à consulter l'éphéméride après un premier chargement, même sans connexion.
  - Préférences et favoris conservés localement dans le navigateur.

Aucun compte n'est requis. L'application ne demande aucune variable d'environnement et n'appelle aucune API métier : les calendriers et horaires sont calculés dans le navigateur. Les polices Web sont chargées depuis Google Fonts lors du premier accès, puis mises en cache par le service worker.

## Stack technique

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- Motion
- Lucide React
- vite-plugin-pwa et Workbox
- Bun pour l'installation et les scripts

## Développement local

### Prérequis

- Node.js 20.19 ou supérieur, ou Node.js 22.12 ou supérieur
- Bun

### Installation

```bash
git clone https://github.com/silvadori/bouayad.git
cd bouayad
bun install --frozen-lockfile
```

### Lancer l'application

```bash
bun run dev
```

L'application de développement est disponible sur [http://localhost:3000](http://localhost:3000).

### Vérifier et compiler

```bash
bun run lint
bun run build
bun run preview
```

Le build de production est généré dans `dist/`.

## Scripts

| Commande | Description |
| --- | --- |
| `bun run dev` | Lance le serveur de développement Vite sur le port 3000. |
| `bun run lint` | Vérifie les types TypeScript sans générer de fichiers. |
| `bun run build` | Génère le build de production et le service worker PWA. |
| `bun run preview` | Sert localement le build de production. |
| `bun run clean` | Supprime le dossier `dist/`. |

## Déploiement sur Vercel

Le projet est déployé en production sur **[bouayad.vercel.app](https://bouayad.vercel.app/)**.

La configuration versionnée dans `vercel.json` définit :

- **Framework :** Vite
- **Installation :** `bun install --frozen-lockfile`
- **Build :** `bun run build`
- **Dossier de sortie :** `dist`
- **Repli SPA :** toutes les routes servent `index.html`
- **En-têtes PWA :** revalidation immédiate pour `sw.js` et `manifest.webmanifest`

Le manifest PWA est généré par `vite-plugin-pwa` à partir de `vite.config.ts`. Il ne faut pas ajouter de second manifest manuel dans `public/`.

## Structure du projet

```text
bouayad/
├── public/                 Icônes, image de partage et script de notifications
├── scripts/                Génération des icônes PWA
├── src/
│   ├── components/         Vues et composants de l'interface
│   ├── data/               Contenus quotidiens et villes marocaines
│   ├── hooks/              État en ligne et installation PWA
│   └── utils/              Calendriers, prières, notifications et préférences
├── index.html              Métadonnées, SEO et écran de chargement
├── vercel.json             Configuration de production Vercel
└── vite.config.ts          Vite, Tailwind CSS et configuration PWA
```

## Patrimoine et licence

Ce projet est une initiative culturelle dédiée à la sauvegarde et à la célébration de la mémoire populaire et spirituelle marocaine. Aucune licence open source n'est jointe au dépôt pour le moment.
