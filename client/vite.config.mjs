import { defineConfig, transformWithEsbuild } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientSrcDir = path.resolve(__dirname, "src").replace(/\\/g, "/");

const API_PROXY_PATHS = [
  "/commonMast",
  "/users",
  "/role",
  "/timeAndAction",
  "/socket.io",
];

const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:6100";

export default defineConfig({
  plugins: [
    {
      name: "treat-js-files-as-jsx",
      async transform(code, id) {
        const normalizedId = id.replace(/\\/g, "/");
        if (
          !normalizedId.startsWith(clientSrcDir + "/") ||
          !normalizedId.endsWith(".js")
        ) {
          return null;
        }
        return transformWithEsbuild(code, id, {
          loader: "jsx",
          jsx: "automatic",
        });
      },
    },
    react(),
  ],
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        ".js": "jsx",
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: false,
    proxy: Object.fromEntries(
      API_PROXY_PATHS.map((route) => [
        route,
        {
          target: proxyTarget,
          changeOrigin: true,
          ws: route === "/socket.io",
        },
      ]),
    ),
  },
  build: {
    outDir: "build",
    emptyOutDir: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
});
