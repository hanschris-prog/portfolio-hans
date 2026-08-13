import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Autorise les sous-domaines loca.lt (localtunnel) — sans ça Vite renvoie 403
    // "Blocked request" pour tout Host qu'il ne reconnaît pas, ce qui bloquait le
    // partage temporaire du serveur de dev via un tunnel public.
    allowedHosts: [".loca.lt"],
  },
})
