import { defineConfig } from "tsup";

export default defineConfig({
    entry: ["src/main.ts"],
    outDir: "dist",
    format: ["esm"],
    target: "node22",
    clean: true,
    sourcemap: true,
    splitting: false,
    dts: false,
    minify: false,
    esbuildOptions(options) {
        options.charset = 'utf8'
    }
});