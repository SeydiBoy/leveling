# Leveling — Sport & Nutrition (PWA gratuite)

Application web installable (PWA) de coaching sportif et nutritionnel sur mesure, utilisable gratuitement sur ordinateur et téléphone (même hors ligne).

## Lancer sur ton ordinateur et ton téléphone (sur le même Wi-Fi)

1. Ouvre le Terminal dans ce dossier :
   ```bash
   cd /Users/seydinaousmaneboye/Documents/Design/leveling
   python3 -m http.server 8080 --bind 0.0.0.0
   ```
2. Sur ton ordinateur, ouvre : `http://localhost:8080`
3. Pour ouvrir sur ton téléphone (même Wi-Fi), trouve l’adresse IP locale de ton Mac (`ipconfig getifaddr en0`) et ouvre `http://<TON_IP>:8080`.

## Héberger gratuitement sur Internet (accessible partout)

Dépose ce dossier `leveling` sur un hébergeur gratuit avec HTTPS automatique :
- **Netlify Drop** (`app.netlify.com/drop`)
- **Cloudflare Pages**, **Vercel** ou **GitHub Pages**

Une fois en ligne :
- **iPhone (Safari)** : Partager → *Sur l’écran d’accueil*
- **Android (Chrome)** : Menu `⋮` → *Installer l’application*
- **Mac / PC (Chrome / Edge)** : Icône d’installation dans la barre d’adresse
