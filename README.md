# Dernier Debout — version à héberger

Mini-jeux FPS multijoueur en ligne (navigateur) : sol qui s'effondre, course aux boulets, football.

## Lancer en local
```
npm install
npm start
```
Puis ouvre http://localhost:3000 (change le port avec `PORT=8080 npm start`).
Pour jouer avec des amis sur le même réseau : donne-leur `http://TON-IP-LOCALE:3000`.

## Mettre en ligne (exemple : Render, gratuit)
1. Mets ce dossier dans un dépôt GitHub.
2. Sur render.com : New → Web Service → ton dépôt.
3. Build command : `npm install` — Start command : `npm start`.
4. Render te donne une adresse https://… à partager. Les WebSockets fonctionnent automatiquement (wss).

Railway, Fly.io ou n'importe quel serveur avec Node 18+ marchent aussi. Test rapide sans hébergeur :
`npx cloudflared tunnel --url http://localhost:3000` donne une adresse publique temporaire.

## Comment jouer
- Chaque groupe d'amis choisit le même **code de salon** à la connexion.
- Commandes : ZQSD/WASD, Espace (sauter), souris (viser), clic (tirer), touches 1/2 (pistolet / fusil à pompe en mode sol).
- Sur mobile : pavé directionnel, bouton 🔫 et bouton 🔁.

## Fichiers
- `server.js` : serveur HTTP + relais WebSocket (salons par code, limites anti-abus).
- `public/index.html` : le jeu (three.js chargé depuis un CDN).
- `public/robot.glb` : modèle 3D « RobotExpressive » (licence CC0, Tomás Laulhé).

## Limites connues
- Le serveur ne fait que relayer : chaque joueur calcule ses chutes et collisions, donc la triche est possible. Convient à un jeu entre amis.
- Un seul processus serveur : pour beaucoup de joueurs, il faudrait un serveur autoritatif.
