/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  test: {
    // Type tests (*.test-d.ts) check that the front models stay equal to the Swagger contract.
    typecheck: {
      enabled: true,
      tsconfig: './tsconfig.test.json',
    },
  },
})
