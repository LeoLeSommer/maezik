import { fileURLToPath, URL } from "node:url";
import inertia from "@inertiajs/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import laravel from "laravel-vite-plugin";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./resources/js", import.meta.url)),
    },
  },
  lint: {
    ignorePatterns: [
      "public/**",
      "bootstrap/ssr/**",
      "storage/**",
      "target/**",
    ],
    options: { denyWarnings: true, typeAware: true, typeCheck: true },
  },
  fmt: {
    printWidth: 80,
    tabWidth: 2,
    singleQuote: false,
    ignorePatterns: [
      "**/*.md",
      ".agents/**",
      ".github/**",
      "resources/views/**",
      "resources/js/themes/registry.json",
    ],
  },
  test: {
    globals: true,
    environment: "node",
    restoreMocks: true,
    include: ["resources/js/**/__tests__/**/*.test.{ts,tsx}"],
  },
  plugins: lazyPlugins(() => [
    laravel({
      input: "resources/js/app.tsx",
      refresh: ["resources/views/**"],
      detectTls: false,
    }),
    inertia(),
    react(),
    tailwindcss(),
  ]),
  server: {
    host: "localhost",
    watch: { ignored: ["**/storage/**", "**/target/**"] },
  },
});
