import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Deux pages : le portfolio et la galerie (qui seule charge la 3D).
  build: { rollupOptions: { input: ["index.html", "galerie.html"] } },
  server: {
    // Autorise les sous-domaines loca.lt (localtunnel) — sans ça Vite renvoie 403
    // "Blocked request" pour tout Host qu'il ne reconnaît pas, ce qui bloquait le
    // partage temporaire du serveur de dev via un tunnel public.
    allowedHosts: [".loca.lt"],
    // En local, l'API vient du serveur Django (backend/).
    proxy: { "/api": "http://127.0.0.1:8000" },
    // Le code et les dépendances Python ne concernent pas le serveur du site.
    watch: { ignored: ["**/backend/**"] },
  },
  // Sans ça, Vite analyse aussi les gabarits HTML de Django dans backend/.venv.
  optimizeDeps: { entries: ["index.html", "galerie.html"] },
})
