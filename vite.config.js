import { defineConfig } from "vite";
// Export the configuration object
export default defineConfig({
  root: ".", // Specifies the root directory of the project (default is the folder containing this file)
  root: ".",
  build: {
    outDir: "dist" // Specifies the output directory for the built project (production files)
  }
});
