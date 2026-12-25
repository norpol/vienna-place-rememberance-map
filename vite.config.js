import { defineConfig } from "vite";
import { generateStories } from "./scripts/stories.mjs";

export default defineConfig({
  base: "./",
  build: { rolldownOptions: { input: generateStories() } },
});
