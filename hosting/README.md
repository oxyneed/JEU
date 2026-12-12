# Dernier Debout — hébergement Render

Jeu navigateur multijoueur (salons par code), servi par un serveur Node.js avec WebSocket.

## Render
Créer un **Web Service** connecté à `oxyneed/JEU`.
- Root Directory : `hosting`
- Environment : `Node`
- Build Command : `npm install`
- Start Command : `npm start`

Le serveur écoute sur `process.env.PORT` et sert `public/index.html` à la racine `/`.

## Local
```sh
npm install
npm start
```
Ouvrir http://localhost:3000.
