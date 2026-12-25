import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// While developing, the website asks the backend (port 5000) for data and photos
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
    },
  },
});
