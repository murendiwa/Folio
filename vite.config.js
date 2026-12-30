import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative paths, so the site works at any address, such as murendiwa.github.io/Folio/
export default defineConfig({ base: './', plugins: [react()] })
